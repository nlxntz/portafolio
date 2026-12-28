import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnDestroy,
  signal
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { HeroSectionComponent } from './sections/hero/hero-section.component';
import { AboutSectionComponent } from './sections/about/about-section.component';
import { SkillsSectionComponent } from './sections/skills/skills-section.component';
import { ProjectsSectionComponent } from './sections/projects/projects-section.component';
import { ContactSectionComponent } from './sections/contact/contact-section.component';

const SECTION_IDS = ['home', 'about', 'skills', 'projects', 'contact'] as const;
const SCROLL_TOP_THRESHOLD_PX = 400;

/** Public landing page: navbar with scrollspy, the content sections and the footer. */
@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [
    RouterLink,
    HeroSectionComponent,
    AboutSectionComponent,
    SkillsSectionComponent,
    ProjectsSectionComponent,
    ContactSectionComponent
  ],
  templateUrl: './portfolio.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PortfolioComponent implements AfterViewInit, OnDestroy {
  readonly staticSite = environment.staticSite;
  activeSection = signal<string>('home');
  showScrollTop = signal<boolean>(false);

  private sectionObserver?: IntersectionObserver;

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    // A section is "active" while it crosses a thin band around the upper third of
    // the viewport: no layout reads on every scroll event.
    this.sectionObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            this.activeSection.set(entry.target.id);
          }
        }
      },
      { rootMargin: '-30% 0px -65% 0px' }
    );

    for (const id of SECTION_IDS) {
      const element = document.getElementById(id);
      if (element) this.sectionObserver.observe(element);
    }
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.showScrollTop.set(window.scrollY > SCROLL_TOP_THRESHOLD_PX);
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
