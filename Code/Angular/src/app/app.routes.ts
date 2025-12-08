import { Routes } from "@angular/router";
import { Login } from "./components/login/login";
import { App } from "./app";
import { routes as protectedRoutes } from "./protectedRoutes/protected.routes";

export const routes: Routes = [
  { path: "login", component: Login },
  // @anasElb : better to declare protected path under ./protectedRoutes/protected.routes.ts
  {
    path: "admin/dashboard", // a modifier plus tard apres avoir fait les composants correspondants
    component: App,
  },

  //NB: pour afficher par defaut la page de login lors de demarrage de l'application
  {
    path: "",
    redirectTo: "login",
    pathMatch: "full",
  },
  ...protectedRoutes,
];
