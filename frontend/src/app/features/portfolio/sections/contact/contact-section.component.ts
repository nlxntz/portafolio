import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../../environments/environment';
import { ContactMessage, ContactService } from '../../../../core/services/contact.service';

const CONTACT_EMAIL = 'lintznicolas2@gmail.com';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emptyContactForm(): ContactMessage {
  return { name: '', email: '', subject: '', message: '', website: '' }; // website = honeypot
}

/**
 * Contact form posting to the API (stored in the CMS, optionally emailed).
 * On the static site it opens the visitor's mail app with the message ready.
 */
@Component({
  selector: 'app-contact-section',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-section.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContactSectionComponent {
  contactForm: ContactMessage = emptyContactForm();
  isSubmitting = signal<boolean>(false);
  submitSuccess = signal<string | null>(null);
  submitError = signal<string | null>(null);

  constructor(private contactService: ContactService) {}

  /** null while empty, so the field is not flagged before the visitor types. */
  isEmailValid(email: string): boolean | null {
    if (!email || !email.trim()) return null;
    return EMAIL_PATTERN.test(email.trim());
  }

  submitContact(): void {
    if (!this.contactForm.name || !this.contactForm.email || !this.contactForm.message) {
      this.submitError.set('Por favor completa todos los campos obligatorios.');
      return;
    }

    this.submitSuccess.set(null);
    this.submitError.set(null);

    if (environment.staticSite) {
      window.location.href = this.buildMailtoUrl();
      this.submitSuccess.set(`Se abrirá tu correo con el mensaje listo para enviar. Si no se abre, escríbeme a ${CONTACT_EMAIL}.`);
      return;
    }

    this.isSubmitting.set(true);

    this.contactService.sendMessage(this.contactForm).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        this.submitSuccess.set(res.message || '¡Gracias! Tu mensaje fue recibido correctamente.');
        this.contactForm = emptyContactForm();
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.submitError.set(err.error?.message || 'Hubo un error al enviar tu mensaje. Inténtalo de nuevo.');
      }
    });
  }

  private buildMailtoUrl(): string {
    const { name, email, subject, message } = this.contactForm;
    const title = encodeURIComponent(subject?.trim() || `Contacto de ${name}`);
    const body = encodeURIComponent(`${message}\r\n\r\n${name}\r\n${email}`);
    return `mailto:${CONTACT_EMAIL}?subject=${title}&body=${body}`;
  }
}
