import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common'; // Re-build touch

import { CreateModuleDrawerComponent } from './create-module-drawer/create-module-drawer.component';
import { SubTaskModalComponent } from '../../../shared/components/sub-task-modal/sub-task-modal.component';
import { AssigneeModalComponent } from '../../../shared/components/assignee-modal/assignee-modal.component';
import { SideDrawerComponent } from '../../../shared/components/side-drawer/side-drawer.component';
import { FormsModule } from '@angular/forms';
import { ConnectedModule, ConnectedModuleDetail, PortalApiService, RemotePermission } from '../../../services/portal-api.service';

interface ModuleSubModule {
  id: string;
  name: string;
  permissionCount: number;
}

type ModuleRow = ConnectedModule & { subModules: ModuleSubModule[] };
type ModuleDetailView = ConnectedModuleDetail & { subModules: ModuleSubModule[] };

@Component({
  selector: 'app-module-management',
  standalone: true,
  imports: [CommonModule, FormsModule, CreateModuleDrawerComponent, SubTaskModalComponent, AssigneeModalComponent, SideDrawerComponent],
  templateUrl: './module-management.component.html',
  styleUrl: './module-management.component.css',
})
export class ModuleManagementComponent implements OnInit, OnDestroy {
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

  constructor(
    private router: Router,
    private portalApi: PortalApiService,
  ) {
    for (let i = 0; i <= 15; i++) {
      this.columnVisibility[`rca_${i}`] = true;
    }
  }

  ngOnInit() {
    this.loadModules();
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      if (event.url === '/configuration/role-permission-management/module-management' || event.urlAfterRedirects === '/configuration/role-permission-management/module-management') {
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
      'Module Name', 'Module Code', 'Sub Module', 'View', 'Status'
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
    this.activeSubModulesTaskId = null;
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

  tasks: ModuleRow[] = [];
  isViewDrawerOpen = false;
  selectedModuleDetail: ModuleDetailView | null = null;

  loadModules(): void {
    this.portalApi.modules().subscribe({
      next: (modules) => {
        this.tasks = modules.map((module) => ({ ...module, subModules: [] }));
        this.tasks.forEach((module) => this.loadModuleSubModules(module));
      },
      error: (error) => console.error('[Modules] Failed to load connected modules', error),
    });
  }

  onModuleCreated(module: ConnectedModule): void {
    const moduleRow: ModuleRow = { ...module, subModules: [] };
    this.tasks = [moduleRow, ...this.tasks];
    this.loadModuleSubModules(moduleRow);
    this.closeCreateTaskDrawer();
  }

  activeSubModulesTaskId: number | null = null;
  currentSubModulesList: any[] = [];

  openSubModulesPopup(task: any, event: Event) {
    event.stopPropagation();
    if (this.activeSubModulesTaskId === task.id) {
      this.closeSubModulesPopup();
    } else {
      this.activeSubModulesTaskId = task.id;
      this.currentSubModulesList = task.subModules || [];
    }
  }

  openModuleView(module: ModuleRow, event: Event): void {
    event.stopPropagation();
    this.activeActionMenuId = null;
    this.selectedModuleDetail = {
      ...module,
      integrationKey: '',
      createdAt: '',
      updatedAt: '',
      subModules: module.subModules,
    };
    this.isViewDrawerOpen = true;

    this.portalApi.moduleDetail(module.id).subscribe({
      next: (detail) => {
        this.selectedModuleDetail = {
          ...detail,
          subModules: module.subModules,
        };
      },
      error: (error) => console.error('[Modules] Failed to load module detail', error),
    });
  }

  closeModuleView(): void {
    this.isViewDrawerOpen = false;
    this.selectedModuleDetail = null;
  }

  private loadModuleSubModules(module: ModuleRow): void {
    this.portalApi.catalog(module.id).subscribe({
      next: (permissions) => {
        module.subModules = this.subModulesFromPermissions(permissions);
      },
      error: () => {
        module.subModules = [];
      },
    });
  }

  private subModulesFromPermissions(permissions: RemotePermission[]): ModuleSubModule[] {
    const grouped = new Map<string, number>();
    for (const permission of permissions) {
      const featureName = permission.featureName?.trim();
      if (!featureName) continue;
      grouped.set(featureName, (grouped.get(featureName) ?? 0) + 1);
    }
    return Array.from(grouped.entries()).map(([name, permissionCount]) => ({
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name,
      permissionCount,
    }));
  }

  closeSubModulesPopup() {
    this.activeSubModulesTaskId = null;
  }

  // ── Upload Popup ──
  isUploadPopupOpen = false;
  uploadedFileName = '';

  openUploadPopup() {
    this.uploadedFileName = '';
    this.isUploadPopupOpen = true;
  }

  closeUploadPopup() {
    this.isUploadPopupOpen = false;
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.uploadedFileName = input.files[0].name;
    }
  }

  removeUploadedFile() {
    this.uploadedFileName = '';
  }

  submitUpload() {
    if (this.uploadedFileName) {
      alert(`File "${this.uploadedFileName}" uploaded successfully!`);
      this.closeUploadPopup();
    }
  }

  downloadSampleFile() {
    const headers = ['Module Name', 'Module Code', 'Sub Module', 'Status'];
    const sampleRow = ['Production', 'PRODUCTION', 'SMS,CCM,RM', 'Active'];
    const csvContent = [headers.join(','), sampleRow.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Module_Sample_Template.csv';
    link.click();
    URL.revokeObjectURL(url);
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

  downloadModuleList(event?: Event): void {
    event?.stopPropagation();
    const rows = this.exportRows();
    const csvRows = [
      ['Module Name', 'Module Code', 'Sub Module Count', 'Sub Modules', 'Status', 'Frontend URL', 'Backend API Base URL', 'Description', 'Created At'],
      ...rows.map((module) => [
        module.moduleName,
        module.moduleCode,
        String(module.subModules.length),
        module.subModules.map((sub) => sub.name).join(' | '),
        module.status,
        module.frontendUrl || '',
        module.backendBaseUrl,
        module.description || '',
        this.formatDate(module.createdAt),
      ]),
    ];
    this.downloadCsv('module-list.csv', csvRows);
    this.isExportMenuOpen = false;
  }

  private exportRows(): ModuleRow[] {
    if (!this.filterFromDate && !this.filterToDate) return this.tasks;
    return this.tasks.filter((task) => this.isWithinDateRange(task.createdAt));
  }

  get filteredTasks() {
    let filtered = this.tasks;
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.moduleName.toLowerCase().includes(query) ||
        t.moduleCode.toLowerCase().includes(query) ||
        (t.description || '').toLowerCase().includes(query)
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
  get overviewTasksCount() { return this.tasks.filter(t => t.status === 'INACTIVE').length; }
  get overdueTasksCount() { return 0; }
  get closedTasksCount() { return this.tasks.filter(t => t.status === 'ACTIVE').length; }

  toggleModuleStatus(module: ConnectedModule): void {
    const status = module.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.portalApi.updateModule(module.id, { status }).subscribe({
      next: () => this.loadModules(),
      error: (error) => console.error('[Modules] Failed to update module status', error),
    });
  }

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
