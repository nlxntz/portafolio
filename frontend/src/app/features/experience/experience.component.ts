import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, ViewEncapsulation, inject, signal, viewChild
} from '@angular/core';
import { CERTIFICATES, CV, EMAIL, PROJECTS, ProjectCase } from './content';
import { MenuDemoComponent } from './menu-demo.component';
import type { World } from './scene/world';

/** Public site on GitHub Pages: a 3D journey through scroll, with all the content as plain HTML. */
@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [MenuDemoComponent],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.css',
  encapsulation: ViewEncapsulation.None, // styles body, the 3D labels and the demo
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExperienceComponent implements AfterViewInit, OnDestroy {
  readonly email = EMAIL;
  readonly cv = CV;
  readonly projects = PROJECTS;
  readonly certificates = CERTIFICATES;

  readonly nav = [
    { href: '#trayectoria', label: 'Trayectoria' },
    { href: '#formacion', label: 'Formación' },
    { href: '#proyectos', label: 'Proyectos' }
  ];
  readonly year = new Date().getFullYear();

  readonly menuOpen = signal(false);
  readonly log = signal('Pruébalo: la petición recorre el sistema y vuelve.');
  readonly busy = signal(true);
  readonly failed = signal(false);
  readonly copyLabel = signal('Copiar correo');
  readonly enlarged = signal<ProjectCase | null>(null);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly tags = viewChild.required<ElementRef<HTMLElement>>('tags');
  private readonly viewer = viewChild.required<ElementRef<HTMLDialogElement>>('viewer');
  private readonly zone = inject(NgZone);
  private world?: World;
  private destroyed = false;

  ngAfterViewInit(): void {
    // The animation loop must not trigger change detection on every frame.
    this.zone.runOutsideAngular(() => void this.startWorld());
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.world?.destroy();
  }

  sendRequest(): void {
    this.busy.set(true);
    this.world?.sendRequest();
  }

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(EMAIL);
      this.copyLabel.set('Correo copiado');
    } catch {
      this.copyLabel.set('Selecciónalo arriba');
    }
    setTimeout(() => this.copyLabel.set('Copiar correo'), 2200);
  }

  enlarge(project: ProjectCase): void {
    this.enlarged.set(project);
    this.viewer().nativeElement.showModal();
  }

  /** Goes straight to a section instead of scrolling through the whole 3D journey. */
  jump(event: Event, href: string): void {
    if (!href.startsWith('#')) return;
    event.preventDefault();
    this.menuOpen.set(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'instant' });
    history.replaceState(history.state, '', href);
  }

  /** three.js loads on its own, after the text is already on screen. */
  private async startWorld(): Promise<void> {
    try {
      const { World } = await import('./scene/world');
      if (this.destroyed) return;
      this.world = new World({
        canvas: this.canvas().nativeElement,
        labels: this.tags().nativeElement,
        onLog: text => this.log.set(text),
        onLost: () => this.showFallback(),
        onRequestEnd: () => {
          this.busy.set(false);
          this.log.set('Listo. Es una simulación de cómo funcionan mis proyectos por dentro.');
        }
      });
      this.world.start();
      this.busy.set(false);
    } catch (error) {
      console.error(error);
      this.showFallback();
    }
  }

  private showFallback(): void {
    this.world?.destroy();
    this.world = undefined;
    document.body.style.removeProperty('--ink');
    document.body.style.removeProperty('--sky');
    this.failed.set(true);
    this.busy.set(true);
    this.log.set('Tu navegador no puede mostrar el 3D, pero todo el contenido está aquí.');
  }
}
