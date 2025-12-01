package ma.ensias.pfaparking.session;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Component;

@Component
public class SessionRegistry {
	private static final Map<String, String> sessions = new HashMap<>();

	public String registerSession(final String username) {
		if (username == null) {
			throw new IllegalArgumentException("Username cannot be null");
		}
		String s = generateSessionId();
		sessions.put(s, username);
		return s;
	}

	public void removeSession(final String sessionId) {
		if (sessionId == null) {
			throw new IllegalArgumentException("sessionId cannot be null");
		}
		sessions.remove(sessionId);
	}

	public String getUsernameforSession(final String sessionId) {
		return sessions.get(sessionId);
	}

	private String generateSessionId() {
		return new String(Base64.getEncoder().encode(UUID.randomUUID().toString().getBytes(StandardCharsets.UTF_8)));
	}
}
