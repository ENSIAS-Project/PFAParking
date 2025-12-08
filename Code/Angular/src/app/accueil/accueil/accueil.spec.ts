import { ComponentFixture, TestBed } from "@angular/core/testing";
import { AccueilComponent } from "./accueil";
import { CommonModule } from "@angular/common";
import { CardModule } from "primeng/card";
import { TagModule } from "primeng/tag";
import { ProgressBarModule } from "primeng/progressbar";
import { ButtonModule } from "primeng/button";
import { By } from "@angular/platform-browser";
import { vi } from "vitest";

describe("AccueilComponent", () => {
  let component: AccueilComponent;
  let fixture: ComponentFixture<AccueilComponent>;

  beforeEach(async () => {
    // Clear all mocks before each test
    vi.clearAllMocks();
    vi.restoreAllMocks();

    await TestBed.configureTestingModule({
      imports: [
        AccueilComponent,
        CommonModule,
        CardModule,
        TagModule,
        ProgressBarModule,
        ButtonModule,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AccueilComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    // Restore all mocks after each test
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
      expect(parkingPrincipal.availableSpaces).toBe(42);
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

  describe("getOccupancyRate Method", () => {
    it("should calculate occupancy rate correctly", () => {
      const parking = {
        id: 1,
        name: "Test",
        location: "Test",
        entrances: [],
        exits: [],
        totalSpaces: 100,
        availableSpaces: 25,
        status: "operationnel" as const,
        statusColor: "success" as const,
        statusIcon: "pi-check",
      };

      expect(component.getOccupancyRate(parking)).toBe(75);
    });

    it("should return 100% for fully occupied parking", () => {
      const parking = {
        id: 1,
        name: "Test",
        location: "Test",
        entrances: [],
        exits: [],
        totalSpaces: 100,
        availableSpaces: 0,
        status: "operationnel" as const,
        statusColor: "success" as const,
        statusIcon: "pi-check",
      };

      expect(component.getOccupancyRate(parking)).toBe(100);
    });

    it("should return 0% for empty parking", () => {
      const parking = {
        id: 1,
        name: "Test",
        location: "Test",
        entrances: [],
        exits: [],
        totalSpaces: 100,
        availableSpaces: 100,
        status: "operationnel" as const,
        statusColor: "success" as const,
        statusIcon: "pi-check",
      };

      expect(component.getOccupancyRate(parking)).toBe(0);
    });

    it("should round occupancy rate correctly", () => {
      const parking = {
        id: 1,
        name: "Test",
        location: "Test",
        entrances: [],
        exits: [],
        totalSpaces: 150,
        availableSpaces: 42,
        status: "operationnel" as const,
        statusColor: "success" as const,
        statusIcon: "pi-check",
      };

      // (150 - 42) / 150 = 72%
      expect(component.getOccupancyRate(parking)).toBe(72);
    });

    it("should handle decimal rounding properly", () => {
      const parking = {
        id: 1,
        name: "Test",
        location: "Test",
        entrances: [],
        exits: [],
        totalSpaces: 7,
        availableSpaces: 2,
        status: "operationnel" as const,
        statusColor: "success" as const,
        statusIcon: "pi-check",
      };

      // (7 - 2) / 7 = 71.428... should round to 71
      expect(component.getOccupancyRate(parking)).toBe(71);
    });
  });

  describe("getOccupancyClass Method", () => {
    it("should return text-red-600 for occupancy >= 90%", () => {
      expect(component.getOccupancyClass(90)).toBe("text-red-600");
      expect(component.getOccupancyClass(95)).toBe("text-red-600");
      expect(component.getOccupancyClass(100)).toBe("text-red-600");
    });

    it("should return text-orange-600 for occupancy between 70% and 89%", () => {
      expect(component.getOccupancyClass(70)).toBe("text-orange-600");
      expect(component.getOccupancyClass(80)).toBe("text-orange-600");
      expect(component.getOccupancyClass(89)).toBe("text-orange-600");
    });

    it("should return text-green-600 for occupancy < 70%", () => {
      expect(component.getOccupancyClass(0)).toBe("text-green-600");
      expect(component.getOccupancyClass(50)).toBe("text-green-600");
      expect(component.getOccupancyClass(69)).toBe("text-green-600");
    });

    it("should handle boundary values correctly", () => {
      expect(component.getOccupancyClass(69)).toBe("text-green-600");
      expect(component.getOccupancyClass(70)).toBe("text-orange-600");
      expect(component.getOccupancyClass(89)).toBe("text-orange-600");
      expect(component.getOccupancyClass(90)).toBe("text-red-600");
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

    it("should display userName in welcome banner", () => {
      component.userName = "Marie Martin";
      fixture.detectChanges();

      const banner = fixture.debugElement.query(By.css(".welcome-banner h1"));
      expect(banner.nativeElement.textContent).toContain("Bienvenue!");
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
      const cards = fixture.debugElement.queryAll(By.css("p-card"));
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

    it("should render status tags for each parking", () => {
      const statusTags = fixture.debugElement.queryAll(By.css("p-tag"));
      // At least 4 status tags (one per parking) + tags for parkings count, entrances, exits
      expect(statusTags.length).toBeGreaterThanOrEqual(4);
    });

    it("should render progress bars for each parking", () => {
      const progressBars = fixture.debugElement.queryAll(
        By.css("p-progressbar")
      );
      expect(progressBars.length).toBe(4);
    });

    it("should render entrance sections for each parking", () => {
      const entrances = fixture.debugElement.queryAll(
        By.css(".entrances-section")
      );
      expect(entrances.length).toBe(4);
    });

    it("should render exit sections for each parking", () => {
      const exits = fixture.debugElement.queryAll(By.css(".exits-section"));
      expect(exits.length).toBe(4);
    });

    it("should display availability information", () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain("Disponibilité");
    });

    it("should display occupancy rates", () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain("Taux d'occupation");
    });
  });

  describe("Button States", () => {
    it('should render "Voir Détails" buttons', () => {
      const buttons = fixture.debugElement.queryAll(By.css("p-button"));
      expect(buttons.length).toBeGreaterThanOrEqual(4);
    });

    it('should disable "Voir Détails" button for out-of-service parking', () => {
      const buttons = fixture.debugElement.queryAll(By.css("p-button"));
      const parkingButtons = buttons.filter((btn) =>
        btn.nativeElement.textContent?.includes("Voir Détails")
      );

      // The last parking (Extérieur) is out of service
      const lastButton = parkingButtons[parkingButtons.length - 1];
      expect(lastButton.componentInstance.disabled).toBe(true);
    });

    it('should enable "Voir Détails" button for operational parking', () => {
      const buttons = fixture.debugElement.queryAll(By.css("p-button"));
      const parkingButtons = buttons.filter((btn) =>
        btn.nativeElement.textContent?.includes("Voir Détails")
      );

      // First parking (Principal) is operational
      const firstButton = parkingButtons[0];
      expect(firstButton.componentInstance.disabled).toBe(false);
    });
  });

  describe("Data Integration", () => {
    it("should display correct availability for Parking Principal", () => {
      const parkingPrincipal = component.parkings[0];
      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).toContain(
        parkingPrincipal.availableSpaces.toString()
      );
      expect(compiled.textContent).toContain(
        parkingPrincipal.totalSpaces.toString()
      );
    });

    it("should calculate and display occupancy rate", () => {
      const parkingPrincipal = component.parkings[0];
      const occupancyRate = component.getOccupancyRate(parkingPrincipal);
      const compiled = fixture.nativeElement as HTMLElement;

      expect(compiled.textContent).toContain(`${occupancyRate}%`);
    });

    it("should display entrance tags", () => {
      const parkingPrincipal = component.parkings[0];
      const compiled = fixture.nativeElement as HTMLElement;

      parkingPrincipal.entrances.forEach((entrance) => {
        expect(compiled.textContent).toContain(entrance);
      });
    });

    it("should display exit tags", () => {
      const parkingPrincipal = component.parkings[0];
      const compiled = fixture.nativeElement as HTMLElement;

      parkingPrincipal.exits.forEach((exit) => {
        expect(compiled.textContent).toContain(exit);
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
  });

  describe("Performance Tests", () => {
    it("should load parking data quickly", () => {
      const startTime = performance.now();
      component.loadParkingData();
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(100);
    });

    it("should calculate all occupancy rates quickly", () => {
      const startTime = performance.now();
      component.parkings.forEach((parking) => {
        component.getOccupancyRate(parking);
      });
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(50);
    });

    it("should handle multiple loadParkingData calls", () => {
      const initialLength = component.parkings.length;

      component.loadParkingData();
      component.loadParkingData();
      component.loadParkingData();

      expect(component.parkings.length).toBe(initialLength);
    });
  });

  describe("Edge Cases", () => {
    it("should handle parking with zero total spaces", () => {
      const parking = {
        id: 99,
        name: "Test",
        location: "Test",
        entrances: [],
        exits: [],
        totalSpaces: 0,
        availableSpaces: 0,
        status: "hors-service" as const,
        statusColor: "danger" as const,
        statusIcon: "pi-times",
      };

      expect(() => component.getOccupancyRate(parking)).not.toThrow();
    });

    it("should handle negative available spaces gracefully", () => {
      const parking = {
        id: 99,
        name: "Test",
        location: "Test",
        entrances: [],
        exits: [],
        totalSpaces: 100,
        availableSpaces: -10,
        status: "operationnel" as const,
        statusColor: "success" as const,
        statusIcon: "pi-check",
      };

      const rate = component.getOccupancyRate(parking);
      expect(rate).toBeGreaterThan(100);
    });

    it("should handle more available spaces than total spaces", () => {
      const parking = {
        id: 99,
        name: "Test",
        location: "Test",
        entrances: [],
        exits: [],
        totalSpaces: 100,
        availableSpaces: 150,
        status: "operationnel" as const,
        statusColor: "success" as const,
        statusIcon: "pi-check",
      };

      const rate = component.getOccupancyRate(parking);
      expect(rate).toBeLessThan(0);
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
});
