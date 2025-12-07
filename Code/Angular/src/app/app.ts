import { Component, signal, Renderer2, Inject } from "@angular/core";
import { Router, RouterOutlet, NavigationEnd } from "@angular/router";
import { filter } from "rxjs/operators";
import { NgIf } from "@angular/common";
import { DOCUMENT } from "@angular/common";
import { HeaderComponent } from "./common/header/header";
import { FooterComponent } from "./common/footer/footer";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
})
export class App {
  protected readonly title = signal("pfparking");
  protected readonly showLayout = signal(true);

  constructor(
    private router: Router,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const url = event.urlAfterRedirects;
        const shouldShowLayout = url !== "/login";
        this.showLayout.set(shouldShowLayout);
        
        //ajouter/supprimer la classe sur app-root
        const appRoot = this.document.querySelector("app-root");
        if (appRoot) {
          if (shouldShowLayout) {
            this.renderer.removeClass(appRoot, "without-layout");
            this.renderer.addClass(appRoot, "with-layout");
          } else {
            this.renderer.removeClass(appRoot, "with-layout");
            this.renderer.addClass(appRoot, "without-layout");
          }
        }
      });
  }
}