package ma.ensias.pfaparking.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;
import ma.ensias.pfaparking.enums.Role;
import ma.ensias.pfaparking.model.UserModel;
import ma.ensias.pfaparking.repository.UserRepository;

@Component
@Slf4j
@Profile("dev")
public class Runner implements CommandLineRunner {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;

	public Runner(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	public void run(String... args) throws Exception {
		UserModel dummy = new UserModel(null, "easter", "name", "fname", passwordEncoder.encode("egg"), Role.USER);
		userRepository.save(dummy);
		log.info("DUMMY USER ADDED");
	}
}
