<?php

namespace App\Models;

use CodeIgniter\Model;

class ProjectModel extends Model
{
    protected $table            = 'projects';
    protected $primaryKey       = 'id';
    protected $useAutoIncrement = true;
    protected $returnType       = 'array';
    protected $useSoftDeletes   = false;
    protected $protectFields    = true;
    protected $allowedFields    = [
        'title',
        'slug',
        'category',
        'summary',
        'description',
        'challenge',
        'architecture_details',
        'impact_results',
        'system_flow',
        'tech_stack',
        'image_url',
        'github_url',
        'live_url',
        'is_featured',
        'sort_order',
    ];

    protected bool $allowEmptyInserts = false;

    // Fechas
    protected $useTimestamps = true;
    protected $dateFormat    = 'datetime';
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';

    // Reglas de validación
    protected $validationRules = [
        // Required by CodeIgniter 4.7 for the {id} placeholder used in is_unique.
        'id'       => 'permit_empty|is_natural_no_zero',
        'title'    => 'required|min_length[3]|max_length[200]',
        'slug'     => 'required|min_length[3]|max_length[200]|is_unique[projects.slug,id,{id}]',
        'category' => 'permit_empty|max_length[100]',
    ];

    // Every read exposes `tech_list` (array) next to the stored comma-separated `tech_stack`.
    protected $afterFind = ['addTechList'];

    /**
     * @param array{data: array|null, singleton: bool} $event
     */
    protected function addTechList(array $event): array
    {
        if (empty($event['data'])) {
            return $event;
        }

        $event['data'] = $event['singleton']
            ? $this->withTechList($event['data'])
            : array_map(fn (array $project): array => $this->withTechList($project), $event['data']);

        return $event;
    }

    private function withTechList(array $project): array
    {
        $project['tech_list'] = array_values(array_filter(array_map('trim', explode(',', $project['tech_stack'] ?? ''))));

        return $project;
    }
}
