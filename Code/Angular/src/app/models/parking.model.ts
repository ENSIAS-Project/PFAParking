// parking.model.ts

export type PlaceStatus = "available" | "reserved" | "unavailable";

export interface Place {
  id: string; // UUID
  spotNumber: number;
  title: string;
  status: PlaceStatus;
}

export interface Parking {
  id: number;
  name: string;
  location: string;
  places: Place[];
}

export interface ReservePlaceRequest {
  id: string; // UUID de la place à réserver
}

export interface ReservationDetails {
  id: string;
  dueDate: number; // timestamp
  qrcode: string;
}
