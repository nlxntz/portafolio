<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;
use RuntimeException;

class PortfolioSeeder extends Seeder
{
    private const MIN_ADMIN_PASSWORD_LENGTH = 12;

    public function run()
    {
        // Read and validate before truncating, so a bad config never leaves the table empty.
        $admin = $this->adminCredentialsFromEnv();

        // -------------------------------------------------------------
        // SEED: USUARIO ADMINISTRADOR
        // -------------------------------------------------------------
        $userModel = $this->db->table('users');
        $userModel->truncate();

        $userModel->insert([
            'username'      => $admin['username'],
            'email'         => $admin['email'],
            'password_hash' => password_hash($admin['password'], PASSWORD_BCRYPT),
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
                'challenge'   => 'Gestionar expedientes clínicos y fichas de pacientes eliminando la duplicidad de registros y asegurando consistencia transaccional y privacidad de datos de salud.',
                'architecture_details' => 'Arquitectura desacoplada en 3 capas. SPA en Angular 19 conectada vía HTTP/REST a un backend en CodeIgniter 4 (PHP 8). Modelo relacional normalizado en MySQL con restricciones de integridad y contenerización mediante Docker Compose.',
                'impact_results' => 'Centralización de fichas clínicas, reducción del tiempo de búsqueda de pacientes a milisegundos y entorno 100% reproducible en Docker.',
                'system_flow' => 'Angular 19 SPA ➔ RESTful API (CodeIgniter 4) ➔ MySQL 8 (Docker)',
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
                'challenge'   => 'Optimizar tiempos de atención en locales gastronómicos, eliminando cartas físicas y permitiendo a comensales pedir directamente desde sus mesas sin instalar aplicaciones nativas.',
                'architecture_details' => 'Plataforma web basada en Django (Python) con arquitectura MVT. Generación dinámica de códigos QR únicos vinculados a mesas, gestión de catálogo con categorías y panel de comandas en tiempo real.',
                'impact_results' => 'Digitalización completa de la toma de pedidos, reducción del tiempo de espera del cliente y panel administrativo intuitivo para actualización de menú al instante.',
                'system_flow' => 'Cliente Móvil (QR) ➔ Django Views/ORM ➔ Base de Datos Relacional ➔ Panel de Cocina',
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
                'challenge'   => 'Diseñar una plataforma de presentación profesional de alto rendimiento junto con un CMS seguro para administrar dinámicamente proyectos y contactos sin tocar la base de código.',
                'architecture_details' => 'SPA reactiva basada en Signals de Angular 19 con Tailwind CSS. Backend RESTful en CodeIgniter 4 asegurado mediante autenticación JWT (JSON Web Tokens), endpoints protegidos por filtros de middleware y aislamiento en contenedores Docker.',
                'impact_results' => 'Puntuación 95+ en rendimiento y accesibilidad, arquitectura escalable desacoplada y panel administrativo seguro para control total de contenido.',
                'system_flow' => 'Angular 19 Signals ➔ JWT Auth / Middleware CI4 ➔ MySQL 8 ➔ Docker Engine',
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
                'challenge'   => 'Supervisar y gestionar el ciclo de vida de más de un centenar de activos tecnológicos críticos (servidores, terminales de control, switches) en un entorno logístico e industrial 24/7.',
                'architecture_details' => 'Sistema modular desarrollado en PHP con base de datos relacional MySQL sobre Windows Server. Módulos de trazabilidad de hardware, bitácora de mantenimiento preventivo/correctivo y control de disponibilidad.',
                'impact_results' => 'Control total del inventario de infraestructura crítica, disminución de tiempos de respuesta ante fallas y registro histórico de incidentes para auditoría operativa.',
                'system_flow' => 'Interfaz Web Operativa ➔ Core PHP Transaccional ➔ MySQL Server ➔ Windows Server Host',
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

    /**
     * Admin credentials come from the environment so they never live in the repository.
     *
     * @return array{username: string, email: string, password: string}
     */
    private function adminCredentialsFromEnv(): array
    {
        $username = trim((string) env('ADMIN_USERNAME', 'admin'));
        $email    = trim((string) env('ADMIN_EMAIL', ''));
        $password = (string) env('ADMIN_PASSWORD', '');

        if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new RuntimeException('Set a valid ADMIN_EMAIL in backend/.env before running PortfolioSeeder.');
        }

        if (strlen($password) < self::MIN_ADMIN_PASSWORD_LENGTH) {
            throw new RuntimeException(sprintf(
                'Set ADMIN_PASSWORD (at least %d characters) in backend/.env before running PortfolioSeeder.',
                self::MIN_ADMIN_PASSWORD_LENGTH,
            ));
        }

        return ['username' => $username, 'email' => $email, 'password' => $password];
    }
}
