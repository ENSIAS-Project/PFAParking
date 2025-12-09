package ma.ensias.pfaparking.service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.crossstore.ChangeSetPersister.NotFoundException;
import org.springframework.stereotype.Service;

import lombok.AllArgsConstructor;
import ma.ensias.pfaparking.dto.ReservationReplyDto;
import ma.ensias.pfaparking.enums.PlaceStatus;
import ma.ensias.pfaparking.model.Parking;
import ma.ensias.pfaparking.model.Place;
import ma.ensias.pfaparking.model.Reservation;
import ma.ensias.pfaparking.repository.ReservationRepository;
import ma.ensias.pfaparking.utils.QrCodeUtils;

@Service
@AllArgsConstructor
public class Parkingservice {

	private final ReservationRepository reservationRepository;

	private final int ANTICIPATED_BOOKING_DURATION_MIN = 5;
	private final int BOOKING_DURATION_MIN = 1;

	private List<Parking> parkings;
	private List<Place> places; // syncService sort it keep it sorted (in fact you do not need to add elements)

	protected void setParkings(List<Parking> parkings) {
		this.parkings = parkings;
	}

	protected void setPlaces(List<Place> places) {
		this.places = places;
	}

	public void bookPlace(UUID placeId, Integer userId) throws NotFoundException {
		// places is sorted again DO NOT THROW FLAMES
		Place dummyKey = Place.builder().id(placeId).build(); // need it in order to use binarySearch function
		int index = Collections.binarySearch(places, dummyKey, Comparator.comparing(Place::getId));
		if (index < 0) {
			// key not found so there is no place with this id
			// throw sth okaay
			throw new NotFoundException();
		}
		places.get(index).setStatus(PlaceStatus.RESERVED);
		this.persist(placeId, PlaceStatus.RESERVED, userId);
	}

	public void occupyPlace(UUID placeId, Integer userId) throws NotFoundException {
		Place dummyKey = Place.builder().id(placeId).build(); // need it in order to use binarySearch function
		int index = Collections.binarySearch(places, dummyKey, Comparator.comparing(Place::getId));
		if (index < 0) {
			// key not found so there is no place with this id
			// throw sth okaay
			throw new NotFoundException();
		}
		places.get(index).setStatus(PlaceStatus.UNAVAILABLE);
		this.persist(placeId, PlaceStatus.RESERVED, userId);
	}

	private void persist(UUID placeId, PlaceStatus status, Integer userId) throws NoSuchElementException {
		Reservation r;
		switch (status) {
			case RESERVED :
				r = Reservation.builder().placeId(placeId).reservedAt(LocalDateTime.now()).build();
				reservationRepository.saveAndFlush(r);
				break;
			case UNAVAILABLE :
				r = reservationRepository.findByPlaceIdAndUserIdAndFreedAtIsNull(placeId, userId).orElseThrow();
				r.setOccupiedAt(LocalDateTime.now());
				reservationRepository.saveAndFlush(r);
			case AVAILABLE :
				break;
		}
	}

	public List<Parking> getParkings() {
		return parkings;
	}

	public Optional<ReservationReplyDto> checkCurrentReservationForUser(Integer userId) {
		Optional<Reservation> r = reservationRepository.findPendingReservation(userId);
		if (r.isPresent()) {
			Reservation reservation = r.get();
			ReservationReplyDto reply = new ReservationReplyDto();
			reply.setId(reservation.getId() + "");
			reply.setDueDate(reservation.getForlater()
					? reservation.getReservedAt().plusMinutes(ANTICIPATED_BOOKING_DURATION_MIN)
					: reservation.getReservedAt().plusMinutes(BOOKING_DURATION_MIN));
			reply.setQrcode(QrCodeUtils.generateBase64QrCode(reservation.getId().toString()));
			return Optional.of(reply);
		} else {
			return Optional.empty();
		}
	}
}
