<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateWholesaleAndRfqTables extends Migration
{
    public function up()
    {
        // 1. Wholesale Enquiries Table (B2B contacts)
        $this->forge->addField([
            'id'           => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'company_name' => ['type' => 'VARCHAR', 'constraint' => '150'],
            'contact_name' => ['type' => 'VARCHAR', 'constraint' => '150'],
            'email'        => ['type' => 'VARCHAR', 'constraint' => '255'],
            'phone'        => ['type' => 'VARCHAR', 'constraint' => '20'],
            'message'      => ['type' => 'TEXT'],
            'gstin'        => ['type' => 'VARCHAR', 'constraint' => '15'],
            'status'       => ['type' => 'ENUM', 'constraint' => ['pending', 'contacted', 'closed'], 'default' => 'pending'],
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->createTable('wholesale_enquiries');

        // 2. Dealer Registrations Table (B2B verification requests)
        $this->forge->addField([
            'id'                  => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'customer_id'         => ['type' => 'INT', 'unsigned' => true],
            'business_license_no' => ['type' => 'VARCHAR', 'constraint' => '100'],
            'tax_doc_path'        => ['type' => 'VARCHAR', 'constraint' => '255'],
            'status'              => ['type' => 'ENUM', 'constraint' => ['pending', 'approved', 'rejected'], 'default' => 'pending'],
            'remarks'             => ['type' => 'TEXT', 'null' => true],
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('customer_id', 'customers', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('dealer_registrations');

        // 3. RFQs Table (Request for Quotes)
        $this->forge->addField([
            'id'          => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'customer_id' => ['type' => 'INT', 'unsigned' => true],
            'rfq_number'  => ['type' => 'VARCHAR', 'constraint' => '100'],
            'status'      => ['type' => 'ENUM', 'constraint' => ['pending', 'reviewed', 'quoted', 'accepted', 'expired'], 'default' => 'pending'],
            'valid_until' => ['type' => 'DATE', 'null' => true],
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('rfq_number');
        $this->forge->addForeignKey('customer_id', 'customers', 'id', 'CASCADE', 'RESTRICT');
        $this->forge->createTable('rfqs');

        // 4. RFQ Items Table (Bulk line items requested)
        $this->forge->addField([
            'id'                => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'rfq_id'            => ['type' => 'INT', 'unsigned' => true],
            'product_id'        => ['type' => 'INT', 'unsigned' => true],
            'qty'               => ['type' => 'INT', 'unsigned' => true],
            'target_price'      => ['type' => 'DECIMAL', 'constraint' => '12,2', 'null' => true],
            'quoted_unit_price' => ['type' => 'DECIMAL', 'constraint' => '12,2', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('rfq_id', 'rfqs', 'id', 'CASCADE', 'CASCADE');
        $this->forge->addForeignKey('product_id', 'products', 'id', 'CASCADE', 'RESTRICT');
        $this->forge->createTable('rfq_items');
    }

    public function down()
    {
        $this->forge->dropTable('rfq_items');
        $this->forge->dropTable('rfqs');
        $this->forge->dropTable('dealer_registrations');
        $this->forge->dropTable('wholesale_enquiries');
    }
}
