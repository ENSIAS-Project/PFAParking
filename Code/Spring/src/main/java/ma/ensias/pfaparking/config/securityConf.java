package ma.ensias.pfaparking.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import jakarta.servlet.http.HttpServletResponse;
import ma.ensias.pfaparking.service.UserService;
import ma.ensias.pfaparking.session.SessionFilter;

@Configuration
@EnableWebSecurity
public class securityConf {

	@Bean
	AuthenticationManager authenticationManager(UserService userService, PasswordEncoder passwordEncoder) {
		DaoAuthenticationProvider authenticationProvider = new DaoAuthenticationProvider(userService);
		authenticationProvider.setPasswordEncoder(passwordEncoder);
		return new ProviderManager(authenticationProvider);
	}

	@Bean
	PasswordEncoder passwordEncoder() {
		return PasswordEncoderFactories.createDelegatingPasswordEncoder();
	}

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http, SessionFilter sessionFilter) throws Exception {
		http.csrf(AbstractHttpConfigurer::disable) // we need to disable csrf in singlePageApplications
				.cors(AbstractHttpConfigurer::disable).exceptionHandling(httpSecurityExceptionHandlingConfigurer -> {
					httpSecurityExceptionHandlingConfigurer
							.authenticationEntryPoint((request, response, authException) -> {
								response.sendError(HttpServletResponse.SC_UNAUTHORIZED, authException.getMessage());
							}); // 401 in order for angular to relaunch login procedure
				})
				.authorizeHttpRequests((auth) -> auth.requestMatchers("/api/v1/login").permitAll()
						.requestMatchers("/api/v1/**").authenticated().requestMatchers("/**").permitAll())
				.addFilterBefore(sessionFilter, UsernamePasswordAuthenticationFilter.class); // adding a filter to
																								// spring security
																								// filterchain
		return http.build();
	}

}
