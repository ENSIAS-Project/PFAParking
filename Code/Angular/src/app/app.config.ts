import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from "@angular/core";
import { provideRouter } from "@angular/router";
import { routes } from "./app.routes";
import { provideHttpClient, withInterceptors } from "@angular/common/http";

import { providePrimeNG } from "primeng/config";
import Aura from "@primeuix/themes/aura";

import { requestInterceptor } from "./interceptors/request-interceptor";
import { replyInterceptor } from "./interceptors/reply-interceptor";

export const appConfig: ApplicationConfig = {
  providers: [
    providePrimeNG({
      theme: {
        preset: Aura,
      },
    }),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([requestInterceptor, replyInterceptor])),
  ],
};
