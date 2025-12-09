package ma.ensias.pfaparking.model;

import java.util.UUID;

import lombok.*;
import ma.ensias.pfaparking.enums.PlaceStatus;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Place {

	private UUID id;

	private int spotNumber;

	private String title;

	private PlaceStatus status;

}