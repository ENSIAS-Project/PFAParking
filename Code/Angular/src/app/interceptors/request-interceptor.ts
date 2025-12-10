import { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { AuthService } from "../service/auth-service";

export const requestInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  if (authService.authenticated()) {
    req = req.clone({
      headers: req.headers.set(
        "Authorization",
        `Bearer ${authService.getToken()}`
      ),
    }); //add auth header to http headers
  }
  return next(req); // else send normally
};
