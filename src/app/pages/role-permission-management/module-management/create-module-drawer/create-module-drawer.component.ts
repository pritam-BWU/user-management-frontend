import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ConnectedModule, PortalApiService } from '../../../../services/portal-api.service';
import { SideDrawerComponent } from '../../../../shared/components/side-drawer/side-drawer.component';

@Component({
  selector: 'app-create-module-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, SideDrawerComponent],
  templateUrl: './create-module-drawer.component.html',
  styleUrl: './create-module-drawer.component.css',
})
export class CreateModuleDrawerComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() created = new EventEmitter<ConnectedModule>();

  isSaving = false;
  errorMessage = '';
  form = {
    moduleName: '',
    frontendUrl: '',
    backendBaseUrl: '',
    integrationKey: '',
    description: '',
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  };

  constructor(private portalApi: PortalApiService) {}

  onClose(): void {
    this.close.emit();
  }

  create(): void {
    this.errorMessage = '';
    if (!this.form.moduleName.trim() || !this.form.backendBaseUrl.trim() || !this.form.integrationKey.trim()) {
      this.errorMessage = 'Module name, backend URL and integration key are required.';
      return;
    }
    this.isSaving = true;
    this.portalApi.createModule({
      moduleName: this.form.moduleName.trim(),
      backendBaseUrl: this.form.backendBaseUrl.trim(),
      integrationKey: this.form.integrationKey.trim(),
      status: this.form.status,
      frontendUrl: this.form.frontendUrl.trim() || undefined,
      description: this.form.description.trim() || undefined,
    }).pipe(finalize(() => this.isSaving = false)).subscribe({
      next: (module) => {
        this.created.emit(module);
        this.form = {
          moduleName: '',
          frontendUrl: '',
          backendBaseUrl: '',
          integrationKey: '',
          description: '',
          status: 'ACTIVE',
        };
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Unable to add module.';
      },
    });
  }
}
