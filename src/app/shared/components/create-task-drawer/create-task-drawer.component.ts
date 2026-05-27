import { Component, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SideDrawerComponent } from '../side-drawer/side-drawer.component';

@Component({
  selector: 'app-create-task-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, SideDrawerComponent],
  templateUrl: './create-task-drawer.component.html',
  styleUrl: './create-task-drawer.component.css'
})
export class CreateTaskDrawerComponent {
  @ViewChild('hourWheel') hourWheel!: ElementRef;
  @ViewChild('minuteWheel') minuteWheel!: ElementRef;
  @Input() isOpen: boolean = false;
  @Output() close = new EventEmitter<void>();

  addedTasks: { taskType: string; description: string }[] = [];
  showAddError = false;

  // ── Assign & Reviewer Popup ──
  isAssignPopupOpen = false;
  popupMode: 'assignee' | 'reviewer' = 'assignee';
  selectedDepartment = '';
  assignSearchQuery = '';
  selectedAssignees: any[] = [];
  selectedReviewers: any[] = [];

  departments = ['Engineering', 'HR', 'Maintenance', 'Safety', 'Quality Control'];

  employees = [
    { name: 'Arjun Sharma',  designation: 'Senior Engineer',    department: 'Engineering',     initials: 'AS', color: '#4f46e5', level: 'reviewer' },
    { name: 'Kavya Reddy',   designation: 'HR Manager',          department: 'HR',              initials: 'KR', color: '#0891b2', level: 'reviewer' },
    { name: 'Rajesh Kumar',  designation: 'Maintenance Lead',    department: 'Maintenance',     initials: 'RK', color: '#059669', level: 'reviewer' },
    { name: 'Priya Sharma',  designation: 'Safety Officer',      department: 'Safety',          initials: 'PS', color: '#d97706', level: 'reviewer' },
    { name: 'Sanjay Gupta',  designation: 'Lead Architect',      department: 'Engineering',     initials: 'SG', color: '#6366f1', level: 'reviewer' },
    { name: 'Meera Iyer',    designation: 'HR Director',         department: 'HR',              initials: 'MI', color: '#ec4899', level: 'reviewer' },
    { name: 'Amit Singh',    designation: 'QC Inspector',        department: 'Quality Control', initials: 'AS', color: '#dc2626', level: 'assignee' },
    { name: 'Neha Patel',    designation: 'HR Executive',        department: 'HR',              initials: 'NP', color: '#7c3aed', level: 'assignee' },
    { name: 'Vikram Nair',   designation: 'Mech. Engineer',      department: 'Engineering',     initials: 'VN', color: '#0f766e', level: 'assignee' },
    { name: 'Sunita Joshi',  designation: 'Safety Analyst',      department: 'Safety',          initials: 'SJ', color: '#b45309', level: 'assignee' },
    { name: 'Rohan Mehra',   designation: 'Junior Dev',          department: 'Engineering',     initials: 'RM', color: '#10b981', level: 'assignee' },
    { name: 'Anjali Shah',   designation: 'QC Assistant',        department: 'Quality Control', initials: 'AS', color: '#f59e0b', level: 'assignee' },
    { name: 'Rahul Bose',    designation: 'Safety Tech',         department: 'Safety',          initials: 'RB', color: '#ef4444', level: 'assignee' },
    { name: 'Kiran Rao',     designation: 'HR Assistant',        department: 'HR',              initials: 'KR', color: '#8b5cf6', level: 'assignee' },
  ];

  get filteredEmployees() {
    return this.employees.filter(e => {
      const matchesDept = !this.selectedDepartment || e.department === this.selectedDepartment;
      const matchesSearch = !this.assignSearchQuery || e.name.toLowerCase().includes(this.assignSearchQuery.toLowerCase());
      const matchesLevel = this.popupMode === 'reviewer' ? e.level === 'reviewer' : e.level === 'assignee';
      
      return matchesDept && matchesSearch && matchesLevel;
    });
  }

  avatarLimit = 4;
  get frequentEmployees() {
    return this.employees
      .filter(e => this.popupMode === 'reviewer' ? e.level === 'reviewer' : e.level === 'assignee')
      .slice(0, this.avatarLimit);
  }

  get allAvatarEmployees() {
    return this.employees
      .filter(e => this.popupMode === 'reviewer' ? e.level === 'reviewer' : e.level === 'assignee');
  }

  get remainingCount() {
    const totalLevel = this.allAvatarEmployees.length;
    return Math.max(0, totalLevel - this.avatarLimit);
  }

  toggleAvatarExpansion() {
    if (this.avatarLimit === 4) {
      this.avatarLimit = this.allAvatarEmployees.length;
    } else {
      this.avatarLimit = 4;
    }
  }

  tempSelected: any[] = [];

  openAssignPopup(mode: 'assignee' | 'reviewer') {
    this.popupMode = mode;
    this.isAssignPopupOpen = true;
    this.avatarLimit = 4;
    // Copy current selection to temp array
    const current = mode === 'assignee' ? this.selectedAssignees : this.selectedReviewers;
    this.tempSelected = [...current];
  }

  closeAssignPopup() { 
    this.isAssignPopupOpen = false;
    this.tempSelected = [];
  }

  confirmSelection() {
    if (this.popupMode === 'assignee') {
      this.selectedAssignees = [...this.tempSelected];
    } else {
      this.selectedReviewers = [...this.tempSelected];
    }
    this.closeAssignPopup();
  }

  isSelected(emp: any) {
    return this.tempSelected.some(a => a.name === emp.name);
  }

  toggleAssignee(emp: any) {
    if (this.isSelected(emp)) {
      this.tempSelected = this.tempSelected.filter(a => a.name !== emp.name);
    } else {
      this.tempSelected.push(emp);
    }
  }

  removeAssignee(emp: any) {
    this.selectedAssignees = this.selectedAssignees.filter(a => a.name !== emp.name);
  }
  removeReviewer(emp: any) {
    this.selectedReviewers = this.selectedReviewers.filter(a => a.name !== emp.name);
  }

  get currentDateTime() {
    const now = new Date();
    const day = now.getDate();
    const month = now.toLocaleString('en-US', { month: 'short' });
    const year = now.getFullYear().toString().slice(-2);
    const time = now.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    const j = day % 10, k = day % 100;
    let suffix = 'th';
    if (j === 1 && k !== 11) suffix = 'st';
    if (j === 2 && k !== 12) suffix = 'nd';
    if (j === 3 && k !== 13) suffix = 'rd';

    return {
      day: day,
      suffix: suffix,
      month: month,
      year: year,
      time: time
    };
  }

  // Due Date Parts
  dueDay: string = '18';
  dueMonth: string = '03';
  dueYear: string = '26';
  dueHour: string = '02';
  dueMinute: string = '30';
  dueSuffix: string = 'AM.';

  showCustomTimePicker: boolean = false;
  hoursList = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  minutesList = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  toggleCustomTimePicker() {
    this.showCustomTimePicker = !this.showCustomTimePicker;
    if (this.showCustomTimePicker) {
      setTimeout(() => this.scrollToCurrentTime(), 0);
    }
  }

  scrollToCurrentTime() {
    if (this.hourWheel) {
      const hourIndex = parseInt(this.dueHour) - 1;
      this.hourWheel.nativeElement.scrollTop = hourIndex * 44;
    }
    if (this.minuteWheel) {
      const minuteIndex = parseInt(this.dueMinute);
      this.minuteWheel.nativeElement.scrollTop = minuteIndex * 44;
    }
  }

  selectHour(h: string) { 
    this.dueHour = h; 
    this.updateDueDate(); 
  }
  
  selectMinute(m: string) { 
    this.dueMinute = m; 
    this.updateDueDate(); 
  }
  
  selectSuffix(s: string) { 
    this.dueSuffix = s + '.'; 
    this.updateDueDate(); 
  }

  updateDueDate() {
    // Sync parts back to taskData
    this.taskData.endDateOnly = `20${this.dueYear}-${this.dueMonth}-${this.dueDay}`;
    const h24 = this.dueSuffix.startsWith('P') 
      ? (parseInt(this.dueHour) % 12 + 12).toString().padStart(2, '0')
      : (parseInt(this.dueHour) % 12).toString().padStart(2, '0');
    this.taskData.endTimeOnly = `${h24}:${this.dueMinute}`;
  }

  onDatePickerChange(event: any) {
    const dateVal = event.target.value; // YYYY-MM-DD
    if (dateVal) {
      const [y, m, d] = dateVal.split('-');
      this.dueYear = y.slice(-2);
      this.dueMonth = m;
      this.dueDay = d;
      this.updateDueDate();
    }
  }

  onTimePickerChange(event: any) {
    const timeVal = event.target.value; // HH:mm
    if (timeVal) {
      const [h24, m] = timeVal.split(':');
      let hour = parseInt(h24);
      this.dueSuffix = hour >= 12 ? 'PM.' : 'AM.';
      hour = hour % 12 || 12;
      this.dueHour = hour.toString().padStart(2, '0');
      this.dueMinute = m;
      this.updateDueDate();
    }
  }

  taskData: any = {
    name: '',
    description: '',
    category: '',
    assignDateOnly: new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    assignTimeOnly: new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(11, 16),
    endDateOnly: '',
    endTimeOnly: '',
    department: '',
    assignType: 'individual',
    employee: '',
    priority: 'mid',
    taskType: '',
    selectedFile: null as File | null
  };

  addMoreTask() {
    if (!this.taskData.taskType || !this.taskData.description.trim()) {
      this.showAddError = true;
      setTimeout(() => this.showAddError = false, 3000);
      return;
    }
    this.showAddError = false;
    this.addedTasks.push({
      taskType: this.taskData.taskType,
      description: this.taskData.description.trim()
    });
    this.taskData.taskType = '';
    this.taskData.description = '';
  }

  removeTask(index: number) {
    this.addedTasks.splice(index, 1);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.taskData.selectedFile = file;
    }
  }

  removeFile() {
    this.taskData.selectedFile = null;
  }

  getFileSize(size: number): string {
    if (size === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(size) / Math.log(k));
    return parseFloat((size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  onClose() {
    this.close.emit();
  }

  saveAsDraft() {
    console.log('Save as Draft', this.taskData);
    this.onClose();
  }

  assignNow() {
    console.log('Assign Now', this.taskData);
    this.onClose();
  }
}
