<?php

namespace App\Models;

use CodeIgniter\Model;

class OrderModel extends Model
{
    protected $table = 'orders';
    protected $primaryKey = 'id';
    protected $allowedFields = [
        'customer_id', 'order_number', 'status', 'subtotal', 
        'tax_amount', 'discount_amount', 'total_amount', 
        'shipping_address', 'billing_address', 'tracking_number', 'notes'
    ];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';
}
