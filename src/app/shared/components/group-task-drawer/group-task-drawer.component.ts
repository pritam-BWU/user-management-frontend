import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SideDrawerComponent } from '../side-drawer/side-drawer.component';

@Component({
  selector: 'app-group-task-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, SideDrawerComponent],
  templateUrl: './group-task-drawer.component.html',
  styleUrl: './group-task-drawer.component.css'
})
export class GroupTaskDrawerComponent {
  @Input() isOpen: boolean = false;
  @Output() close = new EventEmitter<void>();

  taskData = {
    name: 'abc',
    description: '',
    type: 'Pass Information',
    priority: 'mid',
    startDate: '2026-04-28',
    endDate: '2026-04-30',
    assignToGroup: 'Production Line Team A (3 members)'
  };

  groupMembers = [
    { name: 'Rajesh Kumar', role: 'Team Leader' },
    { name: 'Priya Sharma', role: 'Production Manager' },
    { name: 'Arjun Patel', role: 'Quality Inspector' }
  ];

  onClose() {
    this.close.emit();
  }

  onCreateTask() {
    console.log('Creating Task:', this.taskData);
    this.onClose();
  }
}
