import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-assignee-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assignee-modal.component.html',
  styleUrl: './assignee-modal.component.css'
})
export class AssigneeModalComponent {
  @Input() isOpen = false;
  @Input() assignees: any[] = [];
  @Input() title = 'Assignees';
  @Input() taskName = '';
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }
}
