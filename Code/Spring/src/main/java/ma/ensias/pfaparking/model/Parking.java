package ma.ensias.pfaparking.model;

import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Parking {

	private Long id;

	private String title;

	private String prefix;

	private int capacity;

	@Builder.Default
	@ToString.Exclude
	private List<Place> places = new ArrayList<>();
}