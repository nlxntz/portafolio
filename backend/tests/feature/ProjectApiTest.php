<?php

use App\Libraries\ProjectImages;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class ProjectApiTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    protected function setUp(): void
    {
        parent::setUp();

        $this->db->table('projects')->insertBatch([
            ['title' => 'Segundo', 'slug' => 'segundo', 'category' => 'ERP & Gestión', 'tech_stack' => 'PHP, MySQL', 'sort_order' => 2],
            ['title' => 'Primero', 'slug' => 'primero', 'category' => 'Full Stack', 'tech_stack' => 'Angular , ,TypeScript', 'sort_order' => 1],
        ]);
    }

    public function testIndexIsOrderedAndExposesTechList(): void
    {
        $data = $this->json($this->get('api/projects'))['data'];

        $this->assertSame(['primero', 'segundo'], array_column($data, 'slug'));
        // Blank entries in the comma-separated stack are dropped.
        $this->assertSame(['Angular', 'TypeScript'], $data[0]['tech_list']);
    }

    public function testIndexFiltersByCategory(): void
    {
        $data = $this->json($this->get('api/projects?category=ERP%20%26%20Gesti%C3%B3n'))['data'];

        $this->assertSame(['segundo'], array_column($data, 'slug'));
    }

    public function testShowFindsBySlugAndReturns404ForUnknown(): void
    {
        $result = $this->get('api/projects/segundo');
        $result->assertStatus(200);
        $this->assertSame(['PHP', 'MySQL'], $this->json($result)['data']['tech_list']);

        $this->get('api/projects/no-existe')->assertStatus(404);
    }

    public function testCreateRequiresAuthentication(): void
    {
        $this->withBodyFormat('json')->post('api/admin/projects', ['title' => 'Nuevo proyecto'])
            ->assertStatus(401);

        $this->dontSeeInDatabase('projects', ['title' => 'Nuevo proyecto']);
    }

    public function testCreateGeneratesSlugAndStoresCaseStudyFields(): void
    {
        $result = $this->asAdmin()->withBodyFormat('json')->post('api/admin/projects', [
            'title'     => 'Nuevo Proyecto Genial',
            'challenge' => 'Un desafío real',
        ]);

        $result->assertStatus(201);
        $this->seeInDatabase('projects', ['slug' => 'nuevo-proyecto-genial', 'challenge' => 'Un desafío real']);
        $this->assertSame([], $this->json($result)['data']['tech_list']);
    }

    public function testUpdateRejectsDuplicateSlug(): void
    {
        $id = $this->idOf('segundo');

        $this->asAdmin()->withBodyFormat('json')->put("api/admin/projects/{$id}", ['title' => 'Segundo', 'slug' => 'primero'])
            ->assertStatus(400);
    }

    public function testUpdateChangesFields(): void
    {
        $id = $this->idOf('segundo');

        $result = $this->asAdmin()->withBodyFormat('json')
            ->put("api/admin/projects/{$id}", ['title' => 'Segundo', 'slug' => 'segundo', 'impact_results' => 'Menos tiempo de espera']);

        $result->assertStatus(200);
        $this->seeInDatabase('projects', ['id' => $id, 'impact_results' => 'Menos tiempo de espera']);
    }

    public function testDeleteRemovesTheProject(): void
    {
        $id = $this->idOf('primero');

        $this->asAdmin()->delete("api/admin/projects/{$id}")->assertStatus(200);
        $this->dontSeeInDatabase('projects', ['id' => $id]);
    }

    public function testImageIsDeletedWithTheLastProjectThatUsesIt(): void
    {
        $images = new ProjectImages();
        $file   = $images->directory() . 'test_' . bin2hex(random_bytes(6)) . '.png';
        file_put_contents($file, 'x');
        $this->db->table('projects')->update(['image_url' => $images->url(basename($file))]);

        try {
            $this->asAdmin()->delete('api/admin/projects/' . $this->idOf('primero'))->assertStatus(200);
            $this->assertFileExists($file); // the other project still shows it

            $this->asAdmin()->withBodyFormat('json')
                ->put('api/admin/projects/' . $this->idOf('segundo'), ['title' => 'Segundo', 'slug' => 'segundo', 'image_url' => ''])
                ->assertStatus(200);
            $this->assertFileDoesNotExist($file);
        } finally {
            @unlink($file);
        }
    }

    private function asAdmin(): self
    {
        $token = service('jwt')->issue(['uid' => 1, 'username' => 'admin', 'email' => 'admin@example.com']);

        return $this->withHeaders(['Authorization' => 'Bearer ' . $token]);
    }

    private function idOf(string $slug): int
    {
        return (int) $this->db->table('projects')->where('slug', $slug)->get()->getRow()->id;
    }

    /**
     * @param \CodeIgniter\Test\TestResponse $result
     */
    private function json($result): array
    {
        return json_decode($result->getJSON(), true);
    }
}
