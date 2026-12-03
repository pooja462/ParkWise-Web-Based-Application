
        package com.example.traffic_management_system.service;

import com.example.traffic_management_system.entity.ParkingLot;
import com.example.traffic_management_system.respository.ParkingLotRepo;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.util.List;

@Service
public class ParkingLotService {

    private final ParkingLotRepo parkingLotRepo;

    public ParkingLotService(ParkingLotRepo parkingLotRepo) {
        this.parkingLotRepo = parkingLotRepo;
    }

    public ParkingLot createParkingLot(
            String location,
            String name,
            Long totalSlots,
            Integer totalFloors,
            Long pricePerHour,
            LocalTime openTime,
            LocalTime closeTime,
            boolean isActive
    ) {

        validateParkingLot(
                location,
                name,
                totalSlots,
                totalFloors,
                pricePerHour,
                openTime,
                closeTime
        );

        ParkingLot parkingLot = new ParkingLot();

        parkingLot.setParkingLotName(name.trim());
        parkingLot.setLocation(location.trim());
        parkingLot.setTotalSlots(totalSlots);
        parkingLot.setTotalFloors(totalFloors);
        parkingLot.setPricePerHour(pricePerHour);
        parkingLot.setOpenTime(openTime);
        parkingLot.setCloseTime(closeTime);
        parkingLot.setActive(isActive);

        return parkingLotRepo.save(parkingLot);
    }

    public ParkingLot updateParkingLot(
            Long parkingLotId,
            ParkingLot updatedLot
    ) {

        ParkingLot existingLot = parkingLotRepo.findById(parkingLotId)
                .orElseThrow(() ->
                        new RuntimeException("Parking lot not found"));

        validateParkingLot(
                updatedLot.getLocation(),
                updatedLot.getParkingLotName(),
                updatedLot.getTotalSlots(),
                updatedLot.getTotalFloors(),
                updatedLot.getPricePerHour(),
                updatedLot.getOpenTime(),
                updatedLot.getCloseTime()
        );

        existingLot.setParkingLotName(
                updatedLot.getParkingLotName().trim()
        );

        existingLot.setLocation(
                updatedLot.getLocation().trim()
        );

        existingLot.setTotalSlots(
                updatedLot.getTotalSlots()
        );

        existingLot.setPricePerHour(
                updatedLot.getPricePerHour()
        );

        existingLot.setOpenTime(
                updatedLot.getOpenTime()
        );

        existingLot.setCloseTime(
                updatedLot.getCloseTime()
        );
        existingLot.setTotalFloors(
                updatedLot.getTotalFloors()
        );
        existingLot.setActive(
                updatedLot.isActive()
        );

        return parkingLotRepo.save(existingLot);
    }

    public ParkingLot getLotById(Long parkingLotId) {

        return parkingLotRepo.findById(parkingLotId)
                .orElseThrow(() ->
                        new RuntimeException("Parking lot not found"));
    }

    public List<ParkingLot> getAllLots() {
        return parkingLotRepo.findAll();
    }

    public ParkingLot deleteLot(Long parkingLotId) {

        ParkingLot parkingLot = parkingLotRepo.findById(parkingLotId)
                .orElseThrow(() ->
                        new RuntimeException("Parking lot not found"));

        parkingLotRepo.delete(parkingLot);

        return parkingLot;
    }

    private void validateParkingLot(
            String location,
            String name,
            Long totalSlots,
            Integer totalFloors,
            Long pricePerHour,
            LocalTime openTime,
            LocalTime closeTime
    ) {

        if (name == null || name.isBlank()) {
            throw new RuntimeException(
                    "Parking lot name cannot be empty"
            );
        }

        if (location == null || location.isBlank()) {
            throw new RuntimeException(
                    "Location cannot be empty"
            );
        }

        if (totalSlots == null || totalSlots <= 0) {
            throw new RuntimeException(
                    "Total slots must be greater than 0"
            );
        }

        // NEW
        if (totalFloors == null || totalFloors <= 0) {
            throw new RuntimeException(
                    "Total floors must be greater than 0"
            );
        }

        if (pricePerHour == null || pricePerHour < 0) {
            throw new RuntimeException(
                    "Price per hour cannot be negative"
            );
        }

        if (openTime == null) {
            throw new RuntimeException(
                    "Open time is required"
            );
        }

        if (closeTime == null) {
            throw new RuntimeException(
                    "Close time is required"
            );
        }

        if (!openTime.isBefore(closeTime)) {
            throw new RuntimeException(
                    "Open time must be before close time"
            );
        }
    }
}
