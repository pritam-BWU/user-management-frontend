import { HttpInterceptorFn } from '@angular/common/http';

export const portalAuthInterceptor: HttpInterceptorFn = (request, next) => {
  const token = localStorage.getItem('portalAuthToken');
  return next(token ? request.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  }) : request);
};
