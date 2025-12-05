import { Routes } from "@angular/router";
import { Login } from "./components/login/login";
import { App } from "./app";
import { TestInterface } from "./components/test-interface/test-interface";
import { ChangePasswordComponent } from "./components/change-password/change-password";

export const routes: Routes = [
  { path: "login", component: Login },
  // @anasElb : better to declare protected path under ./protectedRoutes/protected.routes.ts
  {
    path: 'admin/dashboard', // a modifier plus tard apres avoir fait les composants correspondants
    component: App,
  },
  {
    path: 'user',
    component: TestInterface, 
  },

  {
    path: 'user/change-password',
    component: ChangePasswordComponent,
  }
];
