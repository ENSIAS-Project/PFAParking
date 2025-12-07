import { Component, inject } from "@angular/core";
import { CommonModule, Location } from "@angular/common";
import { FormsModule, NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../service/auth-service";

// PrimeNG Imports
import { CardModule } from "primeng/card";
import { InputTextModule } from "primeng/inputtext";
import { PasswordModule } from "primeng/password";
import { ButtonModule } from "primeng/button";
import { MessageModule } from "primeng/message";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";
import { HeaderComponent } from "../../common/header/header";
import { FooterComponent } from "../../common/footer/footer";

@Component({
  selector: "app-change-password",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule,
    ToastModule,
    HeaderComponent,
    FooterComponent,
  ],
  providers: [MessageService],
  templateUrl: "./change-password.html",
  styleUrl: "./change-password.css",
})
export class ChangePasswordComponent {
  authService: AuthService = inject(AuthService);
  location: Location = inject(Location);
  router: Router = inject(Router);
  messageService: MessageService = inject(MessageService);

  newPassword: string = "";
  confirmPassword: string = "";
  isLoading: boolean = false;
  errorMessage: string = "";

  onSubmit(form: NgForm) {
    if (form.valid) {
      // Vérifier que les nouveaux mots de passe correspondent
      if (this.newPassword !== this.confirmPassword) {
        this.errorMessage = "Les mots de passe ne correspondent pas";
        this.messageService.add({
          severity: "error",
          summary: "Erreur",
          detail: "Les mots de passe ne correspondent pas",
          life: 5000,
        });
        return;
      }

      // Vérifier la longueur du mot de passe
      if (this.newPassword.length < 8) {
        this.errorMessage =
          "Le mot de passe doit contenir au moins 8 caractères";
        this.messageService.add({
          severity: "error",
          summary: "Erreur",
          detail: "Le mot de passe doit contenir au moins 8 caractères",
          life: 5000,
        });
        return;
      }

      this.isLoading = true;
      this.errorMessage = "";

      this.authService.changePassword(
        this.newPassword,
        () => this.onSuccess(),
        (statusCode?: number) => this.onError(statusCode)
      );
    }
  }

  onSuccess() {
    this.isLoading = false;
    this.errorMessage = "";

    this.messageService.add({
      severity: "success",
      summary: "Succès",
      detail: "Mot de passe modifié avec succès",
      life: 3000,
    });

    // Réinitialiser le formulaire
    this.newPassword = "";
    this.confirmPassword = "";

    this.router.navigate(["/user"]); // @anaselb: mat3awedch tdiir tbe3kiik dial afficher message men be3d tsifto moura 2sec diiih nichaan
  }

  onError(statusCode?: number) {
    this.isLoading = false;

    if (statusCode === 401) {
      this.errorMessage = "Non autorisé. Veuillez vous reconnecter.";
      this.messageService.add({
        severity: "error",
        summary: "Erreur",
        detail: "Non autorisé. Veuillez vous reconnecter.",
        life: 5000,
      });
    } else if (statusCode === 400) {
      this.errorMessage =
        "Le nouveau mot de passe ne respecte pas les critères requis";
      this.messageService.add({
        severity: "error",
        summary: "Erreur",
        detail: "Le nouveau mot de passe ne respecte pas les critères requis",
        life: 5000,
      });
    } else {
      this.errorMessage = "Une erreur est survenue. Veuillez réessayer.";
      this.messageService.add({
        severity: "error",
        summary: "Erreur",
        detail: "Une erreur est survenue. Veuillez réessayer.",
        life: 5000,
      });
    }
  }

  goBack() {
    if (window.history.length > 2) {
      this.location.back();
    } else {
      this.router.navigate(["/user"]);
    }
  }
}
