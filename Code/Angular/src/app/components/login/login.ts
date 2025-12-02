import { Component, inject } from "@angular/core";
import { AuthService } from "../../service/auth-service";
import { FormsModule, NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { LoginRequestDto } from "../../dto/login-dto/login-request-dto";
import { CommonModule } from "@angular/common";

import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { FloatLabelModule } from 'primeng/floatlabel';

@Component({
  selector: "app-login",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CardModule,
    MessageModule,
    FloatLabelModule
  ],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class Login {
  username: string = "";
  password: string = "";
  authService: AuthService = inject(AuthService);
  router: Router = inject(Router);
  errorMessage: string = "";
  isLoading: boolean = false;

  onSubmit(form: NgForm) {
    if (form.valid) {
      this.isLoading = true;
      this.errorMessage = "";
      let credentials = new LoginRequestDto(this.username, this.password);
      this.authService.login(
        credentials,
        () => this.onSuccess(),
        () => this.onError()
      );
    }
  }

  onError() {
    this.isLoading = false;
    this.errorMessage = "Échec de la connexion. Veuillez vérifier vos identifiants et réessayer.";
  }

  onSuccess() {
    this.isLoading = false;
    this.errorMessage = "";
    // La navigation est gérée par le service AuthService
  }
}