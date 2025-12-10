package ma.ensias.pfaparking.model;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Data;

@Entity
@Data
@Builder
@Table(name = "reservation", indexes = {@Index(name = "idx_freed_at", columnList = "freedAt"),
		@Index(name = "idx_place_id", columnList = "placeId")})
public class Reservation {

	@Id
	@GeneratedValue(strategy = GenerationType.AUTO)
	private Long id;

	UUID placeId;

	@Builder.Default
	Boolean forlater = false;

	Integer userId;
	LocalDateTime reservedAt;
	LocalDateTime occupiedAt;
	LocalDateTime freedAt;

}
