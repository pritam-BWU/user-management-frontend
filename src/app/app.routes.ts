import { Routes } from '@angular/router';
import { portalAuthGuard } from './guards/portal-auth.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.component').then(m => m.LoginComponent)
  },

  {
    path: '',
    canActivate: [portalAuthGuard],
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [


//      {
//        path: 'accounts',
//        loadComponent: () =>
//          import('./pages/accounts/accounts.component')
//            .then(m => m.AccountsComponent)
//      },

//      {
//        path: 'service-management',
//        loadComponent: () =>
//          import('./pages/service-management/service-management.component').then(m => m.ServiceManagementComponent)
//      },

      {
        path: 'module-management',
        loadComponent: () =>
          import('./pages/role-permission-management/module-management/module-management.component').then(m => m.ModuleManagementComponent)
      },
      {
        path: 'permission',
        loadComponent: () =>
          import('./pages/role-permission-management/permission/permission.component').then(m => m.PermissionComponent)
      },
      {
        path: 'role-management',
        loadComponent: () =>
          import('./pages/role-permission-management/role-management/role-management.component').then(m => m.RoleManagementComponent)
      },
      {
        path: 'user-management',
        loadComponent: () =>
          import('./pages/role-permission-management/user-management/user-management.component').then(m => m.UserManagementComponent)
      },

//      {
//        path: 'task-group',
//        loadComponent: () =>
//          import('./pages/task-group/task-group.component').then(m => m.TaskGroupComponent)
//      },

//      {
//        path: 'task-escalation',
//        loadComponent: () =>
//          import('./pages/task-escalation/task-escalation.component').then(m => m.TaskEscalationComponent)
//      },

//      {
//        path: 'breakdown',
//        loadComponent: () =>
//          import('./pages/preventive-maintenance/breakdown/breakdown-list.component').then(m => m.BreakdownListComponent)
//      },
//      {
//        path: 'checklist',
//        loadComponent: () =>
//          import('./pages/preventive-maintenance/checklist/check-list.component').then(m => m.CheckListComponent)
//      },
//      {
//        path: 'pm-calendar',
//        loadComponent: () =>
//          import('./pages/preventive-maintenance/Calendar/pm-calendar.component').then(m => m.PmCalendarComponent)
//      },
//      {
//        path: 'schedule',
//        loadComponent: () =>
//          import('./pages/preventive-maintenance/schedule/schedule.component').then(m => m.ScheduleComponent)
//      },
//      {
//        path: 'console',
//        loadComponent: () =>
//          import('./pages/preventive-maintenance/Console/console.component').then(m => m.ConsoleComponent)
//      },
//      {
//        path: 'planned',
//        loadComponent: () =>
//          import('./pages/preventive-maintenance/planned/planned.component').then(m => m.PlannedComponent)
//      },

//      {
//        path: 'sms',
//        loadComponent: () =>
//          import('./pages/production/sms/sms-list.component').then(m => m.SmsListComponent)
//      },

//      {
//        path: 'production/ccm',
//        loadComponent: () =>
//          import('./pages/production/ccm/ccm-list.component').then(m => m.CcmListComponent)
//      },
//      {
//        path: 'production/rm',
//        loadComponent: () =>
//          import('./pages/production/rm/rm-list.component').then(m => m.RmListComponent)
//      },

//      {
//        path: 'quality/sms',
//        loadComponent: () =>
//          import('./pages/quality/sms/sms-list.component').then(m => m.SmsListComponent)
//      },
//      {
//        path: 'quality/ccm',
//        loadComponent: () =>
//          import('./pages/quality/ccm/ccm-list.component').then(m => m.CcmListComponent)
//      },
//      {
//        path: 'quality/rm',
//        loadComponent: () =>
//          import('./pages/quality/rm/rm-list.component').then(m => m.QualityRmListComponent)
//      },

//      {
//        path: 'energy/sms',
//        loadComponent: () =>
//          import('./pages/energy/sms/sms-list.component').then(m => m.SmsListComponent)
//      },
//      {
//        path: 'energy/rm',
//        loadComponent: () =>
//          import('./pages/energy/rm/rm-list.component').then(m => m.EnergyRmListComponent)
//      },

//      {
//        path: 'downtime/sms',
//        loadComponent: () =>
//          import('./pages/downtime/sms/sms-list.component').then(m => m.SmsListComponent)
//      },
//      {
//        path: 'downtime/ccm',
//        loadComponent: () =>
//          import('./pages/downtime/ccm/sms-list.component').then(m => m.CcmListComponent)
//      },
//      {
//        path: 'downtime/rm',
//        loadComponent: () =>
//          import('./pages/downtime/rm/sms-list.component').then(m => m.RmListComponent)
//      },

//      {
//        path: 'reports',
//        loadComponent: () =>
//          import('./pages/task-reports/task-reports.component').then(m => m.TaskReportsComponent)
//      },

//      {
//        path: 'reminder',
//        loadComponent: () =>
//          import('./pages/reminder/reminder.component').then(m => m.ReminderComponent)
//      },


//      {
//        path: 'dashboard',
//        loadComponent: () =>
//          import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
//      },






//      {
//        path: 'review-meeting/meeting-list',
//        loadComponent: () =>
//          import('./pages/review-meeting/meeting-list/meeting-list.component').then(m => m.MeetingListComponent)
//      },

//      {
//        path: 'review-meeting/meeting-history',
//        loadComponent: () =>
//          import('./pages/review-meeting/meeting-history/meeting-history.component').then(m => m.MeetingHistoryComponent)
//      },

//      {
//        path: 'rca/rca-list',
//        loadComponent: () =>
//          import('./pages/rca/rca-list/rca-list.component').then(m => m.RcaListComponent)
//      },
//      {
//        path: 'rca/capa',
//        loadComponent: () =>
//          import('./pages/rca/capa/capa.component').then(m => m.CapaComponent)
//      },
//      {
//        path: 'rca/effitiveness-review',
//        loadComponent: () =>
//          import('./pages/rca/effitiveness-review/effitiveness-review.component').then(m => m.EffitivenessReviewComponent)
//      },
//      {
//        path: 'rca/rca-closure',
//        loadComponent: () =>
//          import('./pages/rca/rca-closoure/rca-closoure.component').then(m => m.RcaClosoureComponent)
//      },
//      {
//        path: 'rca/rca-threshold',
//        loadComponent: () =>
//          import('./pages/rca/rca-thresshold/rca-thresshold.component').then(m => m.RcaThressholdComponent)
//      },
//      {
//        path: 'rca/rca-template',
//        loadComponent: () =>
//          import('./pages/rca/rca-template/rca-template.component').then(m => m.RcaTemplateComponent)
//      },

      {
        path: '**',
        redirectTo: 'module-management'
      }

    ]
  }


];
