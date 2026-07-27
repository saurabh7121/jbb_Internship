<?php

namespace App\Models;

use CodeIgniter\Model;

class WholesaleEnquiryModel extends Model
{
    protected $table = 'wholesale_enquiries';
    protected $primaryKey = 'id';
    protected $allowedFields = ['company_name', 'contact_name', 'email', 'phone', 'message', 'gstin', 'status'];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = '';
}
