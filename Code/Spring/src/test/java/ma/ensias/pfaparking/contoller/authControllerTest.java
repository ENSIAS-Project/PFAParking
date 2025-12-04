package ma.ensias.pfaparking.contoller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertFalse;

import ma.ensias.pfaparking.dto.loginReplyDto;
import ma.ensias.pfaparking.dto.loginRequestDto;
import ma.ensias.pfaparking.enums.Role;
import ma.ensias.pfaparking.model.UserModel;
import ma.ensias.pfaparking.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
public class authControllerTest {

	@Autowired
	private TestRestTemplate restTemplate;
	@Autowired
	private PasswordEncoder passEncoder;
	@Autowired
	private UserRepository userRepository;

	private final String TEST_USERNAME = "testuser";
	private final String TEST_PASSWORD = "password123";

	@BeforeEach
	public void setup() throws Exception {
		userRepository.deleteAll(); // clean db before each test and then add a mock user
		UserModel user = new UserModel();
		user.setUsername(TEST_USERNAME);
		user.setHashpass(passEncoder.encode(TEST_PASSWORD));
		user.setRole(Role.USER);
		userRepository.save(user);
	}

	@Test
	public void login_should_return_200() {
		loginRequestDto req = new loginRequestDto();
		req.setUsername(TEST_USERNAME);
		req.setPassword(TEST_PASSWORD);
		ResponseEntity<loginReplyDto> resp = restTemplate.postForEntity("/api/v1/login", req, loginReplyDto.class);
		assertEquals(HttpStatus.OK, resp.getStatusCode());
		assertNotNull(resp.getBody(), "Response body should not be null");
		String token = resp.getBody().getToken();
		assertNotNull(token, "Token should not be null");
		assertEquals(resp.getBody().getRole(), Role.USER);
		assertFalse(token.trim().isEmpty(), "Token should not be empty");
	}

	@Test
	public void bad_credentials_should_return_401() {
		loginRequestDto req = new loginRequestDto();
		req.setUsername("basCredentials");
		req.setPassword("baad_Very_Baad_Easter_Egg_from_Anas");
		ResponseEntity<Object> resp = restTemplate.postForEntity("/api/v1/login", req, Object.class);
		assertEquals(HttpStatus.UNAUTHORIZED, resp.getStatusCode());
	}
}
