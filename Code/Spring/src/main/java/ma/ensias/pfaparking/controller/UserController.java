package ma.ensias.pfaparking.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ma.ensias.pfaparking.dto.ChangeDTO;
import ma.ensias.pfaparking.model.UserModel;
import ma.ensias.pfaparking.service.UserManagmentService;

import java.util.NoSuchElementException;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("api/v1/user")
public class UserController {

	private final UserManagmentService userManagmentService;

	public UserController(UserManagmentService userManagmentService) {
		this.userManagmentService = userManagmentService;
	}

	@PostMapping("/change")
	public ResponseEntity<Void> chage(Authentication authentication, @RequestBody ChangeDTO changes) {
		try {
			this.userManagmentService.change(changes, (UserModel) authentication.getPrincipal());
			return ResponseEntity.ok().build();
		} catch (NoSuchElementException e) {
			return ResponseEntity.badRequest().build();
		}
	}
}
