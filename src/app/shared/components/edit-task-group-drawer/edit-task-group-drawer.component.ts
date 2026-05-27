import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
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
  selector: 'app-edit-task-group-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, SideDrawerComponent],
  templateUrl: './edit-task-group-drawer.component.html',
  styleUrl: './edit-task-group-drawer.component.css'
})
export class EditTaskGroupDrawerComponent implements OnChanges {
  @Input() isOpen: boolean = false;
  @Input() group: any = null;
  @Output() close = new EventEmitter<void>();
  @Output() update = new EventEmitter<any>();

  taskData = {
    name: '',
    category: '',
    department: '',
    searchName: ''
  };

  selectedMembers: Member[] = [];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['group'] && this.group) {
      this.taskData.name = this.group.name;
      this.taskData.category = this.group.badge.toLowerCase();
      // Map members from the group model to the internal Member interface
      this.selectedMembers = this.group.members.map((m: any, index: number) => ({
        id: index + 1,
        name: m.name,
        designation: m.role,
        image: `assets/images/user${(index % 3) + 1}.png` // Placeholder mapping
      }));
    }
  }

  onClose() {
    this.close.emit();
  }

  removeMember(memberId: number) {
    this.selectedMembers = this.selectedMembers.filter(m => m.id !== memberId);
  }

  updateGroup() {
    console.log('Updating Task Group:', {
      ...this.taskData,
      members: this.selectedMembers
    });
    this.update.emit({
      ...this.group,
      name: this.taskData.name,
      badge: this.taskData.category.charAt(0).toUpperCase() + this.taskData.category.slice(1),
      members: this.selectedMembers.map(m => ({
        name: m.name,
        role: m.designation,
        initials: m.name.split(' ').map((n: string) => n[0]).join(''),
        bg: 'bg-blue' // Default or preserved
      }))
    });
    this.onClose();
  }
}
