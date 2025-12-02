import { Routes } from "@angular/router";
import { Login } from "./components/login/login";

export const routes: Routes = [{ path: "login", component: Login }];
// @anasElb : better to declare protected path under ./protectedRoutes/protected.routes.ts
