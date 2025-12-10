package ma.ensias.pfaparking.session;

import java.io.IOException;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import ma.ensias.pfaparking.service.UserService;

@Component
public class SessionFilter extends OncePerRequestFilter {

	private final SessionRegistry sessionRegistry;
	private final UserService userService;

	public SessionFilter(SessionRegistry sessionRegistry, UserService userService) {
		this.sessionRegistry = sessionRegistry;
		this.userService = userService;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
			throws ServletException, IOException {

		// deny if sessionId not found in the header
		final String sessionId = request.getHeader(HttpHeaders.AUTHORIZATION);
		if (sessionId == null || sessionId.length() == 0) {
			chain.doFilter(request, response);
			return;
		}

		// deny if there is no username linked to the sessionId
		final String username = sessionRegistry.getUsernameforSession(sessionId.substring(7)); // @anasELB : substring
																								// => remove "Bearer "
		if (username == null) {
			chain.doFilter(request, response);
			return;
		}

		// if there is a user linked to the given sessionId, then create the user and
		// give it to spring security
		final UserDetails currentUser = userService.loadUserByUsername(username);
		final UsernamePasswordAuthenticationToken token = new UsernamePasswordAuthenticationToken(currentUser,
				sessionId, // will be handy when implementing logout
				currentUser.getAuthorities()

		);

		token.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
		SecurityContextHolder.getContext().setAuthentication(token);
		chain.doFilter(request, response);

	}
}
