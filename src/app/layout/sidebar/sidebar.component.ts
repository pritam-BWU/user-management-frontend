import { Component, Output, EventEmitter, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PortalAuthService, PortalUser } from '../../services/portal-auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {

  @Input() isCollapsed = false;
  @Output() sidebarToggle = new EventEmitter<boolean>();
  currentUser: PortalUser | null = null;

  menuList: Menu[] = [
    { name: 'Module', iconType: 'module', route: '/module-management' },
    { name: 'Users', iconType: 'users', route: '/user-management' },
    { name: 'Role', iconType: 'role', route: '/role-management' },
    { name: 'Permission', iconType: 'permission', route: '/permission' },
  ];

  constructor(private readonly authService: PortalAuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
  }

  get initials(): string {
    const name = this.currentUser?.name?.trim() || this.currentUser?.username?.trim();
    if (!name) return 'A';
    return name
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
    this.sidebarToggle.emit(this.isCollapsed);
  }

  logout(): void {
    this.authService.logout();
  }
}

interface Menu {
  name: string;
  iconType: string;
  route?: string;
}
