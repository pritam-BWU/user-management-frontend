import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-add-reminder-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent, FormsModule],
  templateUrl: './add-reminder-modal.component.html',
  styleUrl: './add-reminder-modal.component.css'
})
export class AddReminderModalComponent {
  @Input() isOpen = false;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() reminderAdded = new EventEmitter<any>(); // Replace 'any' with a proper interface if needed later

  selectedType: 'yesNo' | 'activity' = 'yesNo';

  activities: any[] = [];

  addActivityRow() {
    this.activities.push({ detail: '', person: '' });
  }

  removeActivityRow(index: number) {
    if (this.activities.length > 1) {
      this.activities.splice(index, 1);
    }
  }

  closeModal() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
  }

  submitReminder() {
    // Collect form data here when implementing logic
    this.reminderAdded.emit();
    this.closeModal();
  }
}
