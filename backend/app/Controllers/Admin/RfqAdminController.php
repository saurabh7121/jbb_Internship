<?php

namespace App\Controllers\Admin;

use CodeIgniter\RESTful\ResourceController;
use App\Models\DealerRegistrationModel;
use App\Models\RfqModel;
use App\Models\RfqItemModel;
use Exception;

class RfqAdminController extends ResourceController
{
    protected $format = 'json';

    /**
     * Retrieve all B2B dealer verification requests.
     * GET /api/v1/admin/dealers/applications
     */
    public function listDealerApplications()
    {
        $db = \Config\Database::connect();

        $applications = $db->table('dealer_registrations')
            ->select('dealer_registrations.*, customers.first_name, customers.last_name, customers.company_name, customers.gstin, users.email')
            ->join('customers', 'customers.id = dealer_registrations.customer_id')
            ->join('users', 'users.id = customers.user_id')
            ->orderBy('dealer_registrations.created_at', 'DESC')
            ->get()
            ->getResult();

        return $this->respond([
            'status' => 'success',
            'data'   => [
                'applications' => $applications
            ]
        ]);
    }

    /**
     * Approve or reject a pending dealer verification application.
     * POST /api/v1/admin/dealers/applications/{id}/resolve
     */
    public function resolveApplication($id = null)
    {
        if (empty($id)) {
            return $this->respond(['status' => 'error', 'message' => 'Application ID is required'], 400);
        }

        $rules = [
            'status'  => 'required|in_list[approved,rejected]',
            'remarks' => 'permit_empty'
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $db = \Config\Database::connect();
        $status = $this->request->getVar('status');
        $remarks = $this->request->getVar('remarks');

        // Fetch application details
        $app = $db->table('dealer_registrations')->where('id', $id)->get()->getRow();
        if (!$app) {
            return $this->respond(['status' => 'error', 'message' => 'Application record not found'], 404);
        }

        $db->transStart();

        // 1. Update application log status
        $db->table('dealer_registrations')
            ->where('id', $id)
            ->update([
                'status'  => $status,
                'remarks' => $remarks
            ]);

        // 2. If approved, toggle wholesale flag inside customer profile
        if ($status === 'approved') {
            $db->table('customers')
                ->where('id', $app->customer_id)
                ->update(['is_wholesale_approved' => 1]);
        } else {
            $db->table('customers')
                ->where('id', $app->customer_id)
                ->update(['is_wholesale_approved' => 0]);
        }

        $db->transComplete();

        if ($db->transStatus() === false) {
            return $this->respond(['status' => 'error', 'message' => 'Database transaction failed'], 500);
        }

        return $this->respond([
            'status'  => 'success',
            'message' => "Dealer application status updated to '{$status}' successfully."
        ]);
    }

    /**
     * Submit custom B2B bulk pricing quotes for an active RFQ.
     * POST /api/v1/admin/rfqs/{id}/quote
     */
    public function submitRfqQuote($id = null)
    {
        if (empty($id)) {
            return $this->respond(['status' => 'error', 'message' => 'RFQ ID is required'], 400);
        }

        $rules = [
            'items'                       => 'required', // Array of [['item_id' => X, 'quoted_unit_price' => Y]]
            'items.*.item_id'             => 'required|integer',
            'items.*.quoted_unit_price'   => 'required|numeric'
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $db = \Config\Database::connect();
        
        // Fetch RFQ record
        $rfq = $db->table('rfqs')->where('id', $id)->get()->getRow();
        if (!$rfq) {
            return $this->respond(['status' => 'error', 'message' => 'RFQ record not found'], 404);
        }

        $items = $this->request->getVar('items');

        $db->transStart();

        // 1. Update quoted unit prices inside line items table
        foreach ($items as $item) {
            $db->table('rfq_items')
                ->where('id', $item->item_id)
                ->where('rfq_id', $id)
                ->update(['quoted_unit_price' => $item->quoted_unit_price]);
        }

        // 2. Transition RFQ status to 'quoted'
        $db->table('rfqs')
            ->where('id', $id)
            ->update(['status' => 'quoted']);

        $db->transComplete();

        if ($db->transStatus() === false) {
            return $this->respond(['status' => 'error', 'message' => 'Database transaction failed'], 500);
        }

        return $this->respond([
            'status'  => 'success',
            'message' => 'Custom wholesale pricing quotes submitted successfully'
        ]);
    }

    /**
     * Retrieve all wholesale RFQs.
     * GET /api/v1/admin/rfqs
     */
    public function listAllRfqs()
    {
        $db = \Config\Database::connect();

        $rfqs = $db->table('rfqs')
            ->select('rfqs.*, customers.first_name, customers.last_name, customers.company_name, users.email')
            ->join('customers', 'customers.id = rfqs.customer_id')
            ->join('users', 'users.id = customers.user_id')
            ->orderBy('rfqs.created_at', 'DESC')
            ->get()
            ->getResult();

        // Populate items for each RFQ
        foreach ($rfqs as $rfq) {
            $rfq->items = $db->table('rfq_items')
                ->select('rfq_items.*, products.name as product_name, products.sku')
                ->join('products', 'products.id = rfq_items.product_id')
                ->where('rfq_items.rfq_id', $rfq->id)
                ->get()
                ->getResult();
        }

        return $this->respond([
            'status' => 'success',
            'data'   => [
                'rfqs' => $rfqs
            ]
        ]);
    }
}
