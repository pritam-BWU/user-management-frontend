import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sub-task-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sub-task-modal.component.html',
  styleUrl: './sub-task-modal.component.css'
})
export class SubTaskModalComponent {
  @Input() isOpen = false;
  @Input() taskName = '';
  @Output() close = new EventEmitter<void>();

  subTasks = [
    {
      id: 'ST-001',
      name: 'Site Preparation',
      desc: 'Verify the site conditions and clear the area.',
      startDate: '25/02/2026',
      endDate: '26/02/2026',
      createdBy: 'Admin User',
      priority: 'High',
      priorityClass: 'pill outline-red',
      assignedTo: 'Arjun Sharma',
      status: 'In Progress',
      statusClass: 'pill outline-blue'
    },
    {
      id: 'ST-002',
      name: 'Inventory Check',
      desc: 'Perform a full audit of all safety inventory.',
      startDate: '26/02/2026',
      endDate: '27/02/2026',
      createdBy: 'Rajesh Kumar',
      priority: 'Mid',
      priorityClass: 'pill outline-yellow',
      assignedTo: 'Maintenance Team',
      status: 'Pending',
      statusClass: 'pill outline-gray'
    }
  ];

  onClose() {
    this.close.emit();
  }
}
