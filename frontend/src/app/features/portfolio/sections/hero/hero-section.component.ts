import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from '@angular/core';

const CONTACT_EMAIL = 'lintznicolas2@gmail.com';
const TYPE_DELAY_MS = 75;
const DELETE_DELAY_MS = 35;
const PAUSE_AFTER_PHRASE_MS = 2200;
const PAUSE_BEFORE_NEXT_MS = 400;
const START_DELAY_MS = 800;

/** Landing section: name, rotating role (typewriter), CTAs and social links. */
@Component({
  selector: 'app-hero-section',
  standalone: true,
  templateUrl: './hero-section.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeroSectionComponent implements OnInit, OnDestroy {
  readonly typewriterTitles = [
    'Desarrollador en Hospital Base de Valdivia',
    'Full Stack Engineer (PHP & Angular)',
    'Especialista en Sistemas Críticos & ERPs',
    'Ingeniero en Informática'
  ];
  currentTypewriterText = signal<string>(this.typewriterTitles[0]);
  copiedEmail = signal<boolean>(false);

  private typeIndex = 0;
  private charIndex = 0;
  private isDeleting = false;
  // Timers must be cleared on destroy, otherwise they keep running after navigating to /admin.
  private typewriterTimer?: ReturnType<typeof setTimeout>;
  private copiedTimer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.typewriterTimer = setTimeout(() => this.typeNextFrame(), START_DELAY_MS);
  }

  ngOnDestroy(): void {
    clearTimeout(this.typewriterTimer);
    clearTimeout(this.copiedTimer);
  }

  copyEmail(): void {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;

    navigator.clipboard.writeText(CONTACT_EMAIL).then(() => {
      this.copiedEmail.set(true);
      clearTimeout(this.copiedTimer);
      this.copiedTimer = setTimeout(() => this.copiedEmail.set(false), 2500);
    });
  }

  private typeNextFrame(): void {
    const fullText = this.typewriterTitles[this.typeIndex];

    this.charIndex += this.isDeleting ? -1 : 1;
    this.currentTypewriterText.set(fullText.substring(0, this.charIndex));

    let delay = this.isDeleting ? DELETE_DELAY_MS : TYPE_DELAY_MS;

    if (!this.isDeleting && this.charIndex === fullText.length) {
      delay = PAUSE_AFTER_PHRASE_MS;
      this.isDeleting = true;
    } else if (this.isDeleting && this.charIndex === 0) {
      this.isDeleting = false;
      this.typeIndex = (this.typeIndex + 1) % this.typewriterTitles.length;
      delay = PAUSE_BEFORE_NEXT_MS;
    }

    this.typewriterTimer = setTimeout(() => this.typeNextFrame(), delay);
  }
}
