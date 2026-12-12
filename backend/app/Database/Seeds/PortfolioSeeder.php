<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class PortfolioSeeder extends Seeder
{
    public function run()
    {
        // -------------------------------------------------------------
        // SEED: USUARIO ADMINISTRADOR
        // -------------------------------------------------------------
        $userModel = $this->db->table('users');
        $userModel->truncate();

        $userModel->insert([
            'username'      => 'admin',
            'email'         => 'lintznicolas2@gmail.com',
            'password_hash' => password_hash('Admin@2026!', PASSWORD_BCRYPT),
            'created_at'    => date('Y-m-d H:i:s'),
            'updated_at'    => date('Y-m-d H:i:s'),
        ]);

        // -------------------------------------------------------------
        // SEED: PROYECTOS INICIALES
        // -------------------------------------------------------------
        $projectModel = $this->db->table('projects');
        $projectModel->truncate();

        $projects = [
            [
                'title'       => 'Gestión Hospitalaria de Pacientes',
                'slug'        => 'gestion-hospitalaria-pacientes',
                'category'    => 'Full Stack',
                'summary'     => 'Sistema clínico y gestión de pacientes con arquitectura desacoplada, API REST y Docker.',
                'description' => 'Plataforma completa para la administración de expedientes clínicos, control de citas y seguimiento de tratamientos. Implementado con una API RESTful en CodeIgniter 4 consumida por una SPA reactiva en Angular, empaquetado en contenedores Docker.',
                'tech_stack'  => 'CodeIgniter 4, Angular, PHP 8, MySQL, Docker, Tailwind CSS',
                'image_url'   => '',
                'github_url'  => 'https://github.com/nlxntz/prueba-tecnica-pacientes',
                'live_url'    => '',
                'is_featured' => 1,
                'sort_order'  => 1,
                'created_at'  => date('Y-m-d H:i:s'),
                'updated_at'  => date('Y-m-d H:i:s'),
            ],
            [
                'title'       => 'Sistema de Pedidos & Menú Digital QR',
                'slug'        => 'sistema-pedidos-menu-qr',
                'category'    => 'Full Stack',
                'summary'     => 'Plataforma web de autoservicio para restaurantes con código QR por mesa, comandas y catálogo.',
                'description' => 'Sistema desarrollado en Python con Django para digitalizar la atención en locales y restaurantes. Permite a los clientes escanear un código QR en su mesa para visualizar el menú, armar su orden y enviarla en tiempo real, facilitando la administración de mesas, productos y pedidos desde un panel de gestión.',
                'tech_stack'  => 'Python, Django, SQLite, HTML5, CSS3, JavaScript',
                'image_url'   => '',
                'github_url'  => 'https://github.com/nlxntz/proyecto_qr',
                'live_url'    => '',
                'is_featured' => 1,
                'sort_order'  => 2,
                'created_at'  => date('Y-m-d H:i:s'),
                'updated_at'  => date('Y-m-d H:i:s'),
            ],
            [
                'title'       => 'Plataforma de Portafolio & CMS Profesional',
                'slug'        => 'plataforma-portafolio-cms',
                'category'    => 'Full Stack',
                'summary'     => 'Arquitectura desacoplada con Angular 19, API REST en CodeIgniter 4, JWT, Docker y panel de administración.',
                'description' => 'Plataforma web moderna orientada a la presentación interactiva de perfil profesional, certificaciones y proyectos con panel de control administrativo para la gestión dinámica de contenido, contactos y auditoría.',
                'tech_stack'  => 'Angular 19, CodeIgniter 4, PHP 8, MySQL, Docker, TypeScript, Tailwind CSS',
                'image_url'   => '',
                'github_url'  => 'https://github.com/nlxntz/portafolio',
                'live_url'    => '',
                'is_featured' => 1,
                'sort_order'  => 3,
                'created_at'  => date('Y-m-d H:i:s'),
                'updated_at'  => date('Y-m-d H:i:s'),
            ],
            [
                'title'       => 'Sistema de Inventario TI — Portuaria Corral',
                'slug'        => 'inventario-portuaria-corral',
                'category'    => 'ERP & Gestión',
                'summary'     => 'Control de activos tecnológicos, mantenimiento de servidores y alertas inteligentes para entorno portuario.',
                'description' => 'Sistema desarrollado para la gestión y seguimiento del inventario de infraestructura TI de Portuaria Corral. Incluye bitácora de mantenimiento correctivo/preventivo y control de disponibilidad de hardware crítico.',
                'tech_stack'  => 'PHP, MySQL, JavaScript, Windows Server, Bootstrap',
                'image_url'   => '',
                'github_url'  => '',
                'live_url'    => '',
                'is_featured' => 1,
                'sort_order'  => 4,
                'created_at'  => date('Y-m-d H:i:s'),
                'updated_at'  => date('Y-m-d H:i:s'),
            ],
        ];

        $projectModel->insertBatch($projects);
    }
}
