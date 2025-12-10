import { inject, Injectable } from "@angular/core";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Router } from "@angular/router";
import { LoginReplyDto } from "../dto/login-dto/login-reply-dto";
import { LoginRequestDto } from "../dto/login-dto/login-request-dto";
import { Roles } from "../roles/roles";
import { catchError, tap } from "rxjs/operators";
import { throwError } from "rxjs";
import { ChangePasswordDTO } from "../dto/profile-dto/change-Password-dto";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private LOGOUTURL = "/api/v1/logout";
  private LOGINURL = "/api/v1/login";
  private LOGINURL_FRONTEND = "/login";
  private CHANGE_PASSWORD_URL = "/api/v1/user/change";
  private ADMINURL = "/admin/dashboard";
  private USERURL = "/accueil";
  private TOKENNAME: string = "TOKEN";
  private NAMEINDEX: string = "NAME";
  private FNAMEINDEX: string = "FNAME";
  private ROLEINDEX: string = "ROLE";
  private IDINDEX: string = "ID";
  private router: Router = inject(Router);
  private logged: boolean = false;

  constructor(private http: HttpClient) {
    this.logged = !!sessionStorage.getItem(this.TOKENNAME); // @anasElb: if you find token in the browser storage consider primarily yourself logged
  }

  authenticated(): boolean {
    return this.logged;
  }

  getCurrentUsername() {
    return sessionStorage.getItem(this.NAMEINDEX);
  }

  getCurrentUserFname() {
    return sessionStorage.getItem(this.FNAMEINDEX);
  }

  getCurrentUserId() {
    return sessionStorage.getItem(this.IDINDEX);
  }

  getCurrentUserRole() {
    return sessionStorage.getItem(this.ROLEINDEX);
  }

  getToken() {
    return sessionStorage.getItem(this.TOKENNAME);
  }

  logout(): void {
    this.http
      .post(this.LOGOUTURL, {}, {})
      .pipe(
        tap(() => this.onLogOut()), // @anasElb: logged-out from server, now logout from frontend
        catchError((err) => {
          this.onLogOut(); // @anasElb: logout from frontend even if server request fails
          return throwError(() => err);
        })
      )
      .subscribe();
  }

  onLogOut(): void {
    // @anasElb: if the server didn't recognize th token (somehow logged out) just forget the token and go to login page
    this.logged = false;
    sessionStorage.removeItem(this.TOKENNAME);
    sessionStorage.removeItem(this.IDINDEX);
    sessionStorage.removeItem(this.NAMEINDEX);
    sessionStorage.removeItem(this.FNAMEINDEX);
    sessionStorage.removeItem(this.ROLEINDEX);
    this.router.navigate([this.LOGINURL_FRONTEND]);
  }

  login(
    credentials: LoginRequestDto,
    onSucess: () => void,
    onError: (statusCode?: number) => void
  ) {
    this.http
      .post<LoginReplyDto>(this.LOGINURL, credentials)
      .pipe(
        tap((res: LoginReplyDto) => {
          if (res) {
            sessionStorage.setItem(this.TOKENNAME, res.token);
            sessionStorage.setItem(this.NAMEINDEX, res.name);
            sessionStorage.setItem(this.FNAMEINDEX, res.fname);
            sessionStorage.setItem(this.IDINDEX, res.id.toString()); //@AnasElb sesstionStorage stock only strings
            sessionStorage.setItem(this.ROLEINDEX, res.role);
            this.logged = true;
            // @AnasElb : route based on role
            var route = this.LOGINURL_FRONTEND;
            switch (res.role) {
              case Roles.ADMIN:
                var route = this.ADMINURL;
                break;
              case Roles.USER:
                var route = this.USERURL;
                break;
            }
            onSucess(); //@anasElb: if any callback needed
            this.router.navigate([route]);
          } else {
            console.log("Authentication failed.");
            onError();
          }
        }),
        catchError((error: HttpErrorResponse) => {
          console.error("Login error:", error);
          onError(error.status);
          return throwError(() => error);
        })
      )
      .subscribe();
  }

  changePassword(
    newPassword: string,
    onSuccess: () => void,
    onError: (statusCode?: number) => void
  ) {
    this.http
      .post<ChangePasswordDTO>(
        this.CHANGE_PASSWORD_URL,
        new ChangePasswordDTO(newPassword)
      )
      .pipe(
        tap(() => {
          console.log("Password changed successfully");
          onSuccess();
        }),
        catchError((error: HttpErrorResponse) => {
          console.error("Change password error:", error);
          onError(error.status);
          return throwError(() => error);
        })
      )
      .subscribe();
  }
}
