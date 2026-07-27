<?php

namespace App\Models;

use CodeIgniter\Model;

class DealerRegistrationModel extends Model
{
    protected $table = 'dealer_registrations';
    protected $primaryKey = 'id';
    protected $allowedFields = ['customer_id', 'business_license_no', 'tax_doc_path', 'status', 'remarks'];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = '';
}
