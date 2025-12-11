import { TestBed } from "@angular/core/testing";
import {
  HttpClientTestingModule,
  HttpTestingController,
} from "@angular/common/http/testing";
import { ReservationService } from "./reservation.service";
import {
  Parking,
  Place,
  ReservePlaceRequest,
  ReservationDetails,
} from "../models/parking.model";
import {
  ParkingReplyDto,
  ReservationReplyDto,
} from "../dto/reservation-dto/reservation.dto";
import { describe, it, expect, beforeEach, afterEach } from "vitest";

describe("ReservationService", () => {
  let service: ReservationService;
  let httpMock: HttpTestingController;
  const apiUrl = "http://localhost:8080/api/v1/reservation";

  const mockParkingDtos: ParkingReplyDto[] = [
    {
      id: 1,
      name: "Parking Central A",
      places: [
        { id: "uuid-1", spotNumber: 1, title: "A-1", status: "AVAILABLE" },
        { id: "uuid-2", spotNumber: 2, title: "A-2", status: "RESERVED" },
        { id: "uuid-3", spotNumber: 3, title: "A-3", status: "OCCUPIED" },
      ],
    },
  ];

  const mockReservationDto: ReservationReplyDto = {
    id: "reservation-123",
    dueDate: Date.now() + 3600000,
    qrcode: "https://example.com/qr.png",
  };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ReservationService],
    });

    service = TestBed.inject(ReservationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
    sessionStorage.clear();
  });

  describe("Service Creation", () => {
    it("should be created", () => {
      expect(service).toBeTruthy();
    });

    it("should initialize activeReservation$ as BehaviorSubject", () => {
      expect(service.activeReservation$).toBeDefined();
      expect(service.activeReservation$.value).toBeNull();
    });
  });

  describe("getParkings", () => {
    it("should fetch parkings and map DTOs to model", async () => {
      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      expect(req.request.method).toBe("GET");
      req.flush(mockParkingDtos);

      const parkings = await promise;
      expect(parkings).toHaveLength(1);
      expect(parkings?.[0].name).toBe("Parking Central A");
      expect(parkings?.[0].places).toHaveLength(3);
    });

    it("should map AVAILABLE status correctly", async () => {
      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush(mockParkingDtos);

      const parkings = await promise;
      expect(parkings?.[0].places[0].status).toBe("available");
    });

    it("should map RESERVED status correctly", async () => {
      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush(mockParkingDtos);

      const parkings = await promise;
      expect(parkings?.[0].places[1].status).toBe("reserved");
    });

    it("should map OCCUPIED status to unavailable", async () => {
      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush(mockParkingDtos);

      const parkings = await promise;
      expect(parkings?.[0].places[2].status).toBe("unavailable");
    });

    it("should handle 401 authentication error", async () => {
      const promise = service
        .getParkings()
        .toPromise()
        .catch((e) => e);

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush("Unauthorized", { status: 401, statusText: "Unauthorized" });

      const error = await promise;
      expect(error.message).toBe("Non authentifié");
    });

    it("should handle generic error", async () => {
      const promise = service
        .getParkings()
        .toPromise()
        .catch((e) => e);

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush("Server Error", { status: 500, statusText: "Server Error" });

      const error = await promise;
      expect(error.status).toBe(500);
    });
  });

  describe("reservePlace", () => {
    beforeEach(() => {
      service.setActiveReservation(mockReservationDto as ReservationDetails);
    });

    it("should post reserve request with place ID", async () => {
      const request: ReservePlaceRequest = { id: "uuid-1" };
      const promise = service.reservePlace(request).toPromise();

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      expect(req.request.method).toBe("POST");
      expect(req.request.body).toEqual({ id: "uuid-1" });
      req.flush(null);

      // Handle the checkServerReservation call
      const detailsReq = httpMock.expectOne(`${apiUrl}/reserve`);
      detailsReq.flush(mockReservationDto);

      const result = await promise;
      expect(result?.id).toBe("reservation-123");
    });

    it("should handle 409 conflict error", async () => {
      const request: ReservePlaceRequest = { id: "uuid-1" };
      const promise = service
        .reservePlace(request)
        .toPromise()
        .catch((e) => e);

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      req.flush("Conflict", { status: 409, statusText: "Conflict" });

      const error = await promise;
      expect(error.message).toBe("Place déjà réservée ou non disponible");
    });

    it("should handle generic error on reserve", async () => {
      const request: ReservePlaceRequest = { id: "uuid-1" };
      const promise = service
        .reservePlace(request)
        .toPromise()
        .catch((e) => e);

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      req.flush("Server Error", { status: 500, statusText: "Server Error" });

      const error = await promise;
      expect(error.status).toBe(500);
    });
  });

  describe("reservePlaceLater", () => {
    beforeEach(() => {
      service.setActiveReservation(mockReservationDto as ReservationDetails);
    });

    it("should call reservePlace with same request", async () => {
      const request: ReservePlaceRequest = { id: "uuid-1" };
      const futureDate = new Date(Date.now() + 300000);
      const promise = service
        .reservePlaceLater(request, futureDate)
        .toPromise();

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      expect(req.request.body).toEqual({ id: "uuid-1" });
      req.flush(null);

      const detailsReq = httpMock.expectOne(`${apiUrl}/reserve`);
      detailsReq.flush(mockReservationDto);

      await promise;
    });

    it("should work with future dates", async () => {
      const request: ReservePlaceRequest = { id: "uuid-1" };
      const futureDate = new Date(Date.now() + 86400000);
      const promise = service
        .reservePlaceLater(request, futureDate)
        .toPromise();

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      req.flush(null);

      const detailsReq = httpMock.expectOne(`${apiUrl}/reserve`);
      detailsReq.flush(mockReservationDto);

      const result = await promise;
      expect(result).toEqual(mockReservationDto);
    });
  });

  describe("getReservationDetails", () => {
    it("should fetch reservation details from server", async () => {
      const promise = service.getReservationDetails().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      expect(req.request.method).toBe("GET");
      req.flush(mockReservationDto);

      const reservation = await promise;
      expect(reservation?.id).toBe("reservation-123");
      expect(reservation?.dueDate).toBe(mockReservationDto.dueDate);
      expect(reservation?.qrcode).toBe("https://example.com/qr.png");
    });

    it("should set active reservation after fetching", async () => {
      const promise = service.getReservationDetails().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      req.flush(mockReservationDto);

      await promise;
      expect(service.activeReservation$.value).toEqual(mockReservationDto);
    });

    it("should handle 404 not found error", async () => {
      const promise = service
        .getReservationDetails()
        .toPromise()
        .catch((e) => e);

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      req.flush("Not Found", { status: 404, statusText: "Not Found" });

      const error = await promise;
      expect(error.message).toBe("Aucune réservation active");
    });

    it("should clear active reservation on 404", async () => {
      service.setActiveReservation(mockReservationDto as ReservationDetails);

      const promise = service
        .getReservationDetails()
        .toPromise()
        .catch((e) => e);

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      req.flush("Not Found", { status: 404, statusText: "Not Found" });

      await promise;
      expect(service.activeReservation$.value).toBeNull();
      expect(localStorage.getItem("activeReservation")).toBeNull();
    });

    it("should handle generic error on get details", async () => {
      const promise = service
        .getReservationDetails()
        .toPromise()
        .catch((e) => e);

      const req = httpMock.expectOne(`${apiUrl}/reserve`);
      req.flush("Server Error", { status: 500, statusText: "Server Error" });

      const error = await promise;
      expect(error.status).toBe(500);
    });
  });

  describe("setActiveReservation", () => {
    it("should set active reservation in localStorage and BehaviorSubject", () => {
      const reservation: ReservationDetails = {
        id: "res-123",
        dueDate: Date.now() + 3600000,
        qrcode: "qr-code",
      };

      service.setActiveReservation(reservation);

      expect(service.activeReservation$.value).toEqual(reservation);
      expect(localStorage.getItem("activeReservation")).toBe(
        JSON.stringify(reservation)
      );
    });

    it("should update existing active reservation", () => {
      const reservation1: ReservationDetails = {
        id: "res-1",
        dueDate: Date.now() + 3600000,
        qrcode: "qr-1",
      };

      const reservation2: ReservationDetails = {
        id: "res-2",
        dueDate: Date.now() + 7200000,
        qrcode: "qr-2",
      };

      service.setActiveReservation(reservation1);
      expect(service.activeReservation$.value?.id).toBe("res-1");

      service.setActiveReservation(reservation2);
      expect(service.activeReservation$.value?.id).toBe("res-2");
    });
  });

  describe("clearActiveReservation", () => {
    it("should clear active reservation from localStorage and BehaviorSubject", () => {
      const reservation: ReservationDetails = {
        id: "res-123",
        dueDate: Date.now() + 3600000,
        qrcode: "qr-code",
      };

      service.setActiveReservation(reservation);
      expect(service.activeReservation$.value).toBeTruthy();

      service.clearActiveReservation();

      expect(service.activeReservation$.value).toBeNull();
      expect(localStorage.getItem("activeReservation")).toBeNull();
    });
  });

  describe("Status Mapping", () => {
    it("should map AVAILABLE status", async () => {
      const dtos: ParkingReplyDto[] = [
        {
          id: 1,
          name: "Test",
          places: [
            { id: "1", spotNumber: 1, title: "P1", status: "AVAILABLE" },
          ],
        },
      ];

      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush(dtos);

      const parkings = await promise;
      expect(parkings?.[0].places[0].status).toBe("available");
    });

    it("should map RESERVED status", async () => {
      const dtos: ParkingReplyDto[] = [
        {
          id: 1,
          name: "Test",
          places: [{ id: "1", spotNumber: 1, title: "P1", status: "RESERVED" }],
        },
      ];

      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush(dtos);

      const parkings = await promise;
      expect(parkings?.[0].places[0].status).toBe("reserved");
    });

    it("should map UNAVAILABLE status", async () => {
      const dtos: ParkingReplyDto[] = [
        {
          id: 1,
          name: "Test",
          places: [
            { id: "1", spotNumber: 1, title: "P1", status: "UNAVAILABLE" },
          ],
        },
      ];

      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush(dtos);

      const parkings = await promise;
      expect(parkings?.[0].places[0].status).toBe("unavailable");
    });

    it("should map OCCUPIED status to unavailable", async () => {
      const dtos: ParkingReplyDto[] = [
        {
          id: 1,
          name: "Test",
          places: [{ id: "1", spotNumber: 1, title: "P1", status: "OCCUPIED" }],
        },
      ];

      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush(dtos);

      const parkings = await promise;
      expect(parkings?.[0].places[0].status).toBe("unavailable");
    });

    it("should map unknown status to unavailable", async () => {
      const dtos: ParkingReplyDto[] = [
        {
          id: 1,
          name: "Test",
          places: [
            { id: "1", spotNumber: 1, title: "P1", status: "UNKNOWN_STATUS" },
          ],
        },
      ];

      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush(dtos);

      const parkings = await promise;
      expect(parkings?.[0].places[0].status).toBe("unavailable");
    });

    it("should handle lowercase status values", async () => {
      const dtos: ParkingReplyDto[] = [
        {
          id: 1,
          name: "Test",
          places: [
            { id: "1", spotNumber: 1, title: "P1", status: "available" },
          ],
        },
      ];

      const promise = service.getParkings().toPromise();

      const req = httpMock.expectOne(`${apiUrl}/getplaces`);
      req.flush(dtos);

      const parkings = await promise;
      expect(parkings?.[0].places[0].status).toBe("available");
    });
  });
});
