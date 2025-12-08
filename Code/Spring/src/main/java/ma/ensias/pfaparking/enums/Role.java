package ma.ensias.pfaparking.enums;

public enum Role {
	ADMINISTRATOR("ROLE_ADMIN"), USER("ROLE_USER");

	private final String value;

	Role(String value) {
		this.value = value;
	}

	public static Role fromValue(String v) {
		switch (v) {
			case "ROLE_ADMIN" :
				return Role.ADMINISTRATOR;
			case "ROLE_USER" :
				return Role.USER;
			default :
				throw new IllegalArgumentException("Unknown role: " + v);
		}
	}

	public static String fromRole(Role r) {
		return r.value;
	}
}
