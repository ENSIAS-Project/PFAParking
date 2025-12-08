import { Component, inject } from "@angular/core";
import { AuthService } from "../../service/auth-service";
import { FormsModule, NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { LoginRequestDto } from "../../dto/login-dto/login-request-dto";
import { CommonModule } from "@angular/common";

import { InputTextModule } from "primeng/inputtext";
import { PasswordModule } from "primeng/password";
import { ButtonModule } from "primeng/button";
import { CardModule } from "primeng/card";
import { MessageModule } from "primeng/message";
import { FloatLabelModule } from "primeng/floatlabel";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";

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
    FloatLabelModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class Login {
  username: string = "";
  password: string = "";
  authService: AuthService = inject(AuthService);
  router: Router = inject(Router);
  messageService: MessageService = inject(MessageService);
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
        (statusCode?: number) => this.onError(statusCode)
      );
    }
  }

  onError(statusCode?: number) {
    this.isLoading = false;

    if (statusCode === 401) {
      this.messageService.add({
        severity: "error",
        summary: "Accès refusé",
        detail: "Email ou mot de passe incorrect",
        life: 900,
      });
      this.errorMessage = "Email ou mot de passe incorrect";
    } else {
      this.messageService.add({
        severity: "error",
        summary: "Erreur de connexion",
        detail: "Une erreur est survenue. Veuillez réessayer.",
        life: 900,
      });
      this.errorMessage =
        "Échec de la connexion. Veuillez vérifier vos identifiants et réessayer.";
    }
  }

  onSuccess() {
    this.isLoading = false;
    this.errorMessage = "";
    this.messageService.add({
      severity: "success",
      summary: "Connexion réussie",
      detail: "Bienvenue !",
      life: 9000,
    });
  }
}
