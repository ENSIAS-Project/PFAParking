package ma.ensias.pfaparking.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;
import ma.ensias.pfaparking.dto.loginReplyDto;
import ma.ensias.pfaparking.dto.loginRequestDto;
import ma.ensias.pfaparking.service.AuthService;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("api/v1")
public class loginController {

	private final AuthService authService;

	public loginController(AuthService authService) {
		this.authService = authService;
	}

	@PostMapping("/login")
	public ResponseEntity<loginReplyDto> login(@RequestBody loginRequestDto loginDetails) {
		return ResponseEntity.ok(authService.login(loginDetails));
		// @anasElb: for 400 normally the chainfilter will send it when credentials are
		// not correct
	}

	@GetMapping("/logout")
	public ResponseEntity<Void> getMethodName(HttpServletResponse httpServletResponse) {
		this.authService.logout((String) SecurityContextHolder.getContext().getAuthentication().getCredentials());
		return ResponseEntity.ok().build();
	}

}