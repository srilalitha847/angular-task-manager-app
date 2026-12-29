import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  console.log('[HTTP Request URL]:', req.url);

  const authReq = req.clone({
    setHeaders: {
      Authorization: 'Bearer demo-token-123'
    }
  });

  return next(authReq);
};