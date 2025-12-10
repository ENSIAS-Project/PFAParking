import { Routes } from "@angular/router";
import { authGuard } from "./auth-guard";
import { ChangePasswordComponent } from "../components/change-password/change-password";
import { TestInterface } from "../components/test-interface/test-interface";
import { AccueilComponent } from "../components/accueil/accueil/accueil";
import { ReservationComponent } from "../components/reservation/reservation/reservation";

export const routes: Routes = [
  //    { path: 'aProtectedPath',canActivate:[authGuard], component: aProtectedComponent },
  {
    path: "user/change-password",
    canActivate: [authGuard],
    component: ChangePasswordComponent,
  },
  {
    path: "user",
    canActivate: [authGuard], // "/user" should be also protected
    component: TestInterface,
  },

  {
    path: "accueil",
    canActivate: [authGuard],
    component: AccueilComponent,
  },
   {
    path: "reservation",
    canActivate: [authGuard],
    component: ReservationComponent,
  },
];
