<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Services\AuthService;
use App\Models\DealerRegistrationModel;
use App\Models\RfqModel;
use App\Models\RfqItemModel;
use Exception;

class RfqController extends ResourceController
{
    protected $format = 'json';

    /**
     * Submit an application requesting B2B Dealer/Wholesaler status.
     * POST /api/v1/customer/apply-dealer
     */
    public function applyDealer()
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
            'business_license_no' => 'required|min_length[5]',
            'tax_doc_path'        => 'required', // Typically a document URL or file path upload
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        // Check if an application is already active/pending
        $existingApp = $db->table('dealer_registrations')
            ->where('customer_id', $customer->id)
            ->where('status', 'pending')
            ->get()
            ->getRow();

        if ($existingApp) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'You already have a pending dealer application'
            ], 400);
        }

        $dealerRegModel = new DealerRegistrationModel();
        $dealerRegModel->insert([
            'customer_id'         => $customer->id,
            'business_license_no' => $this->request->getVar('business_license_no'),
            'tax_doc_path'        => $this->request->getVar('tax_doc_path'),
            'status'              => 'pending'
        ]);

        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Wholesale dealer application submitted successfully'
        ]);
    }

    /**
     * Create a new Request For Quote (RFQ) - Only accessible to approved dealers.
     * POST /api/v1/customer/rfqs
     */
    public function createRfq()
    {
        $db = \Config\Database::connect();
        
        $currentUser = AuthService::getUser();
        if (!$currentUser) {
            return $this->respond(['status' => 'error', 'message' => 'Unauthorized'], 401);
        }

        // Fetch and verify approved wholesale status
        $customer = $db->table('customers')->where('user_id', $currentUser->sub)->get()->getRow();
        if (!$customer || (int)$customer->is_wholesale_approved !== 1) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Access forbidden. Only approved B2B dealers can submit RFQs.'
            ], 403);
        }

        $rules = [
            'items'                 => 'required', // Array of [['product_id' => X, 'qty' => Y, 'target_price' => Z]]
            'items.*.product_id'    => 'required|integer',
            'items.*.qty'           => 'required|integer|greater_than_equal_to[10]', // Minimum wholesale limit constraint
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $items = $this->request->getVar('items');

        $db->transStart();

        $rfqNumber = 'RFQ-' . time() . '-' . rand(10, 99);

        // Save RFQ Header
        $rfqId = $db->table('rfqs')->insert([
            'customer_id' => $customer->id,
            'rfq_number'  => $rfqNumber,
            'status'      => 'pending',
            'valid_until' => date('Y-md', strtotime('+7 days')) // RFQ validation ticket active for 7 days
        ]);
        $rfqInsertId = $db->insertID();

        // Save RFQ Line Items
        foreach ($items as $item) {
            $db->table('rfq_items')->insert([
                'rfq_id'       => $rfqInsertId,
                'product_id'   => $item->product_id,
                'qty'          => $item->qty,
                'target_price' => $item->target_price ?? null
            ]);
        }

        $db->transComplete();

        if ($db->transStatus() === false) {
            return $this->respond(['status' => 'error', 'message' => 'Failed to register RFQ transactions'], 500);
        }

        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Request For Quote (RFQ) submitted successfully',
            'data'    => [
                'rfq_id'     => $rfqInsertId,
                'rfq_number' => $rfqNumber
            ]
        ]);
    }

    /**
     * List all RFQs submitted by the dealer.
     * GET /api/v1/customer/rfqs
     */
    public function listDealerRfqs()
    {
        $db = \Config\Database::connect();
        
        $currentUser = AuthService::getUser();
        if (!$currentUser) {
            return $this->respond(['status' => 'error', 'message' => 'Unauthorized'], 401);
        }

        $customer = $db->table('customers')->where('user_id', $currentUser->sub)->get()->getRow();
        if (!$customer) {
            return $this->respond(['status' => 'error', 'message' => 'Customer profile not found'], 404);
        }

        $rfqs = $db->table('rfqs')
            ->where('customer_id', $customer->id)
            ->orderBy('created_at', 'DESC')
            ->get()
            ->getResult();

        $formatted = [];
        foreach ($rfqs as $rfq) {
            // Load line items linked to this RFQ
            $items = $db->table('rfq_items')
                ->select('rfq_items.*, products.name as product_name, products.sku')
                ->join('products', 'products.id = rfq_items.product_id')
                ->where('rfq_id', $rfq->id)
                ->get()
                ->getResult();

            $lineItems = [];
            foreach ($items as $item) {
                $lineItems[] = [
                    'id'                => (int)$item->id,
                    'product_id'        => (int)$item->product_id,
                    'product_name'      => $item->product_name,
                    'sku'               => $item->sku,
                    'qty'               => (int)$item->qty,
                    'target_price'      => $item->target_price !== null ? (float)$item->target_price : null,
                    'quoted_unit_price' => $item->quoted_unit_price !== null ? (float)$item->quoted_unit_price : null
                ];
            }

            $formatted[] = [
                'id'          => (int)$rfq->id,
                'rfq_number'  => $rfq->rfq_number,
                'status'      => $rfq->status,
                'valid_until' => $rfq->valid_until,
                'created_at'  => $rfq->created_at,
                'items'       => $lineItems
            ];
        }

        return $this->respond([
            'status' => 'success',
            'data'   => [
                'rfqs' => $formatted
            ]
        ]);
    }
}
