import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type PermissionScopeType = 'ALL' | 'ROLE' | 'DEPARTMENT_ROLE' | 'USER';

export interface ConnectedModule {
  id: number;
  moduleName: string;
  moduleCode: string;
  frontendUrl: string | null;
  backendBaseUrl: string;
  description: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
  updatedAt?: string;
}

export interface ConnectedModuleDetail extends ConnectedModule {
  integrationKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface RemoteRole {
  id: number;
  roleName: 'ADMIN' | 'USER';
}

export interface RemoteDepartmentRole {
  id: number;
  roleName: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
  userId?: string;
}

export interface RemoteUser {
  id: string;
  employeeCode: string;
  name: string;
  email: string | null;
  role: 'ADMIN' | 'USER';
  departmentRoleId?: number | null;
  departmentRoleName?: string | null;
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface RemotePermission {
  id: number;
  code: string;
  featureName: string;
  actionName: string;
  controlType: 'PAGE' | 'BUTTON';
  description: string | null;
  isAllowed: boolean;
}

export interface PermissionRules {
  scopeType: PermissionScopeType;
  scopeKey: string;
  permissions: RemotePermission[];
}

export interface RemoteImportFieldOption {
  label: string;
  value: string | number | boolean | null;
}

export interface RemoteImportField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'email' | 'select' | 'checkbox';
  required?: boolean;
  defaultValue?: string | number | boolean | null;
  options?: RemoteImportFieldOption[];
}

export interface RemoteImportConfig {
  key: string;
  title: string;
  manualTitle: string;
  fileTitle: string;
  templateFileName: string;
  templateHeaders: string[];
  fields: RemoteImportField[];
}

export interface RemoteImportResult {
  totalRows?: number;
  created?: number;
  updated?: number;
  skipped?: number;
  errors?: Array<{ rowNumber?: number; message: string }>;
  [key: string]: unknown;
}

export interface PortalNotification {
  id: number;
  actionType: string;
  targetType: string | null;
  targetKey: string | null;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class PortalApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  modules(): Observable<ConnectedModule[]> {
    return this.http.get<ConnectedModule[]>(`${this.baseUrl}/modules`);
  }

  createModule(payload: {
    moduleName: string;
    moduleCode?: string;
    frontendUrl?: string;
    backendBaseUrl: string;
    integrationKey: string;
    description?: string;
    status: 'ACTIVE' | 'INACTIVE';
  }): Observable<ConnectedModule> {
    return this.http.post<ConnectedModule>(`${this.baseUrl}/modules`, payload);
  }

  updateModule(moduleId: number, payload: { status: 'ACTIVE' | 'INACTIVE' }): Observable<ConnectedModule> {
    return this.http.patch<ConnectedModule>(`${this.baseUrl}/modules/${moduleId}`, payload);
  }

  moduleDetail(moduleId: number): Observable<ConnectedModuleDetail> {
    return this.http.get<ConnectedModuleDetail>(`${this.baseUrl}/modules/${moduleId}/detail`);
  }

  catalog(moduleId: number): Observable<RemotePermission[]> {
    return this.http.get<RemotePermission[]>(`${this.baseUrl}/modules/${moduleId}/catalog`);
  }

  users(moduleId: number): Observable<RemoteUser[]> {
    return this.http.get<RemoteUser[]>(`${this.baseUrl}/modules/${moduleId}/users`);
  }

  updateUser(moduleId: number, userId: string, payload: { role?: 'ADMIN' | 'USER'; isActive?: boolean }) {
    return this.http.patch<RemoteUser>(`${this.baseUrl}/modules/${moduleId}/users/${userId}`, payload);
  }

  roles(moduleId: number): Observable<RemoteRole[]> {
    return this.http.get<RemoteRole[]>(`${this.baseUrl}/modules/${moduleId}/roles`);
  }

  departmentRoles(moduleId: number): Observable<RemoteDepartmentRole[]> {
    return this.http.get<RemoteDepartmentRole[]>(`${this.baseUrl}/modules/${moduleId}/department-roles`);
  }

  importConfigs(moduleId: number): Observable<RemoteImportConfig[]> {
    return this.http.get<RemoteImportConfig[]>(`${this.baseUrl}/modules/${moduleId}/imports`);
  }

  submitImportManual(
    moduleId: number,
    importKey: string,
    payload: Record<string, unknown>,
  ): Observable<RemoteImportResult> {
    return this.http.post<RemoteImportResult>(
      `${this.baseUrl}/modules/${moduleId}/imports/${importKey}/manual`,
      payload,
    );
  }

  submitImportFile(
    moduleId: number,
    importKey: string,
    file: File,
  ): Observable<RemoteImportResult> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<RemoteImportResult>(
      `${this.baseUrl}/modules/${moduleId}/imports/${importKey}/file`,
      formData,
    );
  }

  rules(moduleId: number, scopeType: PermissionScopeType, scopeKey?: string): Observable<PermissionRules> {
    let params = new HttpParams().set('scopeType', scopeType);
    if (scopeKey) params = params.set('scopeKey', scopeKey);
    return this.http.get<PermissionRules>(`${this.baseUrl}/modules/${moduleId}/rules`, { params });
  }

  saveRules(
    moduleId: number,
    scopeType: PermissionScopeType,
    scopeKey: string | undefined,
    permissions: RemotePermission[],
  ): Observable<PermissionRules> {
    return this.http.put<PermissionRules>(`${this.baseUrl}/modules/${moduleId}/rules`, {
      scopeType,
      scopeKey,
      permissions: permissions.map((permission) => ({
        code: permission.code,
        isAllowed: permission.isAllowed,
      })),
    });
  }

  notifications(): Observable<PortalNotification[]> {
    return this.http.get<PortalNotification[]>(`${this.baseUrl}/notifications`);
  }

  markNotificationRead(id: number): Observable<{ success: boolean }> {
    return this.http.patch<{ success: boolean }>(`${this.baseUrl}/notifications/${id}/read`, {});
  }

  markAllNotificationsRead(): Observable<{ success: boolean }> {
    return this.http.patch<{ success: boolean }>(`${this.baseUrl}/notifications/read-all`, {});
  }
}
