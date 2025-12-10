package ma.ensias.pfaparking.dto;

import lombok.Data;
import ma.ensias.pfaparking.enums.PlaceStatus;

@Data
public class PlaceReplyDto {
	String id;
	String title;
	PlaceStatus status;

}
