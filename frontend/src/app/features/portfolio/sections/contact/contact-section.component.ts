import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactMessage, ContactService } from '../../../../core/services/contact.service';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emptyContactForm(): ContactMessage {
  return { name: '', email: '', subject: '', message: '', website: '' }; // website = honeypot
}

/** Contact form posting to the API (stored in the CMS, optionally emailed). */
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

    this.isSubmitting.set(true);
    this.submitSuccess.set(null);
    this.submitError.set(null);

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
}
