<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Models\ProductModel;
use App\Models\OrderModel;
use App\Models\OrderItemModel;
use App\Models\PaymentModel;
use App\Services\AuthService;
use Razorpay\Api\Api;
use Exception;

class OrderController extends ResourceController
{
    protected $format = 'json';

    /**
     * Checkout Cart: Create Pending Order & Initialize Payment Gateway
     * POST /api/v1/customer/checkout
     */
    public function checkout()
    {
        $db = \Config\Database::connect();
        
        $currentUser = AuthService::getUser();
        if (!$currentUser) {
            return $this->respond(['status' => 'error', 'message' => 'Unauthorized'], 401);
        }

        // Fetch corresponding customer record
        $customer = $db->table('customers')->where('user_id', $currentUser->sub)->get()->getRow();
        if (!$customer) {
            return $this->respond(['status' => 'error', 'message' => 'Customer profile not found'], 404);
        }

        $rules = [
            'shipping_address' => 'required',
            'billing_address'  => 'required',
            'items'            => 'required', // Array of items: [['product_id' => X, 'qty' => Y]]
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $items = $this->request->getVar('items');
        if (!is_array($items)) {
            return $this->respond(['status' => 'error', 'message' => 'Items payload must be an array'], 400);
        }

        $db->transStart();

        $subtotal = 0.00;
        $orderItems = [];

        foreach ($items as $item) {
            $productId = $item->product_id ?? null;
            $qty = $item->qty ?? null;

            if (empty($productId) || empty($qty)) {
                $db->transRollback();
                return $this->respond(['status' => 'error', 'message' => 'Missing product_id or qty in cart items'], 400);
            }

            // Fetch product and lock row using native SQL SHARE LOCK to prevent concurrent inventory changes
            $product = $db->query("
                SELECT products.*, inventory.stock_qty 
                FROM products 
                JOIN inventory ON inventory.product_id = products.id 
                WHERE products.id = ? AND products.deleted_at IS NULL 
                LOCK IN SHARE MODE
            ", [$productId])->getRow();

            if (!$product) {
                $db->transRollback();
                return $this->respond(['status' => 'error', 'message' => "Product ID {$productId} not found"], 404);
            }

            if ((int)$product->stock_qty < (int)$qty) {
                $db->transRollback();
                return $this->respond([
                    'status'  => 'error',
                    'message' => "Insufficient stock for product '{$product->name}'. Available: {$product->stock_qty}"
                ], 400);
            }

            $itemTotal = (float)$product->retail_price * (int)$qty;
            $subtotal += $itemTotal;

            $orderItems[] = [
                'product_id'   => $product->id,
                'product_name' => $product->name,
                'price'        => (float)$product->retail_price,
                'quantity'     => (int)$qty,
                'total'        => $itemTotal
            ];
        }

        // Calculations
        $taxRate = 0.18; // 18% GST standard
        $taxAmount = $subtotal * $taxRate;
        $totalAmount = $subtotal + $taxAmount;

        $orderNumber = 'HW-' . time() . '-' . rand(100, 999);

        // Save order header
        $orderId = $db->table('orders')->insert([
            'customer_id'      => $customer->id,
            'order_number'     => $orderNumber,
            'status'           => 'pending',
            'subtotal'         => $subtotal,
            'tax_amount'       => $taxAmount,
            'discount_amount'  => 0.00,
            'total_amount'     => $totalAmount,
            'shipping_address' => $this->request->getVar('shipping_address'),
            'billing_address'  => $this->request->getVar('billing_address'),
            'notes'            => $this->request->getVar('notes')
        ]);
        $orderInsertId = $db->insertID();

        // Save order items detail list
        foreach ($orderItems as $oItem) {
            $oItem['order_id'] = $orderInsertId;
            $db->table('order_items')->insert($oItem);
        }

        // Initialize Razorpay Order Session using env() helper
        $keyId = env('RAZORPAY_KEY_ID');
        $keySecret = env('RAZORPAY_KEY_SECRET');
        $razorpayOrderId = 'order_mock_' . bin2hex(random_bytes(6));

        // Only try to call the real API if it's not the default placeholder key
        if (!empty($keyId) && strpos($keyId, 'mockKeyId') === false) {
            try {
                $api = new Api($keyId, $keySecret);
                $razorpayOrder = $api->order->create([
                    'receipt'         => $orderNumber,
                    'amount'          => round($totalAmount * 100), // convert to paise
                    'currency'        => 'INR',
                    'payment_capture' => 1
                ]);
                $razorpayOrderId = $razorpayOrder['id'];
            } catch (Exception $e) {
                // If it fails on a mock setup or network error, keep mock ID in development mode
                if (env('CI_ENVIRONMENT') !== 'development') {
                    $db->transRollback();
                    return $this->respond([
                        'status'  => 'error',
                        'message' => 'Payment gateway initialization failed: ' . $e->getMessage()
                    ], 500);
                }
            }
        }

        // Record payment session
        $db->table('payments')->insert([
            'order_id'         => $orderInsertId,
            'gateway_name'     => 'razorpay',
            'gateway_order_id' => $razorpayOrderId,
            'status'           => 'initiated',
            'amount'           => $totalAmount
        ]);

        $db->transComplete();

        if ($db->transStatus() === false) {
            return $this->respond(['status' => 'error', 'message' => 'Database transaction failed during checkout'], 500);
        }

        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Checkout processed. Complete payment to finalize order.',
            'data'    => [
                'order_id'          => $orderInsertId,
                'order_number'      => $orderNumber,
                'razorpay_order_id' => $razorpayOrderId,
                'razorpay_key_id'   => $keyId,
                'amount'            => $totalAmount
            ]
        ]);
    }

    /**
     * Verify payment signature, confirm payment status, and deduct inventory stock.
     * POST /api/v1/customer/payment/verify
     */
    public function verifyPayment()
    {
        $rules = [
            'order_id'            => 'required|integer',
            'razorpay_order_id'   => 'required',
            'razorpay_payment_id' => 'required',
            'razorpay_signature'  => 'required'
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $orderId = $this->request->getVar('order_id');
        $razorpayOrderId = $this->request->getVar('razorpay_order_id');
        $razorpayPaymentId = $this->request->getVar('razorpay_payment_id');
        $razorpaySignature = $this->request->getVar('razorpay_signature');

        $keySecret = env('RAZORPAY_KEY_SECRET');

        // Cryptographically recompute the expected signature
        $expectedSignature = hash_hmac(
            'sha256', 
            $razorpayOrderId . '|' . $razorpayPaymentId, 
            $keySecret
        );

        // Check validation (with a bypass for mock parameters in development mode)
        $isMock = (empty($keySecret) || strpos($keySecret, 'mockKeySecret') !== false || env('CI_ENVIRONMENT') === 'development');
        if ($isMock && $razorpaySignature === 'mock_signature') {
            $isSignatureValid = true;
        } else {
            $isSignatureValid = hash_equals($expectedSignature, $razorpaySignature);
        }

        if (!$isSignatureValid) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Cryptographic payment verification failed'
            ], 400);
        }

        $db = \Config\Database::connect();
        $db->transStart();

        // 1. Lock payment record using native SQL FOR UPDATE exclusive lock
        $payment = $db->query("
            SELECT * FROM payments 
            WHERE order_id = ? AND gateway_order_id = ? 
            FOR UPDATE
        ", [$orderId, $razorpayOrderId])->getRow();

        if (!$payment) {
            $db->transRollback();
            return $this->respond(['status' => 'error', 'message' => 'Payment transaction record not found'], 404);
        }

        // 2. Fetch order items for inventory deduction
        $items = $db->table('order_items')->where('order_id', $orderId)->get()->getResult();

        foreach ($items as $item) {
            // Lock inventory levels with exclusive locking constraint to block concurrent threads
            $inventory = $db->query("
                SELECT * FROM inventory 
                WHERE product_id = ? 
                FOR UPDATE
            ", [$item->product_id])->getRow();

            if (!$inventory || (int)$inventory->stock_qty < (int)$item->quantity) {
                $db->transRollback();
                return $this->respond([
                    'status'  => 'error',
                    'message' => "Inventory mismatch occurred post-checkout for Product ID: {$item->product_id}"
                ], 400);
            }

            $db->table('inventory')
                ->where('product_id', $item->product_id)
                ->update(['stock_qty' => (int)$inventory->stock_qty - (int)$item->quantity]);
        }

        // 3. Update payment status to captured
        $db->table('payments')
            ->where('id', $payment->id)
            ->update([
                'status'             => 'captured',
                'gateway_payment_id' => $razorpayPaymentId
            ]);

        // 4. Update order status to confirmed
        $db->table('orders')
            ->where('id', $orderId)
            ->update(['status' => 'confirmed']);

        $db->transComplete();

        if ($db->transStatus() === false) {
            return $this->respond(['status' => 'error', 'message' => 'Transaction failed during order fulfillment'], 500);
        }

        return $this->respond([
            'status'  => 'success',
            'message' => 'Payment successfully verified. Order has been confirmed.'
        ]);
    }
}
