import { Component, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common'; // Re-build touch
import { FormsModule } from '@angular/forms';
import { SideDrawerComponent } from '../../../../shared/components/side-drawer/side-drawer.component';

@Component({
  selector: 'app-create-permission-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, SideDrawerComponent],
  templateUrl: './create-permission-drawer.component.html',
  styleUrl: './create-permission-drawer.component.css'
})
export class CreatePermissionDrawerComponent {
  @ViewChild('hourWheel') hourWheel!: ElementRef;
  @ViewChild('minuteWheel') minuteWheel!: ElementRef;
  @Input() isOpen: boolean = false;
  @Output() close = new EventEmitter<void>();

  addedTasks: { taskType: string; description: string }[] = [];
  showAddError = false;
  isCategoryPopupOpen = false;

  openCategoryPopup() {
    this.isCategoryPopupOpen = true;
  }

  closeCategoryPopup() {
    this.isCategoryPopupOpen = false;
  }

  departments = ['Engineering', 'HR', 'Maintenance', 'Safety', 'Quality Control'];


  // ── Parameters Selection ──
  isParametersPopupOpen = false;
  parameterSearchQuery = '';
  selectedParameters: string[] = [];
  tempParameters: string[] = [];

  parametersList = [
    'Coil Insulation',
    'Wiring Tension',
    'Terminal Cleanliness',
    'Voltage Balance',
    'Phase Alignment',
    'Heat Dissipation',
    'Magnetic Flux',
    'Core Integrity',
    'Bushing Condition',
    'Oil Level'
  ];




  // ── Parameter Methods ──
  openParametersPopup() {
    this.isParametersPopupOpen = true;
    this.tempParameters = [...this.selectedParameters];
  }

  closeParametersPopup() {
    this.isParametersPopupOpen = false;
  }

  toggleParameter(param: string) {
    const idx = this.tempParameters.indexOf(param);
    if (idx > -1) {
      this.tempParameters.splice(idx, 1);
    } else {
      this.tempParameters.push(param);
    }
  }

  isParamSelected(param: string) {
    return this.tempParameters.includes(param);
  }

  confirmParameters() {
    this.selectedParameters = [...this.tempParameters];
    this.closeParametersPopup();
  }

  removeParameter(param: string) {
    this.selectedParameters = this.selectedParameters.filter(p => p !== param);
  }

  get filteredParameters() {
    return this.parametersList.filter(p => 
      p.toLowerCase().includes(this.parameterSearchQuery.toLowerCase())
    );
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
    console.log('Save Permission as Draft', this.taskData);
    this.onClose();
  }

  assignNow() {
    console.log('Create Permission Now', this.taskData);
    this.onClose();
  }
}
