package com.example.traffic_management_system.respository;

import com.example.traffic_management_system.entity.ParkingLot;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ParkingLotRepo extends JpaRepository<ParkingLot,Long> {
}
