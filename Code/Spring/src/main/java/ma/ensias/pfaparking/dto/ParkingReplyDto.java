package ma.ensias.pfaparking.dto;

import java.util.List;

import lombok.Data;

@Data
public class ParkingReplyDto {
	String name;
	List<PlaceReplyDto> places;
}
