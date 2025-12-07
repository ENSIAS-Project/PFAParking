package ma.ensias.pfaparking.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import ma.ensias.pfaparking.dto.loginReplyDto;
import ma.ensias.pfaparking.dto.loginRequestDto;
import ma.ensias.pfaparking.enums.Role;
import ma.ensias.pfaparking.model.UserModel;
import ma.ensias.pfaparking.session.SessionRegistry;

@Service
public class AuthService {

	private final AuthenticationManager manager;
	private final SessionRegistry sessionRegistry;

	public AuthService(AuthenticationManager manager, SessionRegistry sessionRegistry) {

		this.manager = manager;
		this.sessionRegistry = sessionRegistry;
	}

	public loginReplyDto login(loginRequestDto ld) {
		loginReplyDto response = new loginReplyDto();
		Authentication authentication = manager
				.authenticate(new UsernamePasswordAuthenticationToken(ld.getUsername(), ld.getPassword()));
		final String sessionId = sessionRegistry.registerSession(ld.getUsername());
		response.setToken(sessionId);
		UserModel user = (UserModel) authentication.getPrincipal();
		response.setFname(user.getFname());
		response.setName(user.getName());
		response.setId(user.getId());
		response.setRole(user.getRole());
		return response;
	}

	public void logout(String token) {
		sessionRegistry.removeSession(token);
	}

}
