package ma.ensias.pfaparking.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import ma.ensias.pfaparking.dto.ParkingReplyDto;
import ma.ensias.pfaparking.dto.PlaceReplyDto;
import ma.ensias.pfaparking.model.Parking;
import ma.ensias.pfaparking.model.Place;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ParkingMapper {

	List<ParkingReplyDto> toParkingDtoList(List<Parking> parkings);

	@Mapping(source = "title", target = "name")
	ParkingReplyDto toParkingDto(Parking parking);

	PlaceReplyDto toPlaceDto(Place place);

}