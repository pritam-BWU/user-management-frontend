import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SideDrawerComponent } from '../side-drawer/side-drawer.component';

interface Member {
  id: number;
  name: string;
  designation: string;
  image: string;
}

@Component({
  selector: 'app-create-task-group-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, SideDrawerComponent],
  templateUrl: './create-task-group-drawer.component.html',
  styleUrl: './create-task-group-drawer.component.css'
})
export class CreateTaskGroupDrawerComponent {
  @Input() isOpen: boolean = false;
  @Output() close = new EventEmitter<void>();

  taskData = {
    name: '',
    category: '',
    department: '',
    searchName: ''
  };

  selectedMembers: Member[] = [
    {
      id: 1,
      name: 'Rajesh Kumar',
      designation: 'Team Leader',
      image: 'assets/images/user1.png' // Placeholder image
    }
  ];

  onClose() {
    this.close.emit();
  }

  removeMember(memberId: number) {
    this.selectedMembers = this.selectedMembers.filter(m => m.id !== memberId);
  }

  createGroup() {
    console.log('Creating Task Group:', {
      ...this.taskData,
      members: this.selectedMembers
    });
    this.onClose();
  }
}
