package ma.ensias.pfaparking.dto;

import javax.management.relation.Role;

import lombok.Data;

@Data
public class loginReplyDto {
	private int id;
	private String name;
	private Role role;
	private String token;
}