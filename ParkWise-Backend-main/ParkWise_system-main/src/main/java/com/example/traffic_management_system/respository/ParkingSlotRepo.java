package com.example.traffic_management_system.respository;

import com.example.traffic_management_system.entity.ParkingSlot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ParkingSlotRepo
        extends JpaRepository<ParkingSlot, Long> {

    boolean existsByParkingLotParkingLotIdAndSlotNumberAndFloor(
            Long parkingLotId,
            int slotNumber,
            int floor
    );

    List<ParkingSlot> findByParkingLotParkingLotId(Long parkingLotId);
}