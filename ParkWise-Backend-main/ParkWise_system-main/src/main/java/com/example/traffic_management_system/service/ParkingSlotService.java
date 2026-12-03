
package com.example.traffic_management_system.service;

import com.example.traffic_management_system.entity.ParkingLot;
import com.example.traffic_management_system.entity.ParkingSlot;
import com.example.traffic_management_system.respository.ParkingLotRepo;
import com.example.traffic_management_system.respository.ParkingSlotRepo;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ParkingSlotService {

    private final ParkingSlotRepo parkingSlotRepo;
    private final ParkingLotRepo parkingLotRepo;

    public ParkingSlotService(
            ParkingSlotRepo parkingSlotRepo,
            ParkingLotRepo parkingLotRepo
    ) {
        this.parkingSlotRepo = parkingSlotRepo;
        this.parkingLotRepo = parkingLotRepo;
    }

    public ParkingSlot saveParkingSlot(ParkingSlot parkingSlot) {

        if (parkingSlot.getSlotNumber() <= 0) {
            throw new RuntimeException("Invalid slot number");
        }

        if (parkingSlot.getFloor() < 0) {
            throw new RuntimeException("Invalid floor");
        }

        if (parkingSlot.getSlotStatus() == null) {
            throw new RuntimeException("Slot status required");
        }

        if (parkingSlot.getParkingLot() == null ||
                parkingSlot.getParkingLot().getParkingLotId() == null) {
            throw new RuntimeException("Parking lot required");
        }

        Long lotId = parkingSlot.getParkingLot().getParkingLotId();

        ParkingLot lot = parkingLotRepo.findById(lotId)
                .orElseThrow(() ->
                        new RuntimeException("Parking lot not found"));

        if (!lot.isActive()) {
            throw new RuntimeException(
                    "Cannot create slot in inactive parking lot"
            );
        }

        boolean duplicate =
                parkingSlotRepo
                        .existsByParkingLotParkingLotIdAndSlotNumberAndFloor(
                                lotId,
                                parkingSlot.getSlotNumber(),
                                parkingSlot.getFloor()
                        );

        if (duplicate) {
            throw new RuntimeException(
                    "Slot number already exists on this floor"
            );
        }

        parkingSlot.setParkingLot(lot);

        return parkingSlotRepo.save(parkingSlot);
    }

    public ParkingSlot getParkingSlot(Long parkingSlotId) {

        return parkingSlotRepo.findById(parkingSlotId)
                .orElseThrow(() ->
                        new RuntimeException("Parking slot not found"));
    }

    public List<ParkingSlot> getAllSlots() {
        return parkingSlotRepo.findAll();
    }

    // Get slots belonging to a particular parking lot
    public List<ParkingSlot> getSlotsByLot(Long lotId) {

        if (!parkingLotRepo.existsById(lotId)) {
            throw new RuntimeException("Parking lot not found");
        }

        return parkingSlotRepo
                .findByParkingLotParkingLotId(lotId);
    }

    public ParkingSlot updateParkingSlot(
            Long parkingSlotId,
            ParkingSlot updatedSlot
    ) {

        ParkingSlot slot = parkingSlotRepo.findById(parkingSlotId)
                .orElseThrow(() ->
                        new RuntimeException("Parking slot not found"));

        if (updatedSlot.getSlotNumber() <= 0) {
            throw new RuntimeException("Invalid slot number");
        }

        if (updatedSlot.getFloor() < 0) {
            throw new RuntimeException("Invalid floor");
        }

        if (updatedSlot.getSlotStatus() == null) {
            throw new RuntimeException("Slot status required");
        }

        if (updatedSlot.getParkingLot() == null ||
                updatedSlot.getParkingLot().getParkingLotId() == null) {
            throw new RuntimeException("Parking lot required");
        }

        Long lotId = updatedSlot.getParkingLot().getParkingLotId();

        ParkingLot lot = parkingLotRepo.findById(lotId)
                .orElseThrow(() ->
                        new RuntimeException("Parking lot not found"));

        if (!lot.isActive()) {
            throw new RuntimeException(
                    "Cannot assign slot to inactive parking lot"
            );
        }

        boolean changed =
                !lotId.equals(slot.getParkingLot().getParkingLotId())
                        || updatedSlot.getSlotNumber() != slot.getSlotNumber()
                        || updatedSlot.getFloor() != slot.getFloor();

        if (changed) {

            boolean duplicate =
                    parkingSlotRepo
                            .existsByParkingLotParkingLotIdAndSlotNumberAndFloor(
                                    lotId,
                                    updatedSlot.getSlotNumber(),
                                    updatedSlot.getFloor()
                            );

            if (duplicate) {
                throw new RuntimeException(
                        "Slot number already exists on this floor"
                );
            }
        }

        slot.setSlotNumber(updatedSlot.getSlotNumber());
        slot.setFloor(updatedSlot.getFloor());
        slot.setSlotStatus(updatedSlot.getSlotStatus());
        slot.setParkingLot(lot);

        return parkingSlotRepo.save(slot);
    }

    public ParkingSlot deleteSlot(Long id) {

        ParkingSlot slot = parkingSlotRepo.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Parking slot not found"));

        parkingSlotRepo.delete(slot);

        return slot;
    }
}
