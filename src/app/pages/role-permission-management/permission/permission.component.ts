import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin, of, switchMap } from 'rxjs';
import {
  ConnectedModule,
  PermissionScopeType,
  PortalApiService,
  RemoteDepartmentRole,
  RemotePermission,
  RemoteRole,
  RemoteUser,
} from '../../../services/portal-api.service';

type PermissionAction = 'View' | 'Create' | 'Edit' | 'Export' | 'Import';

interface PermissionMatrixRow {
  featureName: string;
  actions: Record<PermissionAction, RemotePermission | null>;
}

@Component({
  selector: 'app-permission',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './permission.component.html',
  styleUrl: './permission.component.css',
})
export class PermissionComponent implements OnInit {
  modules: ConnectedModule[] = [];
  roles: RemoteRole[] = [];
  departmentRoles: RemoteDepartmentRole[] = [];
  users: RemoteUser[] = [];
  permissions: RemotePermission[] = [];
  permissionRows: PermissionMatrixRow[] = [];
  readonly actionColumns: PermissionAction[] = ['View', 'Create', 'Edit', 'Export', 'Import'];
  selectedModuleId: number | null = null;
  scopeType: PermissionScopeType = 'ALL';
  scopeKey = '';
  isLoading = false;
  isSaving = false;
  isUserListOpen = false;
  selectedScopedUserIds: string[] = [];
  message = '';
  errorMessage = '';

  constructor(private portalApi: PortalApiService) {}

  ngOnInit(): void {
    this.portalApi.modules().subscribe({
      next: (modules) => {
        this.modules = modules.filter((module) => module.status === 'ACTIVE');
        if (this.modules.length) {
          this.selectedModuleId = this.modules[0].id;
          this.onModuleChange();
        }
      },
      error: () => this.errorMessage = 'Unable to load modules.',
    });
  }

  onModuleChange(): void {
    if (!this.selectedModuleId) return;
    this.scopeType = 'ALL';
    this.scopeKey = '';
    this.isLoading = true;
    this.errorMessage = '';
    forkJoin({
      roles: this.portalApi.roles(this.selectedModuleId),
      departmentRoles: this.portalApi.departmentRoles(this.selectedModuleId),
      users: this.portalApi.users(this.selectedModuleId),
      rules: this.portalApi.rules(this.selectedModuleId, 'ALL'),
    }).pipe(finalize(() => this.isLoading = false)).subscribe({
      next: ({ roles, departmentRoles, users, rules }) => {
        this.roles = roles;
        this.departmentRoles = departmentRoles.filter((role) => role.active !== false);
        this.users = users;
        this.setPermissions(rules.permissions);
      },
      error: (error) => this.errorMessage = error?.error?.message || 'Unable to connect to this module.',
    });
  }

  onScopeTypeChange(): void {
    this.scopeKey = '';
    this.selectedScopedUserIds = [];
    this.isUserListOpen = false;
    if (this.scopeType === 'ALL') this.loadRules();
  }

  onScopeKeyChange(): void {
    this.loadRules();
    this.resetScopedUsers();
  }

  loadRules(): void {
    if (!this.selectedModuleId || (this.scopeType !== 'ALL' && !this.scopeKey)) {
      this.setPermissions([]);
      return;
    }
    this.isLoading = true;
    this.message = '';
    this.errorMessage = '';
    this.portalApi.rules(this.selectedModuleId, this.scopeType, this.scopeKey || undefined)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (rules) => this.setPermissions(rules.permissions),
        error: (error) => this.errorMessage = error?.error?.message || 'Unable to load permission rules.',
      });
  }

  savePermissions(): void {
    if (!this.selectedModuleId || !this.permissions.length) return;
    this.isSaving = true;
    this.message = '';
    this.errorMessage = '';
    const excludedUsers = this.excludedScopedUsers;
    const preserveExcludedUsers = this.shouldShowScopedUsers && excludedUsers.length > 0;
    const capturedUserRules$ = preserveExcludedUsers
      ? forkJoin(excludedUsers.map((user) =>
          this.portalApi.rules(this.selectedModuleId as number, 'USER', user.id),
        ))
      : of([]);

    capturedUserRules$.pipe(
      switchMap((capturedUserRules) =>
        this.portalApi.saveRules(
          this.selectedModuleId as number,
          this.scopeType,
          this.scopeKey || undefined,
          this.permissions,
        ).pipe(
          switchMap((rules) => {
            if (!preserveExcludedUsers || !capturedUserRules.length) return of(rules);
            return forkJoin(capturedUserRules.map((userRules) =>
              this.portalApi.saveRules(
                this.selectedModuleId as number,
                'USER',
                userRules.scopeKey,
                userRules.permissions,
              ),
            )).pipe(switchMap(() => of(rules)));
          }),
        ),
      ),
      finalize(() => this.isSaving = false),
    ).subscribe({
      next: (rules) => {
        this.setPermissions(rules.permissions);
        this.message = preserveExcludedUsers
          ? 'Permissions saved. Unchecked users were preserved with their previous access.'
          : 'Permissions saved in the Task Management database.';
      },
      error: (error) => this.errorMessage = error?.error?.message || 'Unable to save permissions.',
    });
  }

  get shouldShowScopedUsers(): boolean {
    return Boolean(
      this.scopeKey &&
      (this.scopeType === 'ROLE' || this.scopeType === 'DEPARTMENT_ROLE')
    );
  }

  get scopedUsers(): RemoteUser[] {
    if (this.scopeType === 'ROLE') {
      return this.users.filter((user) => user.role === this.scopeKey);
    }
    if (this.scopeType === 'DEPARTMENT_ROLE') {
      return this.users.filter((user) => String(user.departmentRoleId ?? '') === String(this.scopeKey));
    }
    return [];
  }

  get excludedScopedUsers(): RemoteUser[] {
    return this.scopedUsers.filter((user) => !this.selectedScopedUserIds.includes(user.id));
  }

  get selectedScopedUserCount(): number {
    return this.scopedUsers.filter((user) => this.selectedScopedUserIds.includes(user.id)).length;
  }

  get scopedUsersLabel(): string {
    return `${this.selectedScopedUserCount}/${this.scopedUsers.length} users included`;
  }

  isScopedUserSelected(userId: string): boolean {
    return this.selectedScopedUserIds.includes(userId);
  }

  toggleUserList(event: Event): void {
    event.stopPropagation();
    this.isUserListOpen = !this.isUserListOpen;
  }

  toggleScopedUser(userId: string, checked: boolean): void {
    this.selectedScopedUserIds = checked
      ? Array.from(new Set([...this.selectedScopedUserIds, userId]))
      : this.selectedScopedUserIds.filter((id) => id !== userId);
  }

  toggleAllScopedUsers(checked: boolean): void {
    this.selectedScopedUserIds = checked ? this.scopedUsers.map((user) => user.id) : [];
  }

  private resetScopedUsers(): void {
    this.selectedScopedUserIds = this.scopedUsers.map((user) => user.id);
    this.isUserListOpen = false;
  }

  private setPermissions(permissions: RemotePermission[]): void {
    this.permissions = permissions;
    const grouped = new Map<string, PermissionMatrixRow>();
    for (const permission of permissions) {
      const action = this.toPermissionAction(permission.actionName);
      if (!action) continue;
      if (!grouped.has(permission.featureName)) {
        grouped.set(permission.featureName, {
          featureName: permission.featureName,
          actions: {
            View: null,
            Create: null,
            Edit: null,
            Export: null,
            Import: null,
          },
        });
      }
      grouped.get(permission.featureName)!.actions[action] = permission;
    }
    this.permissionRows = Array.from(grouped.values());
  }

  private toPermissionAction(actionName: string): PermissionAction | null {
    const normalized = actionName.trim().toLowerCase();
    if (normalized === 'view') return 'View';
    if (normalized === 'create') return 'Create';
    if (normalized === 'edit') return 'Edit';
    if (normalized === 'export' || normalized.includes('download')) return 'Export';
    if (normalized === 'import') return 'Import';
    return null;
  }
}
