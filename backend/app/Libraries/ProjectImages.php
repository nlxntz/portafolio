<?php

namespace App\Libraries;

/**
 * Files uploaded for projects, stored in public/uploads/projects.
 */
class ProjectImages
{
    public const MAX_BYTES = 5 * 1024 * 1024;

    private const URL_PATH = 'uploads/projects/';

    public function __construct(private readonly string $directory = FCPATH . self::URL_PATH)
    {
    }

    /** Creates the folder if needed. */
    public function directory(): string
    {
        if (! is_dir($this->directory)) {
            mkdir($this->directory, 0755, true);
        }

        return $this->directory;
    }

    public function url(string $filename): string
    {
        return base_url(self::URL_PATH . $filename);
    }

    /**
     * Deletes the file behind an image URL. External URLs and anything that is
     * not a plain file name inside the folder are left alone.
     */
    public function deleteByUrl(?string $url): void
    {
        $prefix = base_url(self::URL_PATH);

        if ($url === null || ! str_starts_with($url, $prefix)) {
            return;
        }

        $filename = substr($url, strlen($prefix));

        if (preg_match('/^[A-Za-z0-9_]+\.(png|jpe?g|webp|gif)$/', $filename) === 1 && is_file($this->directory . $filename)) {
            unlink($this->directory . $filename);
        }
    }
}
