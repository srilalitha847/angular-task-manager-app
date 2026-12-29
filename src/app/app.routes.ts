import { Routes } from '@angular/router';
import { TaskManagerComponent } from './task-manager.component';
import { adminGuard } from './admin.guard';

export const routes: Routes = [
  { path: '', component: TaskManagerComponent },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./admin.component').then((m) => m.AdminComponent)
  }
];