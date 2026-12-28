<?php

use App\Libraries\ProjectImages;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * @internal
 */
final class ProjectImagesTest extends CIUnitTestCase
{
    private string $directory;

    protected function setUp(): void
    {
        parent::setUp();
        $this->directory = sys_get_temp_dir() . '/' . uniqid('images_', true) . '/uploads/';
    }

    protected function tearDown(): void
    {
        array_map('unlink', glob(dirname($this->directory) . '/{,uploads/}*.*', GLOB_BRACE) ?: []);
        @rmdir($this->directory);
        @rmdir(dirname($this->directory));
        parent::tearDown();
    }

    public function testDirectoryIsNotWritableByEveryone(): void
    {
        $directory = (new ProjectImages($this->directory))->directory();

        $this->assertDirectoryExists($directory);
        $this->assertSame(0, fileperms($directory) & 0o002);
    }

    public function testDeletesOnlyItsOwnImages(): void
    {
        $images = new ProjectImages($this->directory);
        file_put_contents($images->directory() . '1700_abc.png', 'x');
        file_put_contents(dirname($this->directory) . '/secret.png', 'x');

        $images->deleteByUrl(null);
        $images->deleteByUrl('https://otro-sitio.cl/uploads/projects/1700_abc.png');
        $images->deleteByUrl($images->url('../secret.png'));
        $this->assertFileExists($this->directory . '1700_abc.png');
        $this->assertFileExists(dirname($this->directory) . '/secret.png');

        $images->deleteByUrl($images->url('1700_abc.png'));
        $this->assertFileDoesNotExist($this->directory . '1700_abc.png');
    }
}
