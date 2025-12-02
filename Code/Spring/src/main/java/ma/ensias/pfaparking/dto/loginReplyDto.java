package ma.ensias.pfaparking.dto;


import lombok.Data;
import ma.ensias.pfaparking.enums.Role;

@Data
public class loginReplyDto {
	private int id;
	private String name;
	private String fname;	
	private Role role;
	private String token;
}