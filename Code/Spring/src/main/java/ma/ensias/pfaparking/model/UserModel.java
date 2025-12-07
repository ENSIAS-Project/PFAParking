package ma.ensias.pfaparking.model;

import java.util.Collection;

import org.jspecify.annotations.Nullable;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import ma.ensias.pfaparking.enums.Role;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity(name = "users")
public class UserModel implements UserDetails {

	@Id
	@GeneratedValue(strategy = GenerationType.AUTO)
	@Column(name = "User_Id")
	private Integer id;

	@Column
	private String username;

	@Column
	private String name;

	@Column
	private String fname;

	@Column
	@JsonIgnore
	private String hashpass;

	@Enumerated(EnumType.ORDINAL)
	private Role role;

	// @anasElb : those ovverides needed for UserDetails
	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		if (role == null) {
			return java.util.Collections.emptyList();
		}
		return java.util.Collections.singletonList((GrantedAuthority) () -> Role.fromRole(role));
	}

	@Override
	public @Nullable String getPassword() {
		return this.hashpass;
	}

	@Override
	public String getUsername() {
		return this.username;
	}

}
