package ma.ensias.pfaparking.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class ReservationReplyDto {

	private String id;
	private LocalDateTime dueDate;
	private String qrcode;
}
