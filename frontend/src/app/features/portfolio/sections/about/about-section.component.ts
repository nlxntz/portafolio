import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Work experience timeline and downloadable certificates (static content). */
@Component({
  selector: 'app-about-section',
  standalone: true,
  templateUrl: './about-section.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AboutSectionComponent {}
