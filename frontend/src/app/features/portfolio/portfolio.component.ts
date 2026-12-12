import { Component, OnInit, HostListener, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ProjectService, Project } from '../../core/services/project.service';
import { ContactService, ContactMessage } from '../../core/services/contact.service';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './portfolio.component.html'
})
export class PortfolioComponent implements OnInit {
  // Estado reactivo con Signals (con proyectos iniciales de respaldo alineados a repositorios activos)
  projects = signal<Project[]>([
    {
      id: 1,
      title: 'Gestión Hospitalaria de Pacientes',
      slug: 'gestion-hospitalaria-pacientes',
      category: 'Full Stack',
      summary: 'Sistema clínico y gestión de pacientes con arquitectura desacoplada, API REST y Docker.',
      description: 'Plataforma completa para la administración de expedientes clínicos, control de citas y seguimiento de tratamientos. Implementado con una API RESTful en CodeIgniter 4 consumida por una SPA reactiva en Angular, empaquetado en contenedores Docker.',
      challenge: 'Gestionar expedientes clínicos y fichas de pacientes eliminando la duplicidad de registros y asegurando consistencia transaccional y privacidad de datos de salud.',
      architecture_details: 'Arquitectura desacoplada en 3 capas. SPA en Angular 19 conectada vía HTTP/REST a un backend en CodeIgniter 4 (PHP 8). Modelo relacional normalizado en MySQL con restricciones de integridad y contenerización mediante Docker Compose.',
      impact_results: 'Centralización de fichas clínicas, reducción del tiempo de búsqueda de pacientes a milisegundos y entorno 100% reproducible en Docker.',
      system_flow: 'Angular 19 SPA ➔ RESTful API (CodeIgniter 4) ➔ MySQL 8 (Docker)',
      tech_stack: 'CodeIgniter 4, Angular, PHP 8, MySQL, Docker, Tailwind CSS',
      tech_list: ['CodeIgniter 4', 'Angular', 'PHP 8', 'MySQL', 'Docker', 'Tailwind CSS'],
      github_url: 'https://github.com/nlxntz/prueba-tecnica-pacientes',
      is_featured: 1,
      sort_order: 1
    },
    {
      id: 2,
      title: 'Sistema de Pedidos & Menú Digital QR',
      slug: 'sistema-pedidos-menu-qr',
      category: 'Full Stack',
      summary: 'Plataforma web de autoservicio para restaurantes con código QR por mesa, comandas y catálogo.',
      description: 'Sistema desarrollado en Python con Django para digitalizar la atención en locales y restaurantes. Permite a los clientes escanear un código QR en su mesa para visualizar el menú, armar su orden y enviarla en tiempo real, facilitando la administración de mesas, productos y pedidos desde un panel de gestión.',
      challenge: 'Optimizar tiempos de atención en locales gastronómicos, eliminando cartas físicas y permitiendo a comensales pedir directamente desde sus mesas sin instalar aplicaciones nativas.',
      architecture_details: 'Plataforma web basada en Django (Python) con arquitectura MVT. Generación dinámica de códigos QR únicos vinculados a mesas, gestión de catálogo con categorías y panel de comandas en tiempo real.',
      impact_results: 'Digitalización completa de la toma de pedidos, reducción del tiempo de espera del cliente y panel administrativo intuitivo para actualización de menú al instante.',
      system_flow: 'Cliente Móvil (QR) ➔ Django Views/ORM ➔ Base de Datos Relacional ➔ Panel de Cocina',
      tech_stack: 'Python, Django, SQLite, HTML5, CSS3, JavaScript',
      tech_list: ['Python', 'Django', 'SQLite', 'HTML5', 'CSS3', 'JavaScript'],
      github_url: 'https://github.com/nlxntz/proyecto_qr',
      is_featured: 1,
      sort_order: 2
    },
    {
      id: 3,
      title: 'Plataforma de Portafolio & CMS Profesional',
      slug: 'plataforma-portafolio-cms',
      category: 'Full Stack',
      summary: 'Arquitectura desacoplada con Angular 19, API REST en CodeIgniter 4, JWT, Docker y panel de administración.',
      description: 'Plataforma web moderna orientada a la presentación interactiva de perfil profesional, certificaciones y proyectos con panel de control administrativo para la gestión dinámica de contenido, contactos y auditoría.',
      challenge: 'Diseñar una plataforma de presentación profesional de alto rendimiento junto con un CMS seguro para administrar dinámicamente proyectos y contactos sin tocar la base de código.',
      architecture_details: 'SPA reactiva basada en Signals de Angular 19 con Tailwind CSS. Backend RESTful en CodeIgniter 4 asegurado mediante autenticación JWT (JSON Web Tokens), endpoints protegidos por filtros de middleware y aislamiento en contenedores Docker.',
      impact_results: 'Puntuación 95+ en rendimiento y accesibilidad, arquitectura escalable desacoplada y panel administrativo seguro para control total de contenido.',
      system_flow: 'Angular 19 Signals ➔ JWT Auth / Middleware CI4 ➔ MySQL 8 ➔ Docker Engine',
      tech_stack: 'Angular 19, CodeIgniter 4, PHP 8, MySQL, Docker, TypeScript, Tailwind CSS',
      tech_list: ['Angular 19', 'CodeIgniter 4', 'PHP 8', 'MySQL', 'Docker', 'TypeScript', 'Tailwind CSS'],
      github_url: 'https://github.com/nlxntz/portafolio',
      is_featured: 1,
      sort_order: 3
    },
    {
      id: 4,
      title: 'Sistema de Inventario TI — Portuaria Corral',
      slug: 'inventario-portuaria-corral',
      category: 'ERP & Gestión',
      summary: 'Control de activos tecnológicos, mantenimiento de servidores y alertas inteligentes para entorno portuario.',
      description: 'Sistema desarrollado para la gestión y seguimiento del inventario de infraestructura TI de Portuaria Corral. Incluye bitácora de mantenimiento correctivo/preventivo y control de disponibilidad de hardware crítico.',
      challenge: 'Supervisar y gestionar el ciclo de vida de más de un centenar de activos tecnológicos críticos (servidores, terminales de control, switches) en un entorno logístico e industrial 24/7.',
      architecture_details: 'Sistema modular desarrollado en PHP con base de datos relacional MySQL sobre Windows Server. Módulos de trazabilidad de hardware, bitácora de mantenimiento preventivo/correctivo y control de disponibilidad.',
      impact_results: 'Control total del inventario de infraestructura crítica, disminución de tiempos de respuesta ante fallas y registro histórico de incidentes para auditoría operativa.',
      system_flow: 'Interfaz Web Operativa ➔ Core PHP Transaccional ➔ MySQL Server ➔ Windows Server Host',
      tech_stack: 'PHP, MySQL, JavaScript, Windows Server, Bootstrap',
      tech_list: ['PHP', 'MySQL', 'JavaScript', 'Windows Server', 'Bootstrap'],
      github_url: '',
      is_featured: 1,
      sort_order: 4
    }
  ]);
  activeCategory = signal<string>('all');
  searchQuery = signal<string>('');
  selectedProject = signal<Project | null>(null);
  isLoadingProjects = signal<boolean>(false);

  // Categorías de filtrado
  categories = [
    { id: 'all', label: 'Todos' },
    { id: 'Full Stack', label: 'Full Stack' },
    { id: 'ERP & Gestión', label: 'ERP & Gestión' }
  ];

  // Proyectos filtrados reactivamente por categoría Y búsqueda
  filteredProjects = computed(() => {
    const cat = this.activeCategory().toLowerCase();
    const query = this.searchQuery().trim().toLowerCase();
    const list = this.projects();

    return list.filter(p => {
      const matchesCat = cat === 'all' || p.category?.toLowerCase() === cat;
      const matchesQuery = !query ||
        p.title.toLowerCase().includes(query) ||
        p.summary?.toLowerCase().includes(query) ||
        p.tech_stack?.toLowerCase().includes(query) ||
        p.category?.toLowerCase().includes(query);

      return matchesCat && matchesQuery;
    });
  });

  // Estado del formulario de contacto
  contactForm: ContactMessage = {
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '' // honeypot
  };
  isSubmitting = signal<boolean>(false);
  submitSuccess = signal<string | null>(null);
  submitError = signal<string | null>(null);

  // Mejoras Interactivas
  copiedEmail = signal<boolean>(false);
  activeSection = signal<string>('home');
  showScrollTop = signal<boolean>(false);

  // Animación Typewriter con su rol actual en el Hospital Base de Valdivia
  typewriterTitles = [
    'Desarrollador en Hospital Base de Valdivia',
    'Full Stack Engineer (PHP & Angular)',
    'Especialista en Sistemas Críticos & ERPs',
    'Ingeniero en Informática'
  ];
  currentTypewriterText = signal<string>('Desarrollador en Hospital Base de Valdivia');
  private typeIndex = 0;
  private charIndex = 0;
  private isDeleting = false;

  constructor(
    private projectService: ProjectService,
    private contactService: ContactService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.startTypewriter();
  }

  loadProjects(): void {
    this.isLoadingProjects.set(true);
    this.projectService.getProjects().subscribe({
      next: (res) => {
        this.projects.set(res.data);
        this.isLoadingProjects.set(false);
      },
      error: () => {
        this.isLoadingProjects.set(false);
      }
    });
  }

  setCategory(cat: string): void {
    this.activeCategory.set(cat);
  }

  onSearchChange(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.searchQuery.set(val);
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (typeof window === 'undefined') return;
    const scrollPos = window.scrollY + 250;
    const sections = ['home', 'about', 'skills', 'projects', 'contact'];
    for (const section of sections) {
      const el = document.getElementById(section);
      if (el) {
        const top = el.offsetTop;
        const height = el.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          this.activeSection.set(section);
          break;
        }
      }
    }
    this.showScrollTop.set(window.scrollY > 400);
  }

  copyEmail(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('lintznicolas2@gmail.com').then(() => {
        this.copiedEmail.set(true);
        setTimeout(() => this.copiedEmail.set(false), 2500);
      });
    }
  }

  scrollToTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onCardMouseMove(event: MouseEvent): void {
    const card = event.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  }

  isEmailValid(email: string): boolean | null {
    if (!email || !email.trim()) return null;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  openProjectModal(project: Project): void {
    this.selectedProject.set(project);
  }

  closeProjectModal(): void {
    this.selectedProject.set(null);
  }

  submitContact(): void {
    if (!this.contactForm.name || !this.contactForm.email || !this.contactForm.message) {
      this.submitError.set('Por favor completa todos los campos obligatorios.');
      return;
    }

    this.isSubmitting.set(true);
    this.submitSuccess.set(null);
    this.submitError.set(null);

    this.contactService.sendMessage(this.contactForm).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        const msg = res.message || '¡Gracias! Tu mensaje fue recibido correctamente.';
        this.submitSuccess.set(msg);
        this.contactForm = { name: '', email: '', subject: '', message: '', website: '' };
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const errorMsg = err.error?.message || 'Hubo un error al enviar tu mensaje. Inténtalo de nuevo.';
        this.submitError.set(errorMsg);
      }
    });
  }

  private startTypewriter(): void {
    const typeSpeed = () => {
      const currentFullText = this.typewriterTitles[this.typeIndex];

      if (this.isDeleting) {
        this.charIndex--;
        this.currentTypewriterText.set(currentFullText.substring(0, this.charIndex));
      } else {
        this.charIndex++;
        this.currentTypewriterText.set(currentFullText.substring(0, this.charIndex));
      }

      let speed = this.isDeleting ? 35 : 75;

      if (!this.isDeleting && this.charIndex === currentFullText.length) {
        speed = 2200; // pausa al terminar la frase
        this.isDeleting = true;
      } else if (this.isDeleting && this.charIndex === 0) {
        this.isDeleting = false;
        this.typeIndex = (this.typeIndex + 1) % this.typewriterTitles.length;
        speed = 400;
      }

      setTimeout(typeSpeed, speed);
    };

    setTimeout(typeSpeed, 800);
  }
}