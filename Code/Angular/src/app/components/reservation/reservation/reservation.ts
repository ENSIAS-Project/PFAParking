import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageService } from 'primeng/api';
import { ReservationService } from '../../../service/reservation.service';
import { Subject, takeUntil } from 'rxjs';
import { Parking, Place } from '../../../models/parking.model';

@Component({
  selector: 'app-reservation',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ToastModule,
    DialogModule,
    ButtonModule,
    CardModule
  ],
  providers: [MessageService],
  templateUrl: './reservation.html',
  styleUrls: ['./reservation.css']
})
export class ReservationComponent implements OnInit, OnDestroy {
  parkings: Parking[] = [];
  selectedPlace: Place | null = null;
  selectedParking: Parking | null = null;
  isDialogVisible = false;
  reservationType: 'instant' | 'later' | null = null;
  isLoading = false;

  private destroy$ = new Subject<void>();

  constructor(
    private reservationService: ReservationService,
    private messageService: MessageService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  
  ngOnInit(): void {
    this.loadParkings();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

 
  loadParkings(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.reservationService.getParkings()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (parkings: Parking[]) => {
          this.parkings = parkings;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (error: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();

          let errorMessage = 'Impossible de charger les parkings';
          
          if (error.status === 401) {
            errorMessage = 'Session expirée. Veuillez vous reconnecter.';
          } else if (error.status === 0) {
            errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
          }

          this.messageService.add({
            severity: 'error',
            summary: 'Erreur de Chargement',
            detail: errorMessage,
            life: 5000
          });
        }
      });
  }

  onPlaceClick(place: Place, parking: Parking): void {
    if (place.status !== 'available') {
      this.messageService.add({
        severity: 'warn',
        summary: 'Non disponible',
        detail: 'Cette place n\'est pas disponible pour la réservation',
        life: 3000
      });
      return;
    }

    this.selectedPlace = place;
    this.selectedParking = parking;
    this.isDialogVisible = true;
    this.reservationType = null;
  }

  onReservationTypeSelect(type: 'instant' | 'later'): void {
    this.reservationType = type;
  }

  
  confirmReservation(): void {
    if (!this.selectedPlace || !this.selectedParking) {
      return;
    }

    if (!this.reservationType) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Type de réservation manquant',
        detail: 'Veuillez sélectionner un type de réservation (Instantanée ou Anticipée)',
        life: 4000
      });
      return;
    }

    this.isLoading = true;

    const request = { id: this.selectedPlace.id };
    const reservationDate = this.getReservationTime();

    const reservationObservable =
      this.reservationType === 'instant'
        ? this.reservationService.reservePlace(request)
        : this.reservationService.reservePlaceLater(request, reservationDate);

    reservationObservable
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (reservationDetails: any) => {
          this.isLoading = false;
          this.isDialogVisible = false;
          this.cdr.detectChanges();

          this.messageService.add({
            severity: 'success',
            summary: 'Succès',
            detail: 'Réservation effectuée avec succès',
            life: 3000
          });

          setTimeout(() => this.loadParkings(), 1000);
        },
        error: (error: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();

          let errorDetail = 'La réservation a échoué. Veuillez réessayer.';
          
          if (error.message?.includes('déjà réservée')) {
            errorDetail = 'Cette place est déjà réservée par un autre utilisateur.';
          } else if (error.status === 409) {
            errorDetail = 'Conflit: cette place n\'est plus disponible.';
          } else if (error.status === 401) {
            errorDetail = 'Votre session a expiré. Veuillez vous reconnecter.';
          }

          this.messageService.add({
            severity: 'error',
            summary: 'Erreur de Réservation',
            detail: errorDetail,
            life: 5000
          });
        }
      });
  }


  closeDialog(): void {
    this.isDialogVisible = false;
    this.selectedPlace = null;
    this.selectedParking = null;
    this.reservationType = null;
  }

  getReservationTime(): Date {
    const date = new Date();
    if (this.reservationType === 'later') {
      date.setMinutes(date.getMinutes() + 5);
    }
    return date;
  }

  getAvailablePlacesCount(places: Place[]): number {
    return places.filter(p => p.status === 'available').length;
  }

  getPlaceDisplayId(placeId: string): string {
    if (/^[A-Za-z]/.test(placeId)) {
      return placeId;
    }
    return placeId.length > 8 ? placeId.substring(0, 6) : placeId;
  }

  getPlaceStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      available: 'bg-green-500 hover:bg-green-600 cursor-pointer',
      reserved: 'bg-yellow-500 hover:bg-yellow-600 cursor-not-allowed',
      unavailable: 'bg-red-500 hover:bg-red-600 cursor-not-allowed'
    };
    return statusClasses[status] || 'bg-gray-500';
  }

  getPlaceStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      available: 'Disponible',
      reserved: 'Réservée',
      unavailable: 'Occupée'
    };
    return labels[status] || status;
  }
}