<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateUserAndRbacTables extends Migration
{
    public function up()
    {
        // Roles Table
        $this->forge->addField([
            'id' => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'name' => ['type' => 'VARCHAR', 'constraint' => '50'],
            'description' => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->createTable('roles');

        // Permissions Table
        $this->forge->addField([
            'id' => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'slug' => ['type' => 'VARCHAR', 'constraint' => '100'],
            'description' => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->createTable('permissions');

        // Users Table
        $this->forge->addField([
            'id' => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'email' => ['type' => 'VARCHAR', 'constraint' => '255'],
            'password_hash' => ['type' => 'VARCHAR', 'constraint' => '255'],
            'user_type' => ['type' => 'ENUM', 'constraint' => ['customer', 'admin', 'manager'], 'default' => 'customer'],
            'is_active' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 1],
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
            'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
            'deleted_at' => ['type' => 'TIMESTAMP', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('email');
        $this->forge->createTable('users');

        // Admins Table
        $this->forge->addField([
            'id' => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'user_id' => ['type' => 'INT', 'unsigned' => true],
            'role_id' => ['type' => 'INT', 'unsigned' => true],
            'first_name' => ['type' => 'VARCHAR', 'constraint' => '100'],
            'last_name' => ['type' => 'VARCHAR', 'constraint' => '100'],
            'phone' => ['type' => 'VARCHAR', 'constraint' => '20', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('user_id', 'users', 'id', 'CASCADE', 'CASCADE');
        $this->forge->addForeignKey('role_id', 'roles', 'id', 'CASCADE', 'RESTRICT');
        $this->forge->createTable('admins');
    }

    public function down()
    {
        $this->forge->dropTable('admins');
        $this->forge->dropTable('users');
        $this->forge->dropTable('permissions');
        $this->forge->dropTable('roles');
    }
}
