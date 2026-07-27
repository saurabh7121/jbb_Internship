<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateOrderAndPaymentTables extends Migration
{
    public function up()
    {
        // 1. Customers Table
        $this->forge->addField([
            'id'                    => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'user_id'               => ['type' => 'INT', 'unsigned' => true],
            'first_name'            => ['type' => 'VARCHAR', 'constraint' => '100'],
            'last_name'             => ['type' => 'VARCHAR', 'constraint' => '100'],
            'phone'                 => ['type' => 'VARCHAR', 'constraint' => '20'],
            'gstin'                 => ['type' => 'VARCHAR', 'constraint' => '15', 'null' => true],
            'company_name'          => ['type' => 'VARCHAR', 'constraint' => '150', 'null' => true],
            'is_wholesale_approved' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('user_id', 'users', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('customers');

        // 2. Addresses Table
        $this->forge->addField([
            'id'             => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'customer_id'    => ['type' => 'INT', 'unsigned' => true],
            'address_type'   => ['type' => 'ENUM', 'constraint' => ['shipping', 'billing'], 'default' => 'shipping'],
            'street_address' => ['type' => 'TEXT'],
            'city'           => ['type' => 'VARCHAR', 'constraint' => '100'],
            'state'          => ['type' => 'VARCHAR', 'constraint' => '100'],
            'postal_code'    => ['type' => 'VARCHAR', 'constraint' => '10'],
            'country'        => ['type' => 'VARCHAR', 'constraint' => '100', 'default' => 'India'],
            'is_default'     => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('customer_id', 'customers', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('addresses');

        // 3. Orders Table
        $this->forge->addField([
            'id'               => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'customer_id'      => ['type' => 'INT', 'unsigned' => true],
            'order_number'     => ['type' => 'VARCHAR', 'constraint' => '100'],
            'status'           => ['type' => 'ENUM', 'constraint' => ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'], 'default' => 'pending'],
            'subtotal'         => ['type' => 'DECIMAL', 'constraint' => '12,2'],
            'tax_amount'       => ['type' => 'DECIMAL', 'constraint' => '12,2', 'default' => 0.00],
            'discount_amount'  => ['type' => 'DECIMAL', 'constraint' => '12,2', 'default' => 0.00],
            'total_amount'     => ['type' => 'DECIMAL', 'constraint' => '12,2'],
            'shipping_address' => ['type' => 'TEXT'],
            'billing_address'  => ['type' => 'TEXT'],
            'tracking_number'  => ['type' => 'VARCHAR', 'constraint' => '100', 'null' => true],
            'notes'            => ['type' => 'TEXT', 'null' => true],
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
            'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('order_number');
        $this->forge->addForeignKey('customer_id', 'customers', 'id', 'CASCADE', 'RESTRICT');
        $this->forge->createTable('orders');

        // 4. Order Items Table
        $this->forge->addField([
            'id'           => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'order_id'     => ['type' => 'INT', 'unsigned' => true],
            'product_id'   => ['type' => 'INT', 'unsigned' => true],
            'product_name' => ['type' => 'VARCHAR', 'constraint' => '255'],
            'price'        => ['type' => 'DECIMAL', 'constraint' => '12,2'],
            'quantity'     => ['type' => 'INT', 'unsigned' => true],
            'total'        => ['type' => 'DECIMAL', 'constraint' => '12,2'],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('order_id', 'orders', 'id', 'CASCADE', 'CASCADE');
        $this->forge->addForeignKey('product_id', 'products', 'id', 'CASCADE', 'RESTRICT');
        $this->forge->createTable('order_items');

        // 5. Payments Table
        $this->forge->addField([
            'id'                 => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'order_id'           => ['type' => 'INT', 'unsigned' => true],
            'gateway_name'       => ['type' => 'ENUM', 'constraint' => ['razorpay', 'phonepe', 'payu', 'cashfree', 'cod']],
            'gateway_order_id'   => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
            'gateway_payment_id' => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
            'status'             => ['type' => 'ENUM', 'constraint' => ['initiated', 'authorized', 'captured', 'failed', 'refunded'], 'default' => 'initiated'],
            'amount'             => ['type' => 'DECIMAL', 'constraint' => '12,2'],
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
            'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('order_id', 'orders', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('payments');
    }

    public function down()
    {
        $this->forge->dropTable('payments');
        $this->forge->dropTable('order_items');
        $this->forge->dropTable('orders');
        $this->forge->dropTable('addresses');
        $this->forge->dropTable('customers');
    }
}
