// import { Component } from '@angular/core';

// @Component({
//   selector: 'app-header',
//   standalone: true,
//   templateUrl: './header.component.html',
//   styleUrls: ['./header.component.css']
// })
// export class HeaderComponent {


//   activeDropdown: string | null = null;

//   toggle(menu: string) {

//     if (this.activeDropdown === menu) {
//       this.activeDropdown = null;
//     } else {
//       this.activeDropdown = menu;
//     }

//   }

//   changeTheme() {
//     document.body.classList.toggle('dark-theme');
//   }

// }


import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../services/theme.service';
import { PortalApiService, PortalNotification } from '../../services/portal-api.service';
import { PortalAuthService, PortalUser } from '../../services/portal-auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit, OnDestroy {
  currentDate: Date = new Date();
  private timer: any;
  private notificationTimer: any;
  notifications: PortalNotification[] = [];
  unreadCount = 0;
  currentUser: PortalUser | null = null;

  @Input() isSidebarCollapsed: boolean = false;
  @Output() toggleSidebar = new EventEmitter<void>();

  constructor(
    private themeService: ThemeService,
    private portalApi: PortalApiService,
    private authService: PortalAuthService,
    private eRef: ElementRef<HTMLElement>,
  ) { }

  ngOnInit() {
    this.currentUser = this.authService.getUser();
    this.loadNotifications();
    this.timer = setInterval(() => {
      this.currentDate = new Date();
    }, 1000);
    this.notificationTimer = setInterval(() => this.loadNotifications(), 30000);
  }

  ngOnDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    if (this.notificationTimer) {
      clearInterval(this.notificationTimer);
    }
  }

  activeDropdown: string | null = null;
  showPasswordPopup=false;

  toggle(menu: string) {
    this.activeDropdown = this.activeDropdown === menu ? null : menu;
    if (this.activeDropdown === 'notifications') {
      this.loadNotifications();
    }
  }

  get profileInitials(): string {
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

  get userDetailRows(): Array<{ label: string; value: string }> {
    const user = this.currentUser;
    if (!user) return [];
    return [
      { label: 'Name', value: user.name || '-' },
      { label: 'Username', value: user.username || '-' },
      { label: 'Email', value: user.email || '-' },
      { label: 'Role', value: 'Super Admin' },
    ];
  }

  markAllNotificationsRead(event?: MouseEvent): void {
    event?.stopPropagation();
    if (!this.notifications.some((notification) => !notification.isRead)) return;

    this.portalApi.markAllNotificationsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map((notification) => ({ ...notification, isRead: true }));
        this.unreadCount = 0;
      },
    });
  }

  markNotificationRead(notification: PortalNotification): void {
    if (notification.isRead) return;
    this.portalApi.markNotificationRead(notification.id).subscribe({
      next: () => {
        this.notifications = this.notifications.map((item) =>
          item.id === notification.id ? { ...item, isRead: true } : item,
        );
        this.unreadCount = this.notifications.filter((item) => !item.isRead).length;
      },
    });
  }

  private loadNotifications(): void {
    this.portalApi.notifications().subscribe({
      next: (notifications) => {
        this.notifications = notifications;
        this.unreadCount = notifications.filter((notification) => !notification.isRead).length;
      },
      error: () => {
        this.notifications = [];
        this.unreadCount = 0;
      },
    });
  }

  // changeTheme() {
  //   document.body.classList.toggle('dark-theme');
  // }

  changeTheme(theme:string){
    this.themeService.changeTheme(theme);
  }

  onToggleSidebar() {
    this.toggleSidebar.emit();
  }

  openPasswordPopup(){
    this.showPasswordPopup=true
  }

  closePasswordPopup(){
    this.showPasswordPopup=false
  }

  @HostListener('document:click', ['$event'])
  clickout(event: any) {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.activeDropdown = null;
    }
  }

}
