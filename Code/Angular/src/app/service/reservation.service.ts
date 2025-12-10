import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, BehaviorSubject, throwError } from "rxjs";
import { map, catchError, tap } from "rxjs/operators";
import {
  Parking,
  Place,
  PlaceStatus,
  ReservePlaceRequest,
  ReservationDetails,
} from "../models/parking.model";

interface ParkingReplyDto {
  id?: number;
  name: string;
  location?: string;
  places: PlaceDto[];
}

interface PlaceDto {
  id: string;
  spotNumber?: number;
  title: string;
  status: string;
}

interface ParkingBookRequest {
  id: string;
}

interface ReservationReplyDto {
  id: string;
  dueDate: number;
  qrcode: string;
}

@Injectable({
  providedIn: "root",
})
export class ReservationService {
  private apiUrl = "http://localhost:8080/api/v1/reservation";
  public activeReservation$ = new BehaviorSubject<ReservationDetails | null>(
    null
  );

  constructor(private http: HttpClient) {
    this.loadActiveReservation();

    if (this.isAuthenticated()) {
      this.checkServerReservation();
    }
  }

  private isAuthenticated(): boolean {
    return !!(localStorage.getItem("TOKEN") || sessionStorage.getItem("TOKEN"));
  }

  getParkings(): Observable<Parking[]> {
    return this.http.get<ParkingReplyDto[]>(`${this.apiUrl}/getplaces`).pipe(
      map((dtos) => this.mapParkingDtosToModel(dtos)),
      catchError((error) => {
        if (error.status === 401) {
          return throwError(() => new Error("Non authentifié"));
        }
        return throwError(() => error);
      })
    );
  }

  reservePlace(request: ReservePlaceRequest): Observable<ReservationDetails> {
    const bookRequest: ParkingBookRequest = {
      id: request.id,
    };

    return this.http.post<void>(`${this.apiUrl}/reserve`, bookRequest).pipe(
      tap(() => this.checkServerReservation()),
      map(() => {
        const currentReservation = this.activeReservation$.value;
        if (currentReservation) {
          return currentReservation;
        }
        throw new Error("Réservation créée mais détails non disponibles");
      }),
      catchError((error) => {
        if (error.status === 409) {
          return throwError(
            () => new Error("Place déjà réservée ou non disponible")
          );
        }
        return throwError(() => error);
      })
    );
  }

  reservePlaceLater(
    request: ReservePlaceRequest,
    reservationDate: Date
  ): Observable<ReservationDetails> {
    return this.reservePlace(request);
  }

  getReservationDetails(): Observable<ReservationDetails> {
    return this.http.get<ReservationReplyDto>(`${this.apiUrl}/reserve`).pipe(
      map((dto) => this.mapReservationDtoToModel(dto)),
      tap((reservation) => this.setActiveReservation(reservation)),
      catchError((error) => {
        if (error.status === 404) {
          this.clearActiveReservation();
          return throwError(() => new Error("Aucune réservation active"));
        }
        return throwError(() => error);
      })
    );
  }

  private checkServerReservation(): void {
    this.getReservationDetails().subscribe({
      next: () => {},
      error: (error) => {
        if (error.status !== 404 && error.status !== 401) {
          console.error(
            "Erreur lors de la vérification de la réservation:",
            error
          );
        }
      },
    });
  }

  setActiveReservation(reservation: ReservationDetails): void {
    localStorage.setItem("activeReservation", JSON.stringify(reservation));
    this.activeReservation$.next(reservation);
  }

  private loadActiveReservation(): void {
    const stored = localStorage.getItem("activeReservation");
    if (stored) {
      try {
        const reservation = JSON.parse(stored) as ReservationDetails;
        if (reservation.dueDate > Date.now()) {
          this.activeReservation$.next(reservation);
        } else {
          this.clearActiveReservation();
        }
      } catch (error) {
        this.clearActiveReservation();
      }
    }
  }

  clearActiveReservation(): void {
    localStorage.removeItem("activeReservation");
    this.activeReservation$.next(null);
  }

  private mapParkingDtosToModel(dtos: ParkingReplyDto[]): Parking[] {
    return dtos.map((dto, index) => ({
      id: dto.id || index + 1,
      name: dto.name,
      location: dto.location || "Non spécifié",
      places: dto.places.map((place, placeIndex) => ({
        id: place.id,
        spotNumber: place.spotNumber || placeIndex + 1,
        title: place.title,
        status: this.mapStatus(place.status),
      })),
    }));
  }

  private mapStatus(backendStatus: string): PlaceStatus {
    const statusMap: { [key: string]: PlaceStatus } = {
      AVAILABLE: "available",
      RESERVED: "reserved",
      UNAVAILABLE: "unavailable",
      OCCUPIED: "unavailable",
    };

    return statusMap[backendStatus.toUpperCase()] || "unavailable";
  }

  private mapReservationDtoToModel(
    dto: ReservationReplyDto
  ): ReservationDetails {
    return {
      id: dto.id,
      dueDate: dto.dueDate,
      qrcode: dto.qrcode,
    };
  }
}
