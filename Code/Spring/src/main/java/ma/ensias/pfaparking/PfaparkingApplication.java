package ma.ensias.pfaparking;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

import ma.ensias.pfaparking.config.ParkingConfig;

@SpringBootApplication
@EnableConfigurationProperties(ParkingConfig.class)
public class PfaparkingApplication {

	public static void main(String[] args) {
		SpringApplication.run(PfaparkingApplication.class, args);
	}

}
