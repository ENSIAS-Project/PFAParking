import { ComponentFixture, TestBed } from "@angular/core/testing";
import { AccueilComponent } from "./accueil";
import { CommonModule } from "@angular/common";
import { TagModule } from "primeng/tag";
import { ButtonModule } from "primeng/button";
import { By } from "@angular/platform-browser";
import { vi } from "vitest";

describe("AccueilComponent", () => {
  let component: AccueilComponent;
  let fixture: ComponentFixture<AccueilComponent>;

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.restoreAllMocks();

    await TestBed.configureTestingModule({
      imports: [AccueilComponent, CommonModule, TagModule, ButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(AccueilComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  describe("Component Initialization", () => {
    it("should initialize with parkings array", () => {
      expect(component.parkings).toBeDefined();
      expect(Array.isArray(component.parkings)).toBe(true);
    });

    it("should initialize with userName", () => {
      expect(component.userName).toBeDefined();
      expect(typeof component.userName).toBe("string");
    });

    it("should load parking data on ngOnInit", () => {
      expect(component.parkings).toBeDefined();
      expect(component.parkings.length).toBe(4);
    });

    it("should retrieve userName from localStorage on ngOnInit", async () => {
      const testUserName = "Jean Dupont";
      const getItemSpy = vi
        .spyOn(Storage.prototype, "getItem")
        .mockReturnValue(testUserName);

      const testFixture = TestBed.createComponent(AccueilComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();
      await testFixture.whenStable();

      expect(getItemSpy).toHaveBeenCalledWith("userName");
      expect(testComponent.userName).toBe(testUserName);

      getItemSpy.mockRestore();
      testFixture.destroy();
    });

    it("should use default userName if localStorage returns null", async () => {
      const getItemSpy = vi
        .spyOn(Storage.prototype, "getItem")
        .mockReturnValue(null);

      const testFixture = TestBed.createComponent(AccueilComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();
      await testFixture.whenStable();

      expect(testComponent.userName).toBe("Utilisateur");

      getItemSpy.mockRestore();
      testFixture.destroy();
    });

    it("should handle localStorage errors gracefully", async () => {
      const getItemSpy = vi
        .spyOn(Storage.prototype, "getItem")
        .mockImplementation(() => {
          throw new Error("localStorage not available");
        });

      let testFixture: ComponentFixture<AccueilComponent> | undefined;
      let testComponent: AccueilComponent | undefined;

      expect(() => {
        testFixture = TestBed.createComponent(AccueilComponent);
        testComponent = testFixture.componentInstance;
        testFixture.detectChanges();
      }).not.toThrow();

      expect(testFixture).toBeDefined();
      expect(testComponent).toBeDefined();

      if (testFixture && testComponent) {
        await testFixture.whenStable();
        expect(testComponent.userName).toBe("Utilisateur");
        testFixture.destroy();
      }

      getItemSpy.mockRestore();
    });
  });

  describe("Parking Data Structure", () => {
    it("should have exactly 4 parkings", () => {
      expect(component.parkings.length).toBe(4);
    });

    it("should have Parking Principal with correct data", () => {
      const parkingPrincipal = component.parkings[0];
      expect(parkingPrincipal.name).toBe("Parking Principal");
      expect(parkingPrincipal.location).toBe("Bâtiment A - Rez-de-chaussée");
      expect(parkingPrincipal.status).toBe("operationnel");
      expect(parkingPrincipal.statusColor).toBe("success");
      expect(parkingPrincipal.totalSpaces).toBe(150);
      expect(parkingPrincipal.description).toBeDefined();
    });

    it("should have Parking Visiteurs with correct data", () => {
      const parkingVisiteurs = component.parkings[1];
      expect(parkingVisiteurs.name).toBe("Parking Visiteurs");
      expect(parkingVisiteurs.location).toBe("Bâtiment B - Niveau -1");
      expect(parkingVisiteurs.status).toBe("operationnel");
      expect(parkingVisiteurs.statusColor).toBe("success");
    });

    it("should have Parking Sous-sol in maintenance", () => {
      const parkingSousSol = component.parkings[2];
      expect(parkingSousSol.name).toBe("Parking Sous-sol");
      expect(parkingSousSol.status).toBe("maintenance");
      expect(parkingSousSol.statusColor).toBe("warn");
      expect(parkingSousSol.statusIcon).toBe("pi-exclamation-triangle");
    });

    it("should have Parking Extérieur out of service", () => {
      const parkingExterieur = component.parkings[3];
      expect(parkingExterieur.name).toBe("Parking Extérieur");
      expect(parkingExterieur.status).toBe("hors-service");
      expect(parkingExterieur.statusColor).toBe("danger");
      expect(parkingExterieur.statusIcon).toBe("pi-times-circle");
    });

    it("all parkings should have descriptions", () => {
      component.parkings.forEach((parking) => {
        expect(parking.description).toBeDefined();
        expect(typeof parking.description).toBe("string");
        expect(parking.description.length).toBeGreaterThan(0);
      });
    });

    it("all parkings should have entrances defined", () => {
      component.parkings.forEach((parking) => {
        expect(parking.entrances).toBeDefined();
        expect(parking.entrances.length).toBeGreaterThan(0);
        expect(Array.isArray(parking.entrances)).toBe(true);
      });
    });

    it("all parkings should have exits defined", () => {
      component.parkings.forEach((parking) => {
        expect(parking.exits).toBeDefined();
        expect(parking.exits.length).toBeGreaterThan(0);
        expect(Array.isArray(parking.exits)).toBe(true);
      });
    });

    it("all parkings should have totalSpaces greater than 0", () => {
      component.parkings.forEach((parking) => {
        expect(parking.totalSpaces).toBeGreaterThan(0);
      });
    });

    it("all parkings should have valid IDs", () => {
      component.parkings.forEach((parking) => {
        expect(parking.id).toBeDefined();
        expect(typeof parking.id).toBe("number");
        expect(parking.id).toBeGreaterThan(0);
      });
    });
  });

  describe("getStatusLabel Method", () => {
    it('should return "Opérationnel" for operationnel status', () => {
      expect(component.getStatusLabel("operationnel")).toBe("Opérationnel");
    });

    it('should return "En Maintenance" for maintenance status', () => {
      expect(component.getStatusLabel("maintenance")).toBe("En Maintenance");
    });

    it('should return "Hors Service" for hors-service status', () => {
      expect(component.getStatusLabel("hors-service")).toBe("Hors Service");
    });

    it("should return the status as-is for unknown status", () => {
      expect(component.getStatusLabel("unknown")).toBe("unknown");
    });

    it("should handle empty string", () => {
      expect(component.getStatusLabel("")).toBe("");
    });
  });

  describe("Template Rendering", () => {
    it("should render the dashboard container", () => {
      const container = fixture.debugElement.query(
        By.css(".dashboard-container")
      );
      expect(container).toBeTruthy();
    });

    it("should render the welcome banner", () => {
      const banner = fixture.debugElement.query(By.css(".welcome-banner"));
      expect(banner).toBeTruthy();
    });

    it("should display userName in welcome banner", async () => {
      component.userName = "Marie Martin";
      fixture.detectChanges();
      await fixture.whenStable();

      const banner = fixture.debugElement.query(By.css(".welcome-banner h1"));
      expect(banner.nativeElement.textContent).toContain("Marie Martin");
    });

    it("should render application info section", () => {
      const appInfo = fixture.debugElement.query(By.css(".application-info"));
      expect(appInfo).toBeTruthy();
    });

    it("should render two reservation method cards", () => {
      const methods = fixture.debugElement.queryAll(By.css(".method-card"));
      expect(methods.length).toBe(2);
    });

    it('should display "Réservation Instantanée" method', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain("Réservation Instantanée");
    });

    it('should display "Réservation Anticipée" method', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain("Réservation Anticipée");
    });

    it("should render correct number of parking cards", () => {
      const cards = fixture.debugElement.queryAll(
        By.css(".parking-card-simple")
      );
      expect(cards.length).toBe(4);
    });

    it("should render footer info section", () => {
      const footer = fixture.debugElement.query(By.css(".footer-info"));
      expect(footer).toBeTruthy();
    });

    it("should display page title in banner", () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain("Bienvenue");
    });
  });

  describe("Parking Cards Rendering", () => {
    it("should display all parking names", () => {
      const parkingNames = [
        "Parking Principal",
        "Parking Visiteurs",
        "Parking Sous-sol",
        "Parking Extérieur",
      ];
      const compiled = fixture.nativeElement as HTMLElement;

      parkingNames.forEach((name) => {
        expect(compiled.textContent).toContain(name);
      });
    });

    it("should display all parking locations", () => {
      const locations = [
        "Bâtiment A - Rez-de-chaussée",
        "Bâtiment B - Niveau -1",
        "Bâtiment C - Niveaux -2 et -3",
        "Zone Est - Extérieur",
      ];
      const compiled = fixture.nativeElement as HTMLElement;

      locations.forEach((location) => {
        expect(compiled.textContent).toContain(location);
      });
    });

    it("should display all parking descriptions", () => {
      const compiled = fixture.nativeElement as HTMLElement;

      component.parkings.forEach((parking) => {
        expect(compiled.textContent).toContain(parking.description);
      });
    });

    it("should render status tags for each parking", () => {
      const statusTags = fixture.debugElement.queryAll(By.css("p-tag"));
      expect(statusTags.length).toBeGreaterThanOrEqual(4);
    });

    it("should display capacity information", () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain("Capacité totale");
      expect(compiled.textContent).toContain("places");
    });

    it("should display entrance and exit counts", () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain("Entrées");
      expect(compiled.textContent).toContain("Sorties");
      expect(compiled.textContent).toContain("point(s)");
    });
  });

  describe("Button States", () => {
    it('should render "Voir les détails" buttons', () => {
      const buttons = fixture.debugElement.queryAll(By.css("p-button"));
      expect(buttons.length).toBeGreaterThanOrEqual(4);
    });

    it('should disable "Voir les détails" button for out-of-service parking', () => {
      const buttons = fixture.debugElement.queryAll(By.css("p-button"));
      const parkingButtons = buttons.filter((btn) =>
        btn.nativeElement.textContent?.includes("Voir les détails")
      );

      const lastButton = parkingButtons[parkingButtons.length - 1];
      expect(lastButton.componentInstance.disabled).toBe(true);
    });

    it('should enable "Voir les détails" button for operational parking', () => {
      const buttons = fixture.debugElement.queryAll(By.css("p-button"));
      const parkingButtons = buttons.filter((btn) =>
        btn.nativeElement.textContent?.includes("Voir les détails")
      );

      const firstButton = parkingButtons[0];
      expect(firstButton.componentInstance.disabled).toBe(false);
    });
  });

  describe("Data Integration", () => {
    it("should display correct capacity for each parking", () => {
      const compiled = fixture.nativeElement as HTMLElement;

      component.parkings.forEach((parking) => {
        expect(compiled.textContent).toContain(parking.totalSpaces.toString());
      });
    });

    it("should display entrance counts", () => {
      const compiled = fixture.nativeElement as HTMLElement;

      component.parkings.forEach((parking) => {
        expect(compiled.textContent).toContain(
          parking.entrances.length.toString()
        );
      });
    });

    it("should display exit counts", () => {
      const compiled = fixture.nativeElement as HTMLElement;

      component.parkings.forEach((parking) => {
        expect(compiled.textContent).toContain(parking.exits.length.toString());
      });
    });
  });

  describe("Responsive Behavior", () => {
    it("should render grid layout", () => {
      const grid = fixture.debugElement.query(By.css(".parking-grid"));
      expect(grid).toBeTruthy();
    });

    it("should have proper grid classes", () => {
      const grid = fixture.debugElement.query(By.css(".parking-grid"));
      const classes = grid.nativeElement.className;

      expect(classes).toContain("grid");
    });

    it("should have responsive grid columns classes", () => {
      const grid = fixture.debugElement.query(By.css(".parking-grid"));
      const classes = grid.nativeElement.className;

      expect(classes).toContain("lg:grid-cols-3");
    });
  });

  describe("Performance Tests", () => {
    it("should load parking data quickly", () => {
      const startTime = performance.now();
      component.loadParkingData();
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(100);
    });

    it("should handle multiple loadParkingData calls", () => {
      const initialLength = component.parkings.length;

      component.loadParkingData();
      component.loadParkingData();
      component.loadParkingData();

      expect(component.parkings.length).toBe(initialLength);
    });
  });

  describe("Status Color Mapping", () => {
    it("should map success status color for operational parking", () => {
      const operationalParking = component.parkings.find(
        (p) => p.status === "operationnel"
      );
      expect(operationalParking?.statusColor).toBe("success");
    });

    it("should map warn status color for maintenance parking", () => {
      const maintenanceParking = component.parkings.find(
        (p) => p.status === "maintenance"
      );
      expect(maintenanceParking?.statusColor).toBe("warn");
    });

    it("should map danger status color for out-of-service parking", () => {
      const outOfServiceParking = component.parkings.find(
        (p) => p.status === "hors-service"
      );
      expect(outOfServiceParking?.statusColor).toBe("danger");
    });
  });

  describe("Icon Mapping", () => {
    it("should use check-circle icon for operational status", () => {
      const operationalParking = component.parkings.find(
        (p) => p.status === "operationnel"
      );
      expect(operationalParking?.statusIcon).toBe("pi-check-circle");
    });

    it("should use exclamation-triangle icon for maintenance status", () => {
      const maintenanceParking = component.parkings.find(
        (p) => p.status === "maintenance"
      );
      expect(maintenanceParking?.statusIcon).toBe("pi-exclamation-triangle");
    });

    it("should use times-circle icon for out-of-service status", () => {
      const outOfServiceParking = component.parkings.find(
        (p) => p.status === "hors-service"
      );
      expect(outOfServiceParking?.statusIcon).toBe("pi-times-circle");
    });
  });

  describe("Card Header Styling", () => {
    it("should apply correct background class for operational parking", () => {
      const cards = fixture.debugElement.queryAll(By.css(".card-header"));
      const operationalCard = cards[0];

      expect(operationalCard.nativeElement.className).toContain(
        "from-green-50"
      );
      expect(operationalCard.nativeElement.className).toContain(
        "border-green-500"
      );
    });

    it("should apply correct background class for maintenance parking", () => {
      const cards = fixture.debugElement.queryAll(By.css(".card-header"));
      const maintenanceCard = cards[2];

      expect(maintenanceCard.nativeElement.className).toContain(
        "from-orange-50"
      );
      expect(maintenanceCard.nativeElement.className).toContain(
        "border-orange-500"
      );
    });

    it("should apply correct background class for out-of-service parking", () => {
      const cards = fixture.debugElement.queryAll(By.css(".card-header"));
      const outOfServiceCard = cards[3];

      expect(outOfServiceCard.nativeElement.className).toContain("from-red-50");
      expect(outOfServiceCard.nativeElement.className).toContain(
        "border-red-500"
      );
    });
  });
});
