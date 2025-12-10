package ma.ensias.pfaparking.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

import lombok.AllArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;

import ma.ensias.pfaparking.dto.ParkingReplyDto;
import ma.ensias.pfaparking.mapper.ParkingMapper;
import ma.ensias.pfaparking.service.Parkingservice;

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

}
