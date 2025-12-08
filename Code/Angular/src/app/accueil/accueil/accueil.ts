import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { CardModule } from "primeng/card";
import { TagModule } from "primeng/tag";
import { ProgressBarModule } from "primeng/progressbar";
import { ButtonModule } from "primeng/button";

interface ParkingInfo {
  id: number;
  name: string;
  location: string;
  entrances: string[];
  exits: string[];
  totalSpaces: number;
  availableSpaces: number;
  status: "operationnel" | "maintenance" | "hors-service";
  statusColor:
    | "success"
    | "info"
    | "warn"
    | "secondary"
    | "contrast"
    | "danger";
  statusIcon: string;
}

@Component({
  selector: "app-dashboard-accueil",
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    TagModule,
    ProgressBarModule,
    ButtonModule,
  ],
  templateUrl: "./accueil.html",
  styleUrls: ["./accueil.css"],
})
export class AccueilComponent implements OnInit {
  parkings: ParkingInfo[] = [];
  userName: string = "Utilisateur";

  ngOnInit(): void {
    this.loadParkingData();
    this.userName = localStorage.getItem("userName") || "Utilisateur";
  }

  loadParkingData(): void {
    this.parkings = [
      {
        id: 1,
        name: "Parking Principal",
        location: "Bâtiment A - Rez-de-chaussée",
        entrances: ["Entrée Nord", "Entrée Est"],
        exits: ["Sortie Sud", "Sortie Ouest"],
        totalSpaces: 150,
        availableSpaces: 42,
        status: "operationnel",
        statusColor: "success",
        statusIcon: "pi-check-circle",
      },
      {
        id: 2,
        name: "Parking Visiteurs",
        location: "Bâtiment B - Niveau -1",
        entrances: ["Entrée Principale"],
        exits: ["Sortie Principale"],
        totalSpaces: 80,
        availableSpaces: 15,
        status: "operationnel",
        statusColor: "success",
        statusIcon: "pi-check-circle",
      },
      {
        id: 3,
        name: "Parking Sous-sol",
        location: "Bâtiment C - Niveaux -2 et -3",
        entrances: ["Rampe d'accès A", "Rampe d'accès B"],
        exits: ["Rampe sortie A"],
        totalSpaces: 200,
        availableSpaces: 0,
        status: "maintenance",
        statusColor: "warn",
        statusIcon: "pi-exclamation-triangle",
      },
      {
        id: 4,
        name: "Parking Extérieur",
        location: "Zone Est - Extérieur",
        entrances: ["Portail Est"],
        exits: ["Portail Est"],
        totalSpaces: 100,
        availableSpaces: 0,
        status: "hors-service",
        statusColor: "danger",
        statusIcon: "pi-times-circle",
      },
    ];
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      operationnel: "Opérationnel",
      maintenance: "En Maintenance",
      "hors-service": "Hors Service",
    };
    return labels[status] || status;
  }

  getOccupancyRate(parking: ParkingInfo): number {
    return Math.round(
      ((parking.totalSpaces - parking.availableSpaces) / parking.totalSpaces) *
        100
    );
  }

  getOccupancyClass(rate: number): string {
    if (rate >= 90) return "text-red-600";
    if (rate >= 70) return "text-orange-600";
    return "text-green-600";
  }
}
