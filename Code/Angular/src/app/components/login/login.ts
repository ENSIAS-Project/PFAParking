import { Component, inject } from "@angular/core";
import { AuthService } from "../../service/auth-service";
import { FormsModule, NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { LoginRequestDto } from "../../dto/login-dto/login-request-dto";

@Component({
  selector: "app-login",
  imports: [FormsModule],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class Login {
  username: string = "";
  password: string = "";
  authService: AuthService = inject(AuthService);
  router: Router = inject(Router);
  errorMessage: any;

  onSubmit(form: NgForm) {
    if (form.valid) {
      let credentials = new LoginRequestDto(this.username, this.password);
      this.authService.login(credentials, "/", this.onSucess, this.onError);
    } else {
    }
  }

  onError() {
    console.log(
      "Echec de la connexion. Veuillez vérifier vos identifiants et réessayer"
    );
  }

  onSucess() {
    this.router.navigateByUrl("/"); // @anasElb : TODO: where the user should it be redirected after login !!!
  }
}
