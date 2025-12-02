import { inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { LoginReplyDto } from "../dto/login-dto/login-reply-dto";
import { LoginRequestDto } from "../dto/login-dto/login-request-dto";
import { Roles } from "../roles/roles";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private LOGOUTURL = "/api/v1/logout";
  private LOGINURL = "/api/v1/login";
  private LOGINURL_FRONTEND = "/login";
  private ADMINURL = "/admin/dashboard";
  private USERURL = "/user";
  private TOKENNAME: string = "ANASELB";
  private sessionId: string = "";
  private router: Router = inject(Router);
  private logged: boolean = false;

  constructor(private http: HttpClient) {
    this.logged = !!sessionStorage.getItem(this.TOKENNAME); // @anasElb: if you find token in the browser storage consider primarily yourself logged
  }

  authenticated(): boolean {
    return this.logged;
  }

  logout(): void {
    this.http.post(this.LOGOUTURL, {}, {}).subscribe({
      next: (value) => this.onLogOut(), // @anasElb: logged-out from server, now logout from frontend
      error: (err) => {},
    });
  }

  onLogOut(): void {
    // @anasElb: if the server didn't recognize th token (somehow logged out) just forget the token and go to login page
    this.logged = false;
    sessionStorage.removeItem(this.TOKENNAME);
    this.router.navigate([this.LOGINURL]);
  }

  login(
    credentials: LoginRequestDto,
    onSucess: () => void,
    onError: () => void
  ) {
    this.http
      .post<LoginReplyDto>(this.LOGINURL, credentials)
      .subscribe((res: LoginReplyDto) => {
        if (res) {
          this.sessionId = res.token;
          sessionStorage.setItem(this.TOKENNAME, this.sessionId);
          this.logged = true;
          var route = this.LOGINURL_FRONTEND;
          switch (res.role) {
            case Roles.ADMIN:
              var route = this.ADMINURL;
              break;
            case Roles.USER:
              var route = this.USERURL;
              break;
          }
          this.router.navigate([route]);
          onSucess(); //@anasElb: if any callback needed
        } else {
          console.log("Authentication failed.");
          onError();
        }
      });
  }

  getToken() {
    return sessionStorage.getItem(this.TOKENNAME);
  }
}
