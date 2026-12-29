import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const ADMIN_ACCESS_FLAG = false; // Toggle to true to allow admin route access

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  return ADMIN_ACCESS_FLAG ? true : router.createUrlTree(['/']);
};