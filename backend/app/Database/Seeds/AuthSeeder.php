<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class AuthSeeder extends Seeder
{
    public function run()
    {
        // 1. Insert default roles
        $roleData = [
            ['name' => 'super_admin', 'description' => 'Full System Administrator Access'],
            ['name' => 'manager', 'description' => 'Store and Order Manager Access']
        ];
        $this->db->table('roles')->insertBatch($roleData);

        // 2. Insert default permissions
        $permissionData = [
            ['slug' => 'manage_catalog', 'description' => 'CRUD products and categories'],
            ['slug' => 'manage_orders', 'description' => 'Update order processing status'],
            ['slug' => 'view_reports', 'description' => 'View sales and financial analytics']
        ];
        $this->db->table('permissions')->insertBatch($permissionData);

        // 3. Create Root Administrator account in users table
        $userData = [
            'email' => 'admin@hardware.local',
            'password_hash' => password_hash('AdminPass321', PASSWORD_BCRYPT),
            'user_type' => 'admin',
            'is_active' => 1
        ];
        $this->db->table('users')->insert($userData);
        $userId = $this->db->insertID();

        // 4. Link admin profile metadata to user record
        $adminData = [
            'user_id' => $userId,
            'role_id' => 1, // super_admin role ID
            'first_name' => 'Root',
            'last_name' => 'Admin',
            'phone' => '9999999999'
        ];
        $this->db->table('admins')->insert($adminData);
    }
}
