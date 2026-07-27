<?php

namespace App\Models;

use CodeIgniter\Model;

class RfqModel extends Model
{
    protected $table = 'rfqs';
    protected $primaryKey = 'id';
    protected $allowedFields = ['customer_id', 'rfq_number', 'status', 'valid_until'];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = '';
}
