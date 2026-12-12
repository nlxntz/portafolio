<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * Adds the case-study fields shown in the project detail modal,
 * so the API returns the same content as the frontend fallback data.
 */
class AddCaseStudyFieldsToProjects extends Migration
{
    public function up()
    {
        $this->forge->addColumn('projects', [
            'challenge' => [
                'type'  => 'TEXT',
                'null'  => true,
                'after' => 'description',
            ],
            'architecture_details' => [
                'type'  => 'TEXT',
                'null'  => true,
                'after' => 'challenge',
            ],
            'impact_results' => [
                'type'  => 'TEXT',
                'null'  => true,
                'after' => 'architecture_details',
            ],
            'system_flow' => [
                'type'       => 'VARCHAR',
                'constraint' => '255',
                'null'       => true,
                'after'      => 'impact_results',
            ],
        ]);
    }

    public function down()
    {
        // Plain ALTER TABLE works on MySQL and SQLite >= 3.35. Forge::dropColumn on
        // SQLite rebuilds the table and fails on the UNIQUE index of `slug`.
        $table = $this->db->prefixTable('projects');

        foreach (['system_flow', 'impact_results', 'architecture_details', 'challenge'] as $column) {
            $this->db->query("ALTER TABLE {$table} DROP COLUMN {$column}");
        }
    }
}
