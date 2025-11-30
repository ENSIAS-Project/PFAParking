import {
  HttpErrorResponse,
  HttpEventType,
  HttpInterceptorFn,
} from "@angular/common/http";
import { AuthService } from "../service/auth-service";
import { inject } from "@angular/core";
import { catchError, tap, throwError } from "rxjs";

export const replyInterceptor: HttpInterceptorFn = (req, next) => {
  const authService: AuthService = inject(AuthService);
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // @anasElb: Handle the 401 error, for example, by redirecting to a login page
        authService.onLogOut();
      }
      return throwError(() => error); // @anasElb: if its another error type you cannot do much so just re-throw it :p
    })
  );
};
