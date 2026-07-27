<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateCmsTables extends Migration
{
    public function up()
    {
        // 1. Banners Table (Homepage Slider marketing assets)
        $this->forge->addField([
            'id'          => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'title'       => ['type' => 'VARCHAR', 'constraint' => '150'],
            'subtitle'    => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
            'image_url'   => ['type' => 'VARCHAR', 'constraint' => '255'],
            'link_url'    => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
            'sort_order'  => ['type' => 'INT', 'constraint' => '11', 'default' => 0],
            'active'      => ['type' => 'TINYINT', 'constraint' => '1', 'default' => 1],
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
            'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->createTable('banners');

        // 2. Blogs Table (Company news updates & articles)
        $this->forge->addField([
            'id'             => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'title'          => ['type' => 'VARCHAR', 'constraint' => '255'],
            'slug'           => ['type' => 'VARCHAR', 'constraint' => '255'],
            'content'        => ['type' => 'TEXT'],
            'author_id'      => ['type' => 'INT', 'unsigned' => true],
            'featured_image' => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
            'status'         => ['type' => 'ENUM', 'constraint' => ['draft', 'published', 'archived'], 'default' => 'draft'],
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
            'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('slug');
        $this->forge->addForeignKey('author_id', 'users', 'id', 'CASCADE', 'RESTRICT');
        $this->forge->createTable('blogs');
    }

    public function down()
    {
        $this->forge->dropTable('blogs');
        $this->forge->dropTable('banners');
    }
}
