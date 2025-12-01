import { TestBed } from "@angular/core/testing";
import {
  HttpClientTestingModule,
  HttpTestingController,
} from "@angular/common/http/testing";
import { Router } from "@angular/router";
import { vi } from "vitest";

import { AuthService } from "./auth-service";
import { LoginRequestDto } from "../dto/login-dto/login-request-dto";
import { LoginReplyDto } from "../dto/login-dto/login-reply-dto";

describe("AuthService (sessionStorage behavior + login)", () => {
  const TOKEN_KEY = "ANASELB";
  const routerSpy = { navigate: vi.fn() };

  function createFreshService(): AuthService {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: Router, useValue: routerSpy }],
    });
    return TestBed.inject(AuthService);
  }

  afterEach(() => {
    sessionStorage.clear();
    routerSpy.navigate.mockClear();
    try {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({});
    } catch {
      // ignore
    }
  });

  it("should be authenticated when token exists before construction", () => {
    sessionStorage.setItem(TOKEN_KEY, "token-123");
    const svc = createFreshService();
    expect(svc).toBeTruthy();
    expect(svc.authenticated()).toBe(true);
    expect(svc.getToken()).toBe("token-123");
  });

  it("should not be authenticated when no token exists", () => {
    sessionStorage.removeItem(TOKEN_KEY);
    const svc = createFreshService();
    expect(svc.authenticated()).toBe(false);
    expect(svc.getToken()).toBeNull();
  });

  it("login should POST to /api/v1/login and store token, navigate and call onSuccess", () => {
    const svc = createFreshService();
    const httpMock = TestBed.inject(HttpTestingController);
    const credentials = {
      username: "user",
      password: "pass",
    } as LoginRequestDto;
    const mockedReply = {
      id: 1,
      name: "ensias",
      fname: "bounabat",
      role: "USER", // redd l baal waa9ila spring kayretourner number
      token: "lherba",
    } as LoginReplyDto;

    const onSuccess = vi.fn();
    const onError = vi.fn();
    svc.login(credentials, "/home", onSuccess, onError);
    const req = httpMock.expectOne("/api/v1/login");
    expect(req.request.method).toBe("POST");
    req.flush(mockedReply);
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe("lherba");
    expect(svc.authenticated()).toBeTruthy();
    expect(routerSpy.navigate).toHaveBeenCalledWith(["/home"]);
    expect(onSuccess).toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    httpMock.verify();
  });

  it("login should call onError when server returns null and not store token", () => {
    const svc = createFreshService();
    const httpMock = TestBed.inject(HttpTestingController);
    const onSuccess = vi.fn();
    const onError = vi.fn();
    svc.login({} as any, "/home", onSuccess, onError);
    const req = httpMock.expectOne("/api/v1/login");
    expect(req.request.method).toBe("POST");
    req.flush(null);

    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(svc.authenticated()).toBe(false);
    expect(onError).toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();

    httpMock.verify();
  });
});
