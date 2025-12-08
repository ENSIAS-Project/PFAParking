package ma.ensias.pfaparking.contoller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;

import ma.ensias.pfaparking.dto.ChangeDTO;
import ma.ensias.pfaparking.dto.loginReplyDto;
import ma.ensias.pfaparking.dto.loginRequestDto;
import ma.ensias.pfaparking.enums.Role;
import ma.ensias.pfaparking.model.UserModel;
import ma.ensias.pfaparking.repository.UserRepository;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
public class userControllerTest {

	@Autowired
	private TestRestTemplate restTemplate;
	@Autowired
	private PasswordEncoder passEncoder;
	@Autowired
	private UserRepository userRepository;

	private final String TEST_USERNAME = "testuser";
	private final String TEST_PASSWORD = "password123";
	private final String NEW_TEST_PASSWORD = "newTestPass";
	private String token = "";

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
	public void changing_password_should_return_200() {
		// login first
		loginRequestDto req = new loginRequestDto();
		req.setUsername(TEST_USERNAME);
		req.setPassword(TEST_PASSWORD);
		ResponseEntity<loginReplyDto> resp = restTemplate.postForEntity("/api/v1/login", req, loginReplyDto.class);
		assertEquals(HttpStatus.OK, resp.getStatusCode());
		assertNotNull(resp.getBody(), "Response body should not be null");
		// save token
		token = resp.getBody().getToken();
		ChangeDTO changes = new ChangeDTO(NEW_TEST_PASSWORD);
		HttpHeaders headers = new HttpHeaders();
		headers.add("Authorization", token);
		HttpEntity<ChangeDTO> payload = new HttpEntity<>(changes, headers);
		ResponseEntity<Void> chresp = restTemplate.postForEntity("api/v1/user/change", payload, Void.class);
		assertEquals(HttpStatus.OK, chresp.getStatusCode());
		// check password has been changed
		UserModel user = userRepository.findByUsername(TEST_USERNAME).orElseThrow();
		assertTrue(passEncoder.matches(NEW_TEST_PASSWORD, user.getHashpass()), "the password did not change");
	}

	@Test
	public void changing_password_without_login_return_401() {
		ChangeDTO changes = new ChangeDTO(NEW_TEST_PASSWORD);
		ResponseEntity<Void> chresp = restTemplate.postForEntity("api/v1/user/change", changes, Void.class);
		assertEquals(HttpStatus.UNAUTHORIZED, chresp.getStatusCode());
		// check password has not been changed
		UserModel user = userRepository.findByUsername(TEST_USERNAME).orElseThrow();
		assertTrue(passEncoder.matches(TEST_PASSWORD, user.getHashpass()), "the password has been changed");
	}
}
