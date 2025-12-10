package ma.ensias.pfaparking.service;

import java.util.List;

import org.springframework.stereotype.Service;

import lombok.AllArgsConstructor;
import ma.ensias.pfaparking.model.Parking;
import ma.ensias.pfaparking.model.Place;
import ma.ensias.pfaparking.repository.ReservationRepository;

@Service
@AllArgsConstructor
public class Parkingservice {

	private final ReservationRepository reservationRepository;

	private List<Parking> parkings;
	private List<Place> places; // syncService sort it keep it sorted (in fact you do not need to add elements)

	protected void setParkings(List<Parking> parkings) {
		this.parkings = parkings;
	}

	protected void setPlaces(List<Place> places) {
		this.places = places;
	}

	public List<Parking> getParkings() {
		return parkings;
	}

}
