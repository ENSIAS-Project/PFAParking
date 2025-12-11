import { ComponentFixture, TestBed } from "@angular/core/testing";
import { MessageService } from "primeng/api";
import { Router } from "@angular/router";
import { ChangeDetectorRef } from "@angular/core";
import { of, throwError, BehaviorSubject } from "rxjs";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { ReservationComponent } from "./reservation";
import { ReservationService } from "../../../service/reservation.service";
import {
  Parking,
  Place,
  ReservationDetails,
} from "../../../models/parking.model";
import { NO_ERRORS_SCHEMA } from "@angular/core";

describe("ReservationComponent", () => {
  let component: ReservationComponent;
  let fixture: ComponentFixture<ReservationComponent>;
  let reservationService: ReservationService;
  let messageService: MessageService;

  const mockParkings: Parking[] = [
    {
      id: 1,
      name: "Parking Central A",
      places: [
        { id: "uuid-1", spotNumber: 1, title: "A-1", status: "available" },
        { id: "uuid-2", spotNumber: 2, title: "A-2", status: "reserved" },
        { id: "uuid-3", spotNumber: 3, title: "A-3", status: "unavailable" },
      ],
    },
    {
      id: 2,
      name: "Parking South B",
      places: [
        { id: "uuid-4", spotNumber: 1, title: "B-1", status: "available" },
        { id: "uuid-5", spotNumber: 2, title: "B-2", status: "available" },
      ],
    },
  ];

  const mockReservationDetails: ReservationDetails = {
    id: "reservation-123",
    dueDate: Date.now() + 3600000,
    qrcode: "https://example.com/qr.png",
  };

  beforeEach(async () => {
    const mockMessageService = {
      add: vi.fn(),
      messageObserver: new BehaviorSubject(null),
      clearObserver: new BehaviorSubject(null),
      clear: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ReservationComponent],
      providers: [
        {
          provide: ReservationService,
          useValue: {
            getParkings: vi.fn().mockReturnValue(of(mockParkings)),
            reservePlace: vi.fn().mockReturnValue(of(mockReservationDetails)),
            reservePlaceLater: vi
              .fn()
              .mockReturnValue(of(mockReservationDetails)),
            activeReservation$: new BehaviorSubject<ReservationDetails | null>(
              null
            ),
          },
        },
        {
          provide: MessageService,
          useValue: mockMessageService,
        },
        {
          provide: Router,
          useValue: {
            navigate: vi.fn(),
          },
        },
        {
          provide: ChangeDetectorRef,
          useValue: {
            detectChanges: vi.fn(),
          },
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(ReservationComponent, {
        remove: { providers: [MessageService] },
        add: {
          providers: [
            { provide: MessageService, useValue: mockMessageService },
          ],
        },
      })
      .compileComponents();

    reservationService = TestBed.inject(ReservationService);
    messageService = TestBed.inject(MessageService);

    fixture = TestBed.createComponent(ReservationComponent);
    component = fixture.componentInstance;
  });

  describe("Component Initialization", () => {
    it("should create component", () => {
      expect(component).toBeTruthy();
    });

    it("should load parkings on init", () => {
      fixture.detectChanges();
      expect(reservationService.getParkings).toHaveBeenCalled();
      expect(component.parkings).toEqual(mockParkings);
    });
  });

  describe("loadParkings", () => {
    it("should load parkings successfully", async () => {
      component.loadParkings();
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(component.parkings).toEqual(mockParkings);
      expect(component.isLoading).toBe(false);
    });

    it("should handle 401 error", async () => {
      vi.spyOn(reservationService, "getParkings").mockReturnValue(
        throwError(() => ({ status: 401 }))
      );

      component.loadParkings();
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(component.isLoading).toBe(false);
      expect(messageService.add).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: "error",
          detail: "Session expirée. Veuillez vous reconnecter.",
        })
      );
    });

    it("should handle network error", async () => {
      vi.spyOn(reservationService, "getParkings").mockReturnValue(
        throwError(() => ({ status: 0 }))
      );

      component.loadParkings();
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(messageService.add).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: "error",
          detail:
            "Impossible de contacter le serveur. Vérifiez votre connexion.",
        })
      );
    });
  });

  describe("onPlaceClick", () => {
    const availablePlace: Place = mockParkings[0].places[0];
    const reservedPlace: Place = mockParkings[0].places[1];
    const parking = mockParkings[0];

    it("should open dialog for available place", () => {
      component.onPlaceClick(availablePlace, parking);

      expect(component.selectedPlace).toEqual(availablePlace);
      expect(component.selectedParking).toEqual(parking);
      expect(component.isDialogVisible).toBe(true);
    });

    it("should show warning for non-available place", () => {
      component.onPlaceClick(reservedPlace, parking);

      expect(component.isDialogVisible).toBe(false);
      expect(messageService.add).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: "warn",
          summary: "Non disponible",
        })
      );
    });
  });

  describe("confirmReservation", () => {
    beforeEach(() => {
      component.selectedPlace = mockParkings[0].places[0];
      component.selectedParking = mockParkings[0];
      vi.clearAllMocks();
    });

    it("should not reserve if no place selected", () => {
      component.selectedPlace = null;
      component.confirmReservation();

      expect(reservationService.reservePlace).not.toHaveBeenCalled();
    });

    it("should show warning if no reservation type selected", () => {
      component.reservationType = null;
      component.confirmReservation();

      expect(messageService.add).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: "warn",
          summary: "Type de réservation manquant",
        })
      );
    });

    it("should call reservePlace for instant reservation", async () => {
      component.reservationType = "instant";

      vi.spyOn(reservationService, "reservePlace").mockReturnValue(
        of(mockReservationDetails)
      );

      component.confirmReservation();
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(reservationService.reservePlace).toHaveBeenCalledWith({
        id: "uuid-1",
      });
    });

    it("should call reservePlaceLater for later reservation", async () => {
      component.reservationType = "later";

      vi.spyOn(reservationService, "reservePlaceLater").mockReturnValue(
        of(mockReservationDetails)
      );

      component.confirmReservation();
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(reservationService.reservePlaceLater).toHaveBeenCalledWith(
        { id: "uuid-1" },
        expect.any(Date)
      );
    });

    it("should show success message on successful reservation", async () => {
      component.reservationType = "instant";

      vi.spyOn(reservationService, "reservePlace").mockReturnValue(
        of(mockReservationDetails)
      );

      component.confirmReservation();
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(component.isDialogVisible).toBe(false);
      expect(messageService.add).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: "success",
          detail: "Réservation effectuée avec succès",
        })
      );
    });

    it("should handle 409 conflict error", async () => {
      component.reservationType = "instant";

      vi.spyOn(reservationService, "reservePlace").mockReturnValue(
        throwError(() => ({ status: 409 }))
      );

      component.confirmReservation();
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(messageService.add).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: "error",
          detail: "Conflit: cette place n'est plus disponible.",
        })
      );
    });
  });

  describe("Helper Methods", () => {
    it("should close dialog and reset state", () => {
      component.selectedPlace = mockParkings[0].places[0];
      component.isDialogVisible = true;

      component.closeDialog();

      expect(component.isDialogVisible).toBe(false);
      expect(component.selectedPlace).toBeNull();
    });

    it("should count available places", () => {
      const count = component.getAvailablePlacesCount(mockParkings[0].places);
      expect(count).toBe(1);
    });

    it("should return correct status class", () => {
      expect(component.getPlaceStatusClass("available")).toContain(
        "bg-green-500"
      );
      expect(component.getPlaceStatusClass("reserved")).toContain(
        "bg-yellow-500"
      );
      expect(component.getPlaceStatusClass("unavailable")).toContain(
        "bg-red-500"
      );
    });

    it("should return correct status label", () => {
      expect(component.getPlaceStatusLabel("available")).toBe("Disponible");
      expect(component.getPlaceStatusLabel("reserved")).toBe("Réservée");
      expect(component.getPlaceStatusLabel("unavailable")).toBe("Occupée");
    });

    it("should return correct reservation time", () => {
      component.reservationType = "instant";
      const instantTime = component.getReservationTime();
      expect(instantTime).toBeInstanceOf(Date);

      component.reservationType = "later";
      const laterTime = component.getReservationTime();
      const diff = laterTime.getTime() - Date.now();
      expect(diff).toBeGreaterThan(4 * 60 * 1000);
    });
  });

  describe("Component Cleanup", () => {
    it("should cleanup on destroy", () => {
      const nextSpy = vi.spyOn(component["destroy$"], "next");
      const completeSpy = vi.spyOn(component["destroy$"], "complete");

      component.ngOnDestroy();

      expect(nextSpy).toHaveBeenCalled();
      expect(completeSpy).toHaveBeenCalled();
    });
  });
});
