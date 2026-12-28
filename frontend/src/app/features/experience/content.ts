export const EMAIL = 'lintznicolas2@gmail.com';
export const CV = 'cv/1CVNicolasLintz.pdf';

export interface ProjectCase {
  title: string;
  summary: string;
  tech: string;
  problem: string;
  solution: string;
  result: string;
  image: string;
  alt: string;
  caption: string;
  link: { href: string; label: string } | null;
}

export const PROJECTS: ProjectCase[] = [
  {
    title: 'Ingreso de pacientes',
    summary: 'Registro con RUT único, previsión y motivo de consulta.',
    tech: 'Angular, CodeIgniter 4, MySQL, Docker',
    problem: 'Un RUT mal escrito o repetido basta para duplicar la ficha de una persona.',
    solution:
      'El formulario en Angular da formato al RUT y revisa duplicados; una API REST en CodeIgniter 4 crea, edita y elimina; MySQL exige que el RUT sea único.',
    result: 'Un solo registro por paciente, y todo el sistema se levanta con un comando de Docker.',
    image: 'img/pacientes.jpg',
    alt: 'Formulario y lista de pacientes registrados',
    caption: 'Mi sistema funcionando, con datos ficticios',
    link: {
      href: 'https://github.com/nlxntz/prueba-tecnica-pacientes',
      label: 'Ver en GitHub'
    }
  },
  {
    title: 'Pedidos y menú digital QR',
    summary: 'Autoservicio por mesa para restaurantes.',
    tech: 'Python, Django, SQLite, JavaScript',
    problem: 'Atender más rápido sin cartas impresas ni una aplicación que instalar.',
    solution: 'Un código QR único por mesa, catálogo por categorías y un panel donde llegan las comandas.',
    result: 'El cliente pide desde su mesa y el local cambia el menú al instante.',
    image: 'img/menu.jpg',
    alt: 'Carta en el teléfono y panel con pedidos',
    caption: 'La demo que acabas de usar',
    link: {
      href: '#menu',
      label: 'Probar la demo'
    }
  },
  {
    title: 'Portafolio con panel de administración',
    summary: 'API protegida con JWT y contenido editable.',
    tech: 'Angular 19, CodeIgniter 4, MySQL, Docker',
    problem: 'Actualizar proyectos y leer mensajes sin tocar el código.',
    solution: 'API REST con autenticación JWT, límite de peticiones y un panel propio en Angular.',
    result: 'Contenido editable desde el panel, con el sitio y la API desplegables por separado.',
    image: 'img/panel.jpg',
    alt: 'Panel de administración con la lista de proyectos',
    caption: 'Mi panel funcionando, con mensajes de ejemplo',
    link: {
      href: 'https://github.com/nlxntz/portafolio',
      label: 'Ver en GitHub'
    }
  },
  {
    title: 'Inventario TI de Portuaria Corral',
    summary: 'Activos, mantenciones e historial de fallas.',
    tech: 'PHP, MySQL, Windows Server',
    problem: 'Equipos críticos en un puerto que opera 24/7.',
    solution: 'Sistema modular en PHP con trazabilidad de cada equipo y bitácora de mantenimiento.',
    result: 'Inventario completo y un historial de incidentes disponible para auditorías.',
    image: 'img/puerto.jpg',
    alt: 'Barco, contenedores y grúa hechos de bloques',
    caption: 'Ilustración. El sistema es de uso interno',
    link: null
  }
];

export const CERTIFICATES: { file: string; title: string; detail: string; hours: number }[] = [
  {
    file: 'certificates/certificado_desarrollador_full_stack.pdf',
    title: 'Desarrollador Full Stack',
    detail: 'Programación front end y back end',
    hours: 162
  },
  {
    file: 'certificates/certificado_arquitectura_cloud.pdf',
    title: 'Arquitectura Cloud',
    detail: 'Redes, tecnología cloud y seguridad de la información',
    hours: 198
  },
  {
    file: 'certificates/certificado_diseno_y_gestion_de_base_de_datos.pdf',
    title: 'Diseño y Gestión de Bases de Datos',
    detail: 'Bases relacionales y no estructuradas',
    hours: 126
  },
  {
    file: 'certificates/certificado_diseno_agil_de_sistemas.pdf',
    title: 'Diseño Ágil de Sistemas',
    detail: 'Desarrollo ágil y diseño de sistemas',
    hours: 126
  },
  {
    file: 'certificates/certificado_desarrollo_de_app_basicas.pdf',
    title: 'Desarrollo de Aplicaciones Básicas',
    detail: 'Programación orientada a objetos',
    hours: 162
  },
  {
    file: 'certificates/certificado_soporte_computacional.pdf',
    title: 'Soporte Computacional',
    detail: 'Hardware, software y sistemas operativos',
    hours: 126
  },
  {
    file: 'certificates/certificado_innovacion_y_emprendimiento.pdf',
    title: 'Innovación y Emprendimiento',
    detail: 'Tres niveles',
    hours: 216
  }
];
