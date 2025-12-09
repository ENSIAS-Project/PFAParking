package ma.ensias.pfaparking.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ma.ensias.pfaparking.model.Reservation;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

	@Query("SELECT r FROM Reservation r " + "WHERE r.freedAt IS NULL " + "AND r.reservedAt = ("
			+ "SELECT MAX(r2.reservedAt) " + "FROM Reservation r2 " + "WHERE r2.placeId = r.placeId "
			+ "AND r2.freedAt IS NULL )" + "ORDER BY r.placeId ASC") // @Anaselb : business logic assume this list is
																		// sorted
	List<Reservation> findLatestActiveReservations();

	@Query("SELECT r FROM Reservation r WHERE r.userId = :userId AND r.reservedAt IS NOT NULL AND r.occupiedAt IS NULL")
	Optional<Reservation> findPendingReservation(@Param("userId") Integer userId);

	Optional<Reservation> findByPlaceIdAndUserIdAndFreedAtIsNull(UUID placeId, Integer userId);
}
