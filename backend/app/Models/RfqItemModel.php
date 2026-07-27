<?php

namespace App\Models;

use CodeIgniter\Model;

class RfqItemModel extends Model
{
    protected $table = 'rfq_items';
    protected $primaryKey = 'id';
    protected $allowedFields = ['rfq_id', 'product_id', 'qty', 'target_price', 'quoted_unit_price'];
}
