import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common'; // Re-build touch

import { CreateUserDrawerComponent } from './create-user-drawer/create-user-drawer.component';
import { SubTaskModalComponent } from '../../../shared/components/sub-task-modal/sub-task-modal.component';
import { AssigneeModalComponent } from '../../../shared/components/assignee-modal/assignee-modal.component';
import { FormsModule } from '@angular/forms';
import {
  ConnectedModule,
  PortalApiService,
  RemoteImportConfig,
  RemoteImportField,
  RemoteImportResult,
  RemoteUser,
} from '../../../services/portal-api.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, CreateUserDrawerComponent, SubTaskModalComponent, AssigneeModalComponent],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css',
})
export class UserManagementComponent implements OnInit, OnDestroy {
  public activeTab: string = 'today';
  public showColumnManager: boolean = false;

  // Sorting state
  sortColumnIndex: number = -1;
  sortDirection: 'asc' | 'desc' = 'asc';

  // Column visibility
  columnVisibility: { [key: string]: boolean } = {};

  // Drag & Drop
  draggedIndex: number = -1;

  isTaskViewActive: boolean = false;
  private routerSubscription?: Subscription;
  isCreateDrawerOpen: boolean = false;
  isSubTaskModalOpen: boolean = false;
  selectedTask: any = null;
  currentTaskName: string = '';
  isFilterMenuOpen: boolean = false;
  isAssigneeModalOpen: boolean = false;
  currentPeople: any[] = [];
  modalTitle: string = 'Assignees';
  activeActionMenuId: string | null = null;
  searchQuery: string = '';
  selectedType: string = 'Type';
  modules: ConnectedModule[] = [];
  selectedModuleId: number | null = null;
  filterFromDate = '';
  filterToDate = '';
  isExportMenuOpen = false;
  importConfigs: RemoteImportConfig[] = [];
  selectedImportKey = '';
  importMode: 'manual' | 'file' = 'manual';
  manualImportData: Record<string, unknown> = {};
  selectedImportFile: File | null = null;
  importResult: RemoteImportResult | null = null;
  importMessage = '';
  importErrorMessage = '';
  isImporting = false;
  isLoadingImportConfig = false;

  // Parameter Popup state
  isParametersPopupOpen: boolean = false;
  parameterSearchQuery: string = '';
  selectedTaskParameters: string[] = [];
  allParameters: string[] = [
    'Check leakage', 'Check oil level', 'Check temperature',
    'Check pressure', 'Check vibration', 'Check noise',
    'Check bolts', 'Check alignment', 'Check lubrication', 'Check filters'
  ];

  openParametersPopup(task: any) {
    // In a real app, you'd load parameters specific to the task
    // Here we'll just show some defaults
    this.selectedTaskParameters = this.allParameters.slice(0, task.parameters);
    this.isParametersPopupOpen = true;
  }

  closeParametersPopup() {
    this.isParametersPopupOpen = false;
  }

  get filteredParameters() {
    if (!this.parameterSearchQuery.trim()) return this.allParameters;
    return this.allParameters.filter(p =>
      p.toLowerCase().includes(this.parameterSearchQuery.toLowerCase())
    );
  }

  isParamSelected(param: string): boolean {
    return this.selectedTaskParameters.includes(param);
  }

  // ── Upload Popup ──
  isUploadPopupOpen = false;

  openUploadPopup() {
    if (!this.selectedModuleId) {
      this.importErrorMessage = 'Select a module before importing.';
      this.isUploadPopupOpen = true;
      return;
    }
    this.isUploadPopupOpen = true;
    this.importMode = 'manual';
    this.importResult = null;
    this.importMessage = '';
    this.importErrorMessage = '';
    this.loadImportConfigs();
  }

  closeUploadPopup() {
    this.isUploadPopupOpen = false;
    this.selectedImportFile = null;
    this.importResult = null;
    this.importMessage = '';
    this.importErrorMessage = '';
  }

  constructor(
    private router: Router,
    private portalApi: PortalApiService,
  ) {
    for (let i = 0; i <= 15; i++) {
      this.columnVisibility[`rca_${i}`] = true;
    }
  }

  ngOnInit() {
    this.portalApi.modules().subscribe({
      next: (modules) => {
        this.modules = modules.filter((module) => module.status === 'ACTIVE');
        if (this.modules.length) {
          this.selectedModuleId = this.modules[0].id;
          this.onModuleChange();
        }
      },
    });
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      if (event.url === '/configuration/role-permission-management/user-management' || event.urlAfterRedirects === '/configuration/role-permission-management/user-management') {
        this.isTaskViewActive = false;
        this.selectedTask = null;
      }
    });
  }

  ngOnDestroy() {
    this.routerSubscription?.unsubscribe();
  }

  toggleColumn(table: string, index: number) {
    const key = `${table}_${index}`;
    this.columnVisibility[key] = !this.columnVisibility[key];
  }

  isColumnHidden(table: string, index: number): boolean {
    return !this.columnVisibility[`${table}_${index}`];
  }

  getRcaColumnLabels() {
    return [
      'Name', 'Employee Code', 'Email', 'Role', 'Plant', 'Status', 'Last Login'
    ];
  }



  onDragStart(event: DragEvent) {
    const th = event.currentTarget as HTMLTableCellElement;
    this.draggedIndex = th.cellIndex;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
    document.body.classList.add('column-dragging');
  }

  onDragEnd() {
    document.body.classList.remove('column-dragging');
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onDrop(event: DragEvent, tableId: string) {
    event.preventDefault();
    document.body.classList.remove('column-dragging');
    const th = event.currentTarget as HTMLTableCellElement;
    const targetIndex = th.cellIndex;

    if (this.draggedIndex === targetIndex || this.draggedIndex === -1) return;

    const table = document.getElementById(tableId) as HTMLTableElement;
    if (!table) return;

    const rows = Array.from(table.rows);
    rows.forEach(row => {
      const cells = Array.from(row.cells);
      const draggedCell = cells[this.draggedIndex];
      const targetCell = cells[targetIndex];
      if (!draggedCell || !targetCell) return;
      if (this.draggedIndex < targetIndex) {
        targetCell.after(draggedCell);
      } else {
        targetCell.before(draggedCell);
      }
    });

    this.draggedIndex = -1;
  }

  sortStaticTable(event: MouseEvent, tableId: string) {
    const th = event.currentTarget as HTMLElement;
    const table = document.getElementById(tableId) as HTMLTableElement;
    if (!table) return;

    const tbody = table.querySelector('tbody');
    if (!tbody) return;

    const rows = Array.from(tbody.querySelectorAll('tr'));
    const colIndex = (th as HTMLTableCellElement).cellIndex;

    if (this.sortColumnIndex === colIndex) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumnIndex = colIndex;
      this.sortDirection = 'asc';
    }

    rows.sort((a, b) => {
      const valA = a.cells[colIndex]?.textContent?.trim() || '';
      const valB = b.cells[colIndex]?.textContent?.trim() || '';
      const cleanA = valA.replace(/[^0-9.-]/g, '');
      const cleanB = valB.replace(/[^0-9.-]/g, '');
      const numA = cleanA !== '' ? parseFloat(cleanA) : NaN;
      const numB = cleanB !== '' ? parseFloat(cleanB) : NaN;
      if (!isNaN(numA) && !isNaN(numB)) {
        return this.sortDirection === 'asc' ? numA - numB : numB - numA;
      }
      return this.sortDirection === 'asc'
        ? valA.localeCompare(valB, undefined, { numeric: true })
        : valB.localeCompare(valA, undefined, { numeric: true });
    });

    rows.forEach(row => tbody.appendChild(row));
  }

  openSubTaskModal(taskName: string) {
    this.currentTaskName = taskName;
    this.isSubTaskModalOpen = true;
  }

  toggleActionMenu(event: Event, taskId: string) {
    event.stopPropagation();
    this.activeActionMenuId = this.activeActionMenuId === taskId ? null : taskId;
  }

  @HostListener('document:click')
  closeMenus() {
    this.activeActionMenuId = null;
    this.isFilterMenuOpen = false;
    this.isExportMenuOpen = false;
    this.showColumnManager = false;
  }

  openAssigneeModal(task: any) {
    this.currentTaskName = task.name;
    this.currentPeople = task.assignees || [];
    this.modalTitle = 'Assignees';
    this.isAssigneeModalOpen = true;
  }

  openOverviewModal(task: any) {
    this.currentTaskName = task.name;
    this.currentPeople = task.overviewers || [];
    this.modalTitle = 'Overviewers';
    this.isAssigneeModalOpen = true;
  }

  tasks: Array<RemoteUser & { plant: string; status: string; lastLogin: string }> = [];

  onModuleChange(): void {
    this.importConfigs = [];
    this.selectedImportKey = '';
    this.manualImportData = {};
    this.selectedImportFile = null;
    this.loadUsers();
  }

  loadUsers(): void {
    if (!this.selectedModuleId) return;
    this.portalApi.users(this.selectedModuleId).subscribe({
      next: (users) => this.tasks = users.map((user) => ({
        ...user,
        plant: '-',
        status: user.isActive ? 'Active' : 'Inactive',
        lastLogin: this.formatDate(user.lastLoginAt) || '-',
      })),
      error: (error) => console.error('[Users] Failed to load module users', error),
    });
  }

  loadImportConfigs(): void {
    if (!this.selectedModuleId) return;
    this.isLoadingImportConfig = true;
    this.portalApi.importConfigs(this.selectedModuleId).subscribe({
      next: (configs) => {
        this.importConfigs = configs;
        const preferred = configs.find((config) => config.key === this.selectedImportKey) ?? configs[0];
        this.selectedImportKey = preferred?.key ?? '';
        this.resetManualImportData();
        this.isLoadingImportConfig = false;
      },
      error: (error) => {
        console.error('[Users] Failed to load import configuration', error);
        this.importErrorMessage = error?.error?.message ?? 'Import configuration is not available for this module.';
        this.isLoadingImportConfig = false;
      },
    });
  }

  get selectedImportConfig(): RemoteImportConfig | null {
    return this.importConfigs.find((config) => config.key === this.selectedImportKey) ?? null;
  }

  onImportConfigChange(): void {
    this.selectedImportFile = null;
    this.importResult = null;
    this.importMessage = '';
    this.importErrorMessage = '';
    this.resetManualImportData();
  }

  resetManualImportData(): void {
    const data: Record<string, unknown> = {};
    for (const field of this.selectedImportConfig?.fields ?? []) {
      data[field.key] = field.defaultValue ?? (field.type === 'checkbox' ? false : null);
    }
    this.manualImportData = data;
  }

  importInputType(field: RemoteImportField): string {
    if (field.type === 'password' || field.type === 'email') return field.type;
    return 'text';
  }

  onImportFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedImportFile = input.files?.[0] ?? null;
  }

  downloadImportTemplate(): void {
    const config = this.selectedImportConfig;
    if (!config) return;
    this.downloadCsv(config.templateFileName || `${config.key}-template.csv`, [config.templateHeaders]);
  }

  submitManualImport(): void {
    const config = this.selectedImportConfig;
    if (!this.selectedModuleId || !config) return;
    this.importResult = null;
    this.importMessage = '';
    this.importErrorMessage = '';
    const missing = config.fields.find((field) => {
      if (!field.required) return false;
      const value = this.manualImportData[field.key];
      return value === null || value === undefined || String(value).trim() === '';
    });
    if (missing) {
      this.importErrorMessage = `${missing.label} is required.`;
      return;
    }
    this.isImporting = true;
    this.portalApi.submitImportManual(this.selectedModuleId, config.key, this.cleanImportPayload()).subscribe({
      next: () => {
        this.importMessage = `${config.title} saved successfully.`;
        this.isImporting = false;
        this.resetManualImportData();
        this.loadUsers();
      },
      error: (error) => {
        this.importErrorMessage = error?.error?.message ?? 'Unable to save the manual import form.';
        this.isImporting = false;
      },
    });
  }

  submitFileImport(): void {
    const config = this.selectedImportConfig;
    if (!this.selectedModuleId || !config || !this.selectedImportFile) return;
    this.importResult = null;
    this.importMessage = '';
    this.importErrorMessage = '';
    this.isImporting = true;
    this.portalApi.submitImportFile(this.selectedModuleId, config.key, this.selectedImportFile).subscribe({
      next: (result) => {
        this.importResult = result;
        this.importMessage = `${config.title} import completed.`;
        this.isImporting = false;
        this.loadUsers();
      },
      error: (error) => {
        this.importErrorMessage = error?.error?.message ?? 'Unable to import the selected file.';
        this.isImporting = false;
      },
    });
  }

  private cleanImportPayload(): Record<string, unknown> {
    const payload: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(this.manualImportData)) {
      if (value === null || value === undefined || value === '') continue;
      payload[key] = value;
    }
    return payload;
  }

  toggleExportMenu(event: Event): void {
    event.stopPropagation();
    this.isExportMenuOpen = !this.isExportMenuOpen;
    this.isFilterMenuOpen = false;
  }

  clearDateFilter(event?: Event): void {
    event?.stopPropagation();
    this.filterFromDate = '';
    this.filterToDate = '';
  }

  downloadUserList(event?: Event): void {
    event?.stopPropagation();
    const rows = this.exportRows();
    const csvRows = [
      ['Name', 'Employee Code', 'Email', 'Role', 'Department Role', 'Status', 'Last Login', 'Created At'],
      ...rows.map((user) => [
        user.name,
        user.employeeCode,
        user.email || '',
        user.role,
        user.departmentRoleName || '',
        user.status,
        user.lastLogin,
        this.formatDate(user.createdAt),
      ]),
    ];
    this.downloadCsv('user-list.csv', csvRows);
    this.isExportMenuOpen = false;
  }

  private exportRows(): Array<RemoteUser & { plant: string; status: string; lastLogin: string }> {
    if (!this.filterFromDate && !this.filterToDate) return this.tasks;
    return this.tasks.filter((task) => this.isWithinDateRange(task.createdAt));
  }

  toggleRole(user: RemoteUser): void {
    if (!this.selectedModuleId) return;
    const role = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    this.portalApi.updateUser(this.selectedModuleId, user.id, { role }).subscribe({
      next: () => this.loadUsers(),
      error: (error) => console.error('[Users] Failed to change role', error),
    });
  }

  toggleStatus(user: RemoteUser): void {
    if (!this.selectedModuleId) return;
    this.portalApi.updateUser(this.selectedModuleId, user.id, { isActive: !user.isActive }).subscribe({
      next: () => this.loadUsers(),
      error: (error) => console.error('[Users] Failed to change status', error),
    });
  }

  get filteredTasks() {
    let filtered = this.tasks;
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.name.toLowerCase().includes(query) ||
        t.employeeCode.toLowerCase().includes(query) ||
        (t.email || '').toLowerCase().includes(query) ||
        t.role.toLowerCase().includes(query)
      );
    }
    filtered = filtered.filter((task) => this.isWithinDateRange(task.createdAt));
    return filtered;
  }

  private isWithinDateRange(value?: string | null): boolean {
    if (!this.filterFromDate && !this.filterToDate) return true;
    const rowTime = this.toTime(value);
    if (rowTime === null) return false;
    const fromTime = this.filterFromDate ? new Date(`${this.filterFromDate}T00:00:00`).getTime() : null;
    const toTime = this.filterToDate ? new Date(`${this.filterToDate}T23:59:59.999`).getTime() : null;
    return (fromTime === null || rowTime >= fromTime) && (toTime === null || rowTime <= toTime);
  }

  private toTime(value?: string | null): number | null {
    if (!value) return null;
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? null : time;
  }

  private formatDate(value?: string | null): string {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
  }

  private downloadCsv(filename: string, rows: string[][]): void {
    const csvContent = rows
      .map((row) => row.map((value) => this.escapeCsv(value)).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  private escapeCsv(value: string): string {
    const safeValue = String(value ?? '');
    return /[",\n]/.test(safeValue) ? `"${safeValue.replace(/"/g, '""')}"` : safeValue;
  }

  get pendingTasksCount() { return this.tasks.length; }
  get overviewTasksCount() { return this.tasks.filter(t => !t.isActive).length; }
  get overdueTasksCount() { return 0; }
  get closedTasksCount() { return this.tasks.filter(t => t.isActive).length; }

  deleteTask(_taskId: string) {}

  viewTask(task: any) {
    this.selectedTask = task;
    this.isTaskViewActive = true;
  }

  closeTaskView() {
    this.isTaskViewActive = false;
    this.selectedTask = null;
  }

  openCreateTaskDrawer() {
    this.isCreateDrawerOpen = true;
  }

  closeCreateTaskDrawer() {
    this.isCreateDrawerOpen = false;
  }
}
