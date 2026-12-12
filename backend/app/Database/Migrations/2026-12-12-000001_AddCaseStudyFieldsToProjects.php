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
        $this->forge->dropColumn('projects', ['challenge', 'architecture_details', 'impact_results', 'system_flow']);
    }
}
