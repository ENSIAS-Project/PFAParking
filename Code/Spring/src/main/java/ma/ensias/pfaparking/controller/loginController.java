package ma.ensias.pfaparking.controller;

import java.util.Optional;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;
import ma.ensias.pfaparking.dto.ParkingBookRequest;
import ma.ensias.pfaparking.dto.ReservationReplyDto;
import ma.ensias.pfaparking.dto.loginReplyDto;
import ma.ensias.pfaparking.dto.loginRequestDto;
import ma.ensias.pfaparking.exception.NotFoundException;
import ma.ensias.pfaparking.model.UserModel;
import ma.ensias.pfaparking.service.AuthService;
import ma.ensias.pfaparking.service.Parkingservice;

import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("api/v1")
@AllArgsConstructor
public class loginController {

	private final AuthService authService;
	private final Parkingservice parkingService;

	@PostMapping("/login")
	public ResponseEntity<loginReplyDto> login(@RequestBody loginRequestDto loginDetails) {
		return ResponseEntity.ok(authService.login(loginDetails));
		// @anasElb: for 400 normally the chainfilter will send it when credentials are
		// not correct
	}

	@GetMapping("/logout")
	public ResponseEntity<Void> getMethodName(HttpServletResponse httpServletResponse) {
		this.authService.logout((String) SecurityContextHolder.getContext().getAuthentication().getCredentials());
		return ResponseEntity.ok().build();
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
}