import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-priority-badge',
  templateUrl: './priority-badge.component.html'
})
export class PriorityBadgeComponent {
  @Input() priority: 'Alta' | 'Média' | 'Baixa' = 'Média';

  getPriorityClass(): string {
    const priorityMap: Record<string, string> = {
      'Alta': 'priority-alta',
      'Média': 'priority-media',
      'Baixa': 'priority-baixa'
    };
    return priorityMap[this.priority] || 'priority-media';
  }
}
