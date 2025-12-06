package ma.ensias.pfaparking.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import ma.ensias.pfaparking.dto.ChangeDTO;
import ma.ensias.pfaparking.model.UserModel;
import ma.ensias.pfaparking.repository.UserRepository;

/**
 * @author Anas El Bouziyani
 * 
 *         usually this class should be names UserService following the naming
 *         convention, but this name is already used by another Class inside
 *         this package, UserService is user on Security Context and represent
 *         the service user by the AuthenticationManager since it does implement
 *         UserDetailsService
 */

@Service
public class UserManagmentService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;

	public UserManagmentService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
	}

	public void change(ChangeDTO changes, UserModel userModel) {
		UserModel user = userRepository.findById(userModel.getId()).orElseThrow(); // throwing some throwable
		user.setHashpass(passwordEncoder.encode(changes.getNewPassword())); // Optional we may want to verify password
																			// before saving it
		userRepository.saveAndFlush(user);
	}

}
