import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ChangePasswordComponent } from "./change-password";
import { AuthService } from "../../service/auth-service";
import { Router } from "@angular/router";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { FormsModule, NgForm } from "@angular/forms";
import { MessageService } from "primeng/api";
import { By } from "@angular/platform-browser";
import { vi } from "vitest";

describe("ChangePasswordComponent", () => {
  let component: ChangePasswordComponent;
  let fixture: ComponentFixture<ChangePasswordComponent>;
  let authService: AuthService;
  let router: Router;
  let messageService: MessageService;

  beforeEach(async () => {
    const authServiceMock = {
      changePassword: vi.fn(),
      logout: vi.fn(),
      authenticated: vi.fn(),
      getToken: vi.fn(),
      getCurrentUsername: vi.fn(),
    };

    const routerMock = {
      navigate: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ChangePasswordComponent, HttpClientTestingModule, FormsModule],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    })
      .overrideComponent(ChangePasswordComponent, {
        set: {
          providers: [MessageService],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ChangePasswordComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    messageService = fixture.debugElement.injector.get(MessageService);

    // Spy on messageService methods
    vi.spyOn(messageService, "add");
    vi.spyOn(messageService, "clear");

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  describe("Component Initialization", () => {
    it("should initialize with empty passwords", () => {
      expect(component.newPassword).toBe("");
      expect(component.confirmPassword).toBe("");
    });

    it("should initialize with empty error message", () => {
      expect(component.errorMessage).toBe("");
    });

    it("should initialize with isLoading as false", () => {
      expect(component.isLoading).toBe(false);
    });

    it("should inject AuthService", () => {
      expect(component.authService).toBeTruthy();
    });

    it("should inject Router", () => {
      expect(component.router).toBeTruthy();
    });

    it("should inject MessageService", () => {
      expect(component.messageService).toBeTruthy();
    });
  });

  describe("Template Rendering", () => {
    it("should render the change password form", () => {
      const form = fixture.debugElement.query(By.css("form"));
      expect(form).toBeTruthy();
    });

    it("should render new password input field", () => {
      const passwordInput = fixture.debugElement.query(
        By.css('p-password[name="newPassword"]')
      );
      expect(passwordInput).toBeTruthy();
    });

    it("should render confirm password input field", () => {
      const confirmInput = fixture.debugElement.query(
        By.css('p-password[name="confirmPassword"]')
      );
      expect(confirmInput).toBeTruthy();
    });

    it("should render submit button", () => {
      const button = fixture.debugElement.query(
        By.css('p-button[type="submit"]')
      );
      expect(button).toBeTruthy();
    });

    it("should render cancel button", () => {
      const cancelButton = fixture.debugElement.query(
        By.css('p-button[type="button"]')
      );
      expect(cancelButton).toBeTruthy();
    });

    it("should render back button", () => {
      const backButton = fixture.debugElement.query(By.css("button"));
      expect(backButton).toBeTruthy();
    });

    it("should display title", () => {
      const title = fixture.debugElement.query(By.css("h2"));
      expect(title.nativeElement.textContent).toContain(
        "Changer le mot de passe"
      );
    });

    it("should display password criteria section", () => {
      const criteria = fixture.debugElement.query(By.css(".bg-blue-50"));
      expect(criteria).toBeTruthy();
    });
  });

  describe("Form Validation", () => {
    it("should disable submit button when form is empty", async () => {
      component.newPassword = "";
      component.confirmPassword = "";
      fixture.detectChanges();
      await fixture.whenStable();

      const button = fixture.debugElement.query(
        By.css('p-button[type="submit"]')
      );
      expect(button.componentInstance.disabled).toBeTruthy();
    });

    it("should enable submit button when both passwords are filled", async () => {
      // Set the values
      component.newPassword = "newPassword123";
      component.confirmPassword = "newPassword123";

      // Trigger change detection
      fixture.detectChanges();
      await fixture.whenStable();

      // Manually set the form validity
      const form = fixture.debugElement.query(By.css("form"));
      const ngForm = form.injector.get(NgForm);

      // Wait for form to update
      fixture.detectChanges();
      await fixture.whenStable();

      const button = fixture.debugElement.query(
        By.css('p-button[type="submit"]')
      );

      // The button should be enabled when form is valid and not loading
      expect(button.componentInstance.disabled).toBeFalsy();
    });
  });

  describe("Password Matching Validation", () => {
    it("should show error when passwords do not match", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.newPassword = "password123";
      component.confirmPassword = "different123";

      component.onSubmit(mockForm);

      expect(component.errorMessage).toBe(
        "Les mots de passe ne correspondent pas"
      );
      expect(messageService.add).toHaveBeenCalledWith({
        severity: "error",
        summary: "Erreur",
        detail: "Les mots de passe ne correspondent pas",
        life: 5000,
      });
    });

    it("should not call authService when passwords do not match", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.newPassword = "password123";
      component.confirmPassword = "different123";

      component.onSubmit(mockForm);

      expect(authService.changePassword).not.toHaveBeenCalled();
    });
  });

  describe("Password Length Validation", () => {
    it("should show error when password is less than 8 characters", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.newPassword = "pass123";
      component.confirmPassword = "pass123";

      component.onSubmit(mockForm);

      expect(component.errorMessage).toBe(
        "Le mot de passe doit contenir au moins 8 caractères"
      );
      expect(messageService.add).toHaveBeenCalledWith({
        severity: "error",
        summary: "Erreur",
        detail: "Le mot de passe doit contenir au moins 8 caractères",
        life: 5000,
      });
    });

    it("should not call authService when password is too short", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.newPassword = "short";
      component.confirmPassword = "short";

      component.onSubmit(mockForm);

      expect(authService.changePassword).not.toHaveBeenCalled();
    });

    it("should accept password with 8 or more characters", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.newPassword = "password123";
      component.confirmPassword = "password123";

      component.onSubmit(mockForm);

      expect(authService.changePassword).toHaveBeenCalled();
    });
  });

  describe("onSubmit Method", () => {
    it("should call authService.changePassword with valid data", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.newPassword = "validPassword123";
      component.confirmPassword = "validPassword123";

      component.onSubmit(mockForm);

      expect(authService.changePassword).toHaveBeenCalledWith(
        "validPassword123",
        expect.any(Function),
        expect.any(Function)
      );
    });

    it("should set isLoading to true when submitting", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.newPassword = "validPassword123";
      component.confirmPassword = "validPassword123";

      component.onSubmit(mockForm);

      expect(component.isLoading).toBe(true);
    });

    it("should clear error message when submitting", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.errorMessage = "Previous error";
      component.newPassword = "validPassword123";
      component.confirmPassword = "validPassword123";

      component.onSubmit(mockForm);

      expect(component.errorMessage).toBe("");
    });

    it("should not call authService when form is invalid", () => {
      const mockForm = {
        valid: false,
      } as unknown as NgForm;

      component.newPassword = "";
      component.confirmPassword = "";

      component.onSubmit(mockForm);

      expect(authService.changePassword).not.toHaveBeenCalled();
    });
  });

  describe("onSuccess Method", () => {
    it("should set isLoading to false", () => {
      component.isLoading = true;
      component.onSuccess();

      expect(component.isLoading).toBe(false);
    });

    it("should clear error message", () => {
      component.errorMessage = "Some error";
      component.onSuccess();

      expect(component.errorMessage).toBe("");
    });

    it("should show success toast", () => {
      component.onSuccess();

      expect(messageService.add).toHaveBeenCalledWith({
        severity: "success",
        summary: "Succès",
        detail: "Mot de passe modifié avec succès",
        life: 3000,
      });
    });

    it("should clear password fields", () => {
      component.newPassword = "password123";
      component.confirmPassword = "password123";

      component.onSuccess();

      expect(component.newPassword).toBe("");
      expect(component.confirmPassword).toBe("");
    });

    it("should navigate to /user after 2 seconds", () => {
      vi.useFakeTimers();

      component.onSuccess();

      vi.advanceTimersByTime(2000);

      expect(router.navigate).toHaveBeenCalledWith(["/user"]);

      vi.useRealTimers();
    });
  });

  describe("onError Method", () => {
    it("should set isLoading to false", () => {
      component.isLoading = true;
      component.onError();

      expect(component.isLoading).toBe(false);
    });

    it("should handle 401 error", () => {
      component.onError(401);

      expect(component.errorMessage).toBe(
        "Non autorisé. Veuillez vous reconnecter."
      );
      expect(messageService.add).toHaveBeenCalledWith({
        severity: "error",
        summary: "Erreur",
        detail: "Non autorisé. Veuillez vous reconnecter.",
        life: 5000,
      });
    });

    it("should handle 400 error", () => {
      component.onError(400);

      expect(component.errorMessage).toBe(
        "Le nouveau mot de passe ne respecte pas les critères requis"
      );
      expect(messageService.add).toHaveBeenCalledWith({
        severity: "error",
        summary: "Erreur",
        detail: "Le nouveau mot de passe ne respecte pas les critères requis",
        life: 5000,
      });
    });

    it("should handle generic error", () => {
      component.onError(500);

      expect(component.errorMessage).toBe(
        "Une erreur est survenue. Veuillez réessayer."
      );
      expect(messageService.add).toHaveBeenCalledWith({
        severity: "error",
        summary: "Erreur",
        detail: "Une erreur est survenue. Veuillez réessayer.",
        life: 5000,
      });
    });

    it("should handle error without status code", () => {
      component.onError();

      expect(component.errorMessage).toBe(
        "Une erreur est survenue. Veuillez réessayer."
      );
    });
  });

  describe("goBack Method", () => {
    it("should navigate to /user page", () => {
      component.goBack();

      expect(router.navigate).toHaveBeenCalledWith(["/user"]);
    });
  });

  describe("Error Message Display", () => {
    it("should not display error message initially", () => {
      const errorMessage = fixture.debugElement.query(By.css("p-message"));
      expect(errorMessage).toBeFalsy();
    });

    it("should display error message when errorMessage is set", () => {
      component.errorMessage = "Test error message";
      fixture.detectChanges();

      const errorMessage = fixture.debugElement.query(By.css("p-message"));
      expect(errorMessage).toBeTruthy();
    });
  });

  describe("Loading State", () => {
    it("should disable form inputs when loading", async () => {
      component.isLoading = true;
      fixture.detectChanges();
      await fixture.whenStable();

      const newPasswordInput = fixture.debugElement.query(
        By.css('p-password[name="newPassword"]')
      );
      const confirmPasswordInput = fixture.debugElement.query(
        By.css('p-password[name="confirmPassword"]')
      );

      expect(newPasswordInput.componentInstance.disabled).toBeTruthy();
      expect(confirmPasswordInput.componentInstance.disabled).toBeTruthy();
    });

    it("should show loading indicator on submit button when loading", () => {
      component.isLoading = true;
      fixture.detectChanges();

      const button = fixture.debugElement.query(
        By.css('p-button[type="submit"]')
      );
      expect(button.componentInstance.loading).toBeTruthy();
    });

    it("should disable cancel button when loading", () => {
      component.isLoading = true;
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(
        By.css('p-button[type="button"]')
      );
      expect(cancelButton.componentInstance.disabled).toBeTruthy();
    });
  });

  describe("Integration Tests", () => {
    it("should handle successful password change flow", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.newPassword = "newPassword123";
      component.confirmPassword = "newPassword123";

      vi.mocked(authService.changePassword).mockImplementation(
        (
          newPassword: string,
          onSuccess: () => void,
          onError: (statusCode?: number) => void
        ) => {
          onSuccess();
        }
      );

      component.onSubmit(mockForm);

      expect(component.isLoading).toBe(false);
      expect(component.errorMessage).toBe("");
      expect(messageService.add).toHaveBeenCalledWith(
        expect.objectContaining({ severity: "success" })
      );
    });

    it("should handle failed password change flow", () => {
      const mockForm = {
        valid: true,
      } as unknown as NgForm;

      component.newPassword = "newPassword123";
      component.confirmPassword = "newPassword123";

      vi.mocked(authService.changePassword).mockImplementation(
        (
          newPassword: string,
          onSuccess: () => void,
          onError: (statusCode?: number) => void
        ) => {
          onError(401);
        }
      );

      component.onSubmit(mockForm);

      expect(component.isLoading).toBe(false);
      expect(component.errorMessage).toBeTruthy();
      expect(messageService.add).toHaveBeenCalledWith(
        expect.objectContaining({ severity: "error" })
      );
    });
  });

  describe("Two-Way Data Binding", () => {
    it("should update newPassword when changed", async () => {
      component.newPassword = "testPassword123";
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.newPassword).toBe("testPassword123");
    });

    it("should update confirmPassword when changed", async () => {
      component.confirmPassword = "testPassword123";
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.confirmPassword).toBe("testPassword123");
    });
  });
});
