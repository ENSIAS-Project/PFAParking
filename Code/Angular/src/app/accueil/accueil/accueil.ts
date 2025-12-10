import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TagModule } from "primeng/tag";
import { ButtonModule } from "primeng/button";

interface ParkingInfo {
  id: number;
  name: string;
  location: string;
  description: string;
  entrances: string[];
  exits: string[];
  totalSpaces: number;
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
  imports: [CommonModule, TagModule, ButtonModule],
  templateUrl: "./accueil.html",
  styleUrls: ["./accueil.css"],
})
export class AccueilComponent implements OnInit {
  parkings: ParkingInfo[] = [];
  userName: string = "Utilisateur";

  ngOnInit(): void {
    this.loadParkingData();
    try {
      this.userName = localStorage.getItem("userName") || "Utilisateur";
    } catch (error) {
      this.userName = "Utilisateur";
    }
  }

  loadParkingData(): void {
    this.parkings = [
      {
        id: 1,
        name: "Parking Principal",
        location: "Bâtiment A - Rez-de-chaussée",
        description:
          "Parking couvert de grande capacité situé au rez-de-chaussée du bâtiment principal. Accessible 24h/24, idéal pour les employés et visiteurs réguliers.",
        entrances: ["Entrée Nord", "Entrée Est"],
        exits: ["Sortie Sud", "Sortie Ouest"],
        totalSpaces: 150,
        status: "operationnel",
        statusColor: "success",
        statusIcon: "pi-check-circle",
      },
      {
        id: 2,
        name: "Parking Visiteurs",
        location: "Bâtiment B - Niveau -1",
        description:
          "Parking souterrain réservé exclusivement aux visiteurs. Éclairage LED moderne et système de vidéosurveillance pour votre sécurité.",
        entrances: ["Entrée Principale"],
        exits: ["Sortie Principale"],
        totalSpaces: 80,
        status: "operationnel",
        statusColor: "success",
        statusIcon: "pi-check-circle",
      },
      {
        id: 3,
        name: "Parking Sous-sol",
        location: "Bâtiment C - Niveaux -2 et -3",
        description:
          "Parking souterrain sur deux niveaux. Actuellement en maintenance pour amélioration du système de ventilation. Réouverture prévue prochainement.",
        entrances: ["Rampe d'accès A", "Rampe d'accès B"],
        exits: ["Rampe sortie A"],
        totalSpaces: 200,
        status: "maintenance",
        statusColor: "warn",
        statusIcon: "pi-exclamation-triangle",
      },
      {
        id: 4,
        name: "Parking Extérieur",
        location: "Zone Est - Extérieur",
        description:
          "Parking extérieur temporairement fermé pour travaux de réaménagement et création de places supplémentaires. Veuillez utiliser les parkings alternatifs.",
        entrances: ["Portail Est"],
        exits: ["Portail Est"],
        totalSpaces: 100,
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
}
