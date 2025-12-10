package ma.ensias.pfaparking.model;

import lombok.Data;

@Data
public class ParkingConfigItem {
	private Long id;
	private String title;
	private String prefix;
	private int capacity;

}
