export interface ParkingReplyDto {
  id?: number;
  name: string;
  places: PlaceDto[];
}

export interface PlaceDto {
  id: string;
  spotNumber?: number;
  title: string;
  status: string;
}

export interface ParkingBookRequest {
  id: string;
}

export interface ReservationReplyDto {
  id: string;
  dueDate: number;
  qrcode: string;
}
