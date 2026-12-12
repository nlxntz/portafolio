import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Technical stack and engineering principles (static content). */
@Component({
  selector: 'app-skills-section',
  standalone: true,
  templateUrl: './skills-section.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SkillsSectionComponent {}
