<?php

namespace App\Models;

use CodeIgniter\Model;

class InventoryModel extends Model
{
    protected $table = 'inventory';
    protected $primaryKey = 'product_id';
    protected $allowedFields = ['product_id', 'stock_qty', 'low_stock_threshold', 'location_bin'];
}
