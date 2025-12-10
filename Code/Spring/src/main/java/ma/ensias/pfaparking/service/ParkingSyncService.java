package ma.ensias.pfaparking.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ensias.pfaparking.config.ParkingConfig;
import ma.ensias.pfaparking.enums.PlaceStatus;
import ma.ensias.pfaparking.model.*;
import ma.ensias.pfaparking.repository.ReservationRepository;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ParkingSyncService {

	private final ParkingConfig parkingConfig;
	private final ReservationRepository ReservationRepository;
	private final Parkingservice parkingservice;
	private final List<Parking> layout = new ArrayList<>();
	List<Place> places;

	@EventListener(ApplicationReadyEvent.class) // prefered of @PostConstruct
	public void syncParkingLayout() {
		this.CreateParkingLayout();
		this.syncPersistedData();
		this.setParkinServiceData();
	}

	private void CreateParkingLayout() {
		List<ParkingConfigItem> config = parkingConfig.getParkings();
		for (ParkingConfigItem parkingConfig : config) {
			Parking p = Parking.builder().id(parkingConfig.getId()).prefix(parkingConfig.getPrefix())
					.title(parkingConfig.getTitle()).places(new ArrayList<>()).build();
			// create places
			for (int i = 0; i < parkingConfig.getCapacity(); i++) {
				Place place = Place.builder().status(PlaceStatus.AVAILABLE).spotNumber(i)
						.title(p.getPrefix() + " - " + i) // example AB - 12
						.id(UUID.nameUUIDFromBytes((p.getPrefix() + " - " + i).getBytes(StandardCharsets.UTF_8)))
						// a unique id based on parking prefix and place number so it should be stable
						// over
						// regenerations (system reboot)
						.build();
				p.getPlaces().add(place);
			}
			this.layout.add(p);
		}
		log.info("layout Created");
	}

	private void syncPersistedData() {
		places = this.layout.stream().flatMap(parking -> parking.getPlaces().stream()).collect(Collectors.toList());
		places.sort(Comparator.comparing(Place::getId));
		List<Reservation> reservations = ReservationRepository.findLatestActiveReservations();
		int pIdx = 0;
		int rIdx = 0;

		while (pIdx < places.size() && rIdx < reservations.size()) {
			Place place = places.get(pIdx);
			Reservation res = reservations.get(rIdx);

			UUID placeId = place.getId();
			UUID resId = res.getPlaceId();

			int comparison = placeId.compareTo(resId);

			if (comparison == 0) {
				// MATCH FOUND
				pIdx++;
				rIdx++;
				if (!(res.getFreedAt() == null)) {
					place.setStatus(PlaceStatus.AVAILABLE);
					continue;
				}
				if (!(res.getOccupiedAt() == null)) {
					place.setStatus(PlaceStatus.UNAVAILABLE);
					continue;
				}
				if (!(res.getReservedAt() == null)) {
					place.setStatus(PlaceStatus.RESERVED);
					continue;
				}

			} else if (comparison < 0) {
				// Place ID is "smaller", meaning this place has no reservation.
				// Move to next place.
				pIdx++;
			} else {
				// Reservation ID is "smaller", meaning this reservation belongs to a
				// place we already passed (or isn't in the current list).
				rIdx++;
			}
		}
		log.info("synced with persisted data");
	}

	private void setParkinServiceData() {
		parkingservice.setParkings(layout);
		parkingservice.setPlaces(places);
		log.info("parkingService layout is set");
	}
}