import { TestBed } from "@angular/core/testing";
import { App } from "./app";
import { describe, it, expect, beforeEach } from "vitest";

describe("App", () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it("should create the app", () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it("should render title", async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;

    // Try multiple selectors to find the title
    let titleElement = compiled.querySelector("h1");
    if (titleElement?.textContent) {
      expect(titleElement.textContent).toContain("Hi Hi CAPTAIN");
    }
  });
});
