import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common'; // Re-build touch

import { CreateRoleDrawerComponent } from './create-role-drawer/create-role-drawer.component';
import { SubTaskModalComponent } from '../../../shared/components/sub-task-modal/sub-task-modal.component';
import { AssigneeModalComponent } from '../../../shared/components/assignee-modal/assignee-modal.component';
import { FormsModule } from '@angular/forms';
import { ConnectedModule, PortalApiService } from '../../../services/portal-api.service';

@Component({
  selector: 'app-role-management',
  standalone: true,
  imports: [CommonModule, FormsModule, CreateRoleDrawerComponent, SubTaskModalComponent, AssigneeModalComponent],
  templateUrl: './role-management.component.html',
  styleUrl: './role-management.component.css',
})
export class RoleManagementComponent implements OnInit, OnDestroy {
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
  activeActionMenuId: number | null = null;
  searchQuery: string = '';
  selectedType: string = 'Type';
  modules: ConnectedModule[] = [];
  selectedModuleId: number | null = null;
  filterFromDate = '';
  filterToDate = '';
  isExportMenuOpen = false;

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
    this.isUploadPopupOpen = true;
  }

  closeUploadPopup() {
    this.isUploadPopupOpen = false;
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
          this.loadRoles();
        }
      },
    });
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      if (event.url === '/configuration/role-permission-management/role-management' || event.urlAfterRedirects === '/configuration/role-permission-management/role-management') {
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
      'Role Name', 'Role Code', 'Description', 'Status'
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

  toggleActionMenu(event: Event, taskId: number) {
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

  tasks: Array<{ id: number; roleName: string; roleCode: string; description: string; status: string; createdAt?: string; updatedAt?: string }> = [];

  loadRoles(): void {
    if (!this.selectedModuleId) return;
    this.portalApi.departmentRoles(this.selectedModuleId).subscribe({
      next: (roles) => this.tasks = roles.map((role) => ({
        id: role.id,
        roleName: role.roleName,
        roleCode: `ROLE-${String(role.id).padStart(3, '0')}`,
        description: 'Task Management department role',
        status: role.active ? 'Active' : 'Inactive',
        createdAt: role.createdAt,
        updatedAt: role.updatedAt,
      })),
      error: (error) => console.error('[Roles] Failed to load module roles', error),
    });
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

  downloadRoleList(event?: Event): void {
    event?.stopPropagation();
    const rows = this.exportRows();
    const csvRows = [
      ['Role Name', 'Role Code', 'Description', 'Status', 'Created At'],
      ...rows.map((role) => [
        role.roleName,
        role.roleCode,
        role.description,
        role.status,
        this.formatDate(role.createdAt),
      ]),
    ];
    this.downloadCsv('role-list.csv', csvRows);
    this.isExportMenuOpen = false;
  }

  private exportRows(): Array<{ id: number; roleName: string; roleCode: string; description: string; status: string; createdAt?: string; updatedAt?: string }> {
    if (!this.filterFromDate && !this.filterToDate) return this.tasks;
    return this.tasks.filter((task) => this.isWithinDateRange(task.createdAt));
  }

  get filteredTasks() {
    let filtered = this.tasks;
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.roleName.toLowerCase().includes(query) ||
        t.roleCode.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query)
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
  get overviewTasksCount() { return this.tasks.filter(t => t.status === 'Inactive').length; }
  get overdueTasksCount() { return 0; }
  get closedTasksCount() { return this.tasks.filter(t => t.status === 'Active').length; }

  deleteTask(_taskId: number) {}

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
