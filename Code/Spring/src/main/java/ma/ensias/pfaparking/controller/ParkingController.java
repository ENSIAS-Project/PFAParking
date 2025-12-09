package ma.ensias.pfaparking.controller;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.crossstore.ChangeSetPersister.NotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

import lombok.AllArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;

import ma.ensias.pfaparking.dto.ParkingBookRequest;
import ma.ensias.pfaparking.dto.ParkingReplyDto;
import ma.ensias.pfaparking.dto.ReservationReplyDto;
import ma.ensias.pfaparking.mapper.ParkingMapper;
import ma.ensias.pfaparking.model.UserModel;
import ma.ensias.pfaparking.service.Parkingservice;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@Controller
@RequestMapping("/api/v1/reservation")
@AllArgsConstructor
public class ParkingController {

	private final Parkingservice parkingService;
	private final ParkingMapper mapper;

	@GetMapping("/getplaces")
	public ResponseEntity<List<ParkingReplyDto>> getReservedStatus() {
		return ResponseEntity.ok().body(mapper.toParkingDtoList(parkingService.getParkings()));
	}

	@PostMapping("/reserve")
	public ResponseEntity<Void> reserve(Authentication auth, @RequestBody ParkingBookRequest entity) {
		Integer userId = ((UserModel) auth.getPrincipal()).getId();
		try {
			parkingService.bookPlace(UUID.fromString(entity.getId()), userId);
			return ResponseEntity.ok().build();
		} catch (NotFoundException e) {
			return ResponseEntity.status(HttpStatus.CONFLICT).build();
		}
	}

	@GetMapping("/reserve")
	public ResponseEntity<ReservationReplyDto> checkForReservation(Authentication auth) {
		Integer userId = ((UserModel) auth.getPrincipal()).getId();
		Optional<ReservationReplyDto> r = parkingService.checkCurrentReservationForUser(userId);
		if (r.isPresent()) {
			return ResponseEntity.ok().body(r.get());
		} else {
			return ResponseEntity.notFound().build();
		}
	}

	// @PostMapping("/reservelater")
	// public ResponseEntity<Void> reserveLater(@RequestBody String placeId) {
	// // TODO: implement this
	// return ResponseEntity.ok().build();
	// }

}
