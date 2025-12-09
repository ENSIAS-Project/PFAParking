package ma.ensias.pfaparking.config;

import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import lombok.Data;
import ma.ensias.pfaparking.model.ParkingConfigItem;

@Configuration
@ConfigurationProperties(prefix = "app")
@Data
public class ParkingConfig {

	private List<ParkingConfigItem> parkings;

}
