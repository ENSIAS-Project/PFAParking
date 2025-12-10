import { Component, HostListener, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { CommonModule } from "@angular/common";
import { AuthService } from "../../service/auth-service";
@Component({
  selector: "app-header",
  templateUrl: "./header.html",
  styleUrls: ["./header.css"],
  standalone: true,
  imports: [CommonModule],
})
export class HeaderComponent implements OnInit {
  isMenuOpen = false;
  userName = "Utilisateur";
  userInitials = "U";

  constructor(private router: Router, private authService: AuthService) {}

  ngOnInit(): void {
    this.loadUserInfo();
  }

  loadUserInfo(): void {
    const username = this.authService.getCurrentUsername();

    if (username) {
      this.userName = username;
      this.userInitials = this.getInitials(this.userName);
    } else {
      this.userName = "Utilisateur";
      this.userInitials = "U";
    }
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  logout(): void {
    if (confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) {
      this.authService.logout();
    }
  }

  getInitials(name: string): string {
    return name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);
  }

  @HostListener("document:click", ["$event"])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const profileSection = target.closest(".profile-section");

    if (!profileSection) {
      this.closeMenu();
    }
  }
  goToChangePassword() {
    this.closeMenu();
    this.router.navigate(["/user/change-password"]);
  }

  goToReservations() {
    this.closeMenu();
    this.router.navigate(["/reservation"]);
  }

  isActive(route: string): boolean {
    return this.router.url === route;
  }

  goTo(route: string) {
    this.closeMenu();
    this.router.navigate([route]);
  }
}
