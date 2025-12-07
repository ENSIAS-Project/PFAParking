import { Component, signal } from "@angular/core";
import { Router, RouterOutlet, NavigationEnd } from "@angular/router";
import { filter } from "rxjs/operators";
import { NgIf } from "@angular/common";      
import { HeaderComponent } from "./common/header/header";
import { FooterComponent } from "./common/footer/footer";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [
    RouterOutlet,
    NgIf,                  
    HeaderComponent,
    FooterComponent
  ],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
})
export class App {
  protected readonly title = signal("pfparking");
  protected readonly showLayout = signal(true);

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const url = event.urlAfterRedirects;
        this.showLayout.set(url !== '/login');
      });
  }
}
