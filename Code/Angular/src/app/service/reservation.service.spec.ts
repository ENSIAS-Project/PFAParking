import { ComponentFixture, TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { ReservationComponent } from "./reservation";
import { ReservationService } from "../../../service/reservation.service";
import { MessageService } from "primeng/api";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { of, throwError } from "rxjs";
import { Parking } from "../../../models/parking.model";

describe("ReservationComponent", () => {
  let component: ReservationComponent;
  let fixture: ComponentFixture<ReservationComponent>;
  let reservationService: ReservationService;
  let messageService: MessageService;

  const mockParkings: Parking[] = [
    {
      id: 1,
      name: "Parking A",
      location: "Downtown",
      places: [
        { id: "uuid-1", spotNumber: 1, title: "A1", status: "available" },
        { id: "uuid-2", spotNumber: 2, title: "A2", status: "reserved" },
      ],
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationComponent, HttpClientTestingModule],
      providers: [ReservationService, MessageService],
    }).compileComponents();

    fixture = TestBed.createComponent(ReservationComponent);
    component = fixture.componentInstance;
    reservationService = TestBed.inject(ReservationService);
    messageService = TestBed.inject(MessageService);
  });

  describe("ngOnInit", () => {
    it("should load parkings on init", () => {
      const loadParkingsSpy = vi.spyOn(component, "loadParkings");
      component.ngOnInit();
      expect(loadParkingsSpy).toHaveBeenCalled();
    });
  });

  describe("loadParkings", () => {
    it("should fetch and display parkings", () => {
      return new Promise<void>((resolve) => {
        vi.spyOn(reservationService, "getParkings").mockReturnValue(
          of(mockParkings)
        );

        component.loadParkings();

        setTimeout(() => {
          expect(component.parkings.length).toBe(1);
          expect(component.parkings[0].name).toBe("Parking A");
          expect(component.isLoading).toBe(false);
          resolve();
        }, 100);
      });
    });

    it("should handle 401 error", () => {
      return new Promise<void>((resolve) => {
        const error = { status: 401, message: "Unauthorized" };
        vi.spyOn(reservationService, "getParkings").mockReturnValue(
          throwError(() => error)
        );

        const messageServiceSpy = vi.spyOn(messageService, "add");
        component.loadParkings();

        setTimeout(() => {
          expect(messageServiceSpy).toHaveBeenCalled();
          const callArgs = messageServiceSpy.mock.calls[0][0];
          expect(callArgs.detail).toContain("Session expirée");
          resolve();
        }, 100);
      });
    });

    it("should handle server error", () => {
      return new Promise<void>((resolve) => {
        const error = { status: 0, message: "Network error" };
        vi.spyOn(reservationService, "getParkings").mockReturnValue(
          throwError(() => error)
        );

        const messageServiceSpy = vi.spyOn(messageService, "add");
        component.loadParkings();

        setTimeout(() => {
          expect(messageServiceSpy).toHaveBeenCalled();
          const callArgs = messageServiceSpy.mock.calls[0][0];
          expect(callArgs.detail).toContain(
            "Impossible de contacter le serveur"
          );
          resolve();
        }, 100);
      });
    });
  });

  describe("onPlaceClick", () => {
    it("should open dialog for available place", () => {
      const availablePlace = mockParkings[0].places[0];
      const parking = mockParkings[0];

      component.onPlaceClick(availablePlace, parking);

      expect(component.selectedPlace).toBe(availablePlace);
      expect(component.selectedParking).toBe(parking);
      expect(component.isDialogVisible).toBe(true);
      expect(component.reservationType).toBeNull();
    });

    it("should show warning for unavailable place", () => {
      const unavailablePlace = mockParkings[0].places[1];
      const parking = mockParkings[0];

      const messageServiceSpy = vi.spyOn(messageService, "add");
      component.onPlaceClick(unavailablePlace, parking);

      expect(messageServiceSpy).toHaveBeenCalled();
      const callArgs = messageServiceSpy.mock.calls[0][0];
      expect(callArgs.detail).toContain("non disponible");
      expect(component.isDialogVisible).toBe(false);
    });
  });

  describe("onReservationTypeSelect", () => {
    it("should set reservation type to instant", () => {
      component.onReservationTypeSelect("instant");
      expect(component.reservationType).toBe("instant");
    });

    it("should set reservation type to later", () => {
      component.onReservationTypeSelect("later");
      expect(component.reservationType).toBe("later");
    });
  });

  describe("confirmReservation", () => {
    it("should not proceed without selected place", () => {
      component.selectedPlace = null;
      component.confirmReservation();
      // Should return early without errors
      expect(component.isLoading).toBe(false);
    });

    it("should warn if reservation type not selected", () => {
      component.selectedPlace = mockParkings[0].places[0];
      component.selectedParking = mockParkings[0];
      component.reservationType = null;

      const messageServiceSpy = vi.spyOn(messageService, "add");
      component.confirmReservation();

      expect(messageServiceSpy).toHaveBeenCalled();
      const callArgs = messageServiceSpy.mock.calls[0][0];
      expect(callArgs.detail).toContain("type de réservation");
    });

    it("should reserve place immediately", () => {
      return new Promise<void>((resolve) => {
        component.selectedPlace = mockParkings[0].places[0];
        component.selectedParking = mockParkings[0];
        component.reservationType = "instant";

        const mockReservation = {
          id: "res-123",
          dueDate: Date.now() + 3600000,
          qrcode: "QR123",
        };

        vi.spyOn(reservationService, "reservePlace").mockReturnValue(
          of(mockReservation)
        );

        const messageServiceSpy = vi.spyOn(messageService, "add");
        const loadParkingsSpy = vi.spyOn(component, "loadParkings");

        component.confirmReservation();

        setTimeout(() => {
          expect(messageServiceSpy).toHaveBeenCalled();
          const callArgs = messageServiceSpy.mock.calls[0][0];
          expect(callArgs.summary).toBe("Succès");
          expect(loadParkingsSpy).toHaveBeenCalled();
          expect(component.isDialogVisible).toBe(false);
          resolve();
        }, 100);
      });
    });
  });

  describe("getReservationTime", () => {
    it("should return current time for instant reservation", () => {
      component.reservationType = "instant";
      const before = Date.now();
      const time = component.getReservationTime();
      const after = Date.now();

      expect(time.getTime()).toBeGreaterThanOrEqual(before);
      expect(time.getTime()).toBeLessThanOrEqual(after);
    });

    it("should return future time for later reservation", () => {
      component.reservationType = "later";
      const before = Date.now();
      const time = component.getReservationTime();

      expect(time.getTime()).toBeGreaterThan(before + 4 * 60000); // At least 4 minutes later
    });
  });

  describe("getPlaceStatusClass", () => {
    it("should return correct class for available status", () => {
      const result = component.getPlaceStatusClass("available");
      expect(result).toContain("bg-green-500");
    });

    it("should return correct class for reserved status", () => {
      const result = component.getPlaceStatusClass("reserved");
      expect(result).toContain("bg-yellow-500");
    });

    it("should return correct class for unavailable status", () => {
      const result = component.getPlaceStatusClass("unavailable");
      expect(result).toContain("bg-red-500");
    });
  });

  describe("getPlaceStatusLabel", () => {
    it("should return correct label for available status", () => {
      const result = component.getPlaceStatusLabel("available");
      expect(result).toBe("Disponible");
    });

    it("should return correct label for reserved status", () => {
      const result = component.getPlaceStatusLabel("reserved");
      expect(result).toBe("Réservée");
    });

    it("should return correct label for unavailable status", () => {
      const result = component.getPlaceStatusLabel("unavailable");
      expect(result).toBe("Occupée");
    });
  });

  describe("getAvailablePlacesCount", () => {
    it("should count available places", () => {
      const count = component.getAvailablePlacesCount(mockParkings[0].places);
      expect(count).toBe(1); // Only A1 is available
    });
  });

  describe("getPlaceDisplayId", () => {
    it("should return full ID if starts with letter", () => {
      const result = component.getPlaceDisplayId("P1");
      expect(result).toBe("P1");
    });

    it("should return first 6 chars for long UUID", () => {
      const longId = "abcdefghijklmnop";
      const result = component.getPlaceDisplayId(longId);
      expect(result).toBe("abcdef");
    });

    it("should return full ID if short", () => {
      const shortId = "abc123";
      const result = component.getPlaceDisplayId(shortId);
      expect(result).toBe("abc123");
    });
  });

  describe("closeDialog", () => {
    it("should reset dialog state", () => {
      component.isDialogVisible = true;
      component.selectedPlace = mockParkings[0].places[0];
      component.selectedParking = mockParkings[0];
      component.reservationType = "instant";

      component.closeDialog();

      expect(component.isDialogVisible).toBe(false);
      expect(component.selectedPlace).toBeNull();
      expect(component.selectedParking).toBeNull();
      expect(component.reservationType).toBeNull();
    });
  });
});
