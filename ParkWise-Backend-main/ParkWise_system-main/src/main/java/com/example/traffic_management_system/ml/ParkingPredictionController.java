package com.example.traffic_management_system.ml;

import com.example.traffic_management_system.entity.ParkingSlot;
import com.example.traffic_management_system.entity.SlotStatus;
import com.example.traffic_management_system.respository.ParkingSlotRepo;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/parking-predictions")
public class ParkingPredictionController {

    private final ParkingOccupancyModel parkingOccupancyModel;
    private final ParkingSlotRepo parkingSlotRepo;

    public ParkingPredictionController(
            ParkingOccupancyModel parkingOccupancyModel,
            ParkingSlotRepo parkingSlotRepo) {

        this.parkingOccupancyModel = parkingOccupancyModel;
        this.parkingSlotRepo = parkingSlotRepo;
    }

    // Existing POST API
    @PostMapping
    public ResponseEntity<ParkingPredictionResponse> predict(
            @RequestBody ParkingPredictionRequest request) {

        int capacity = request.getCapacity();
        int occupancy = request.getCurrentOccupancy();
        int hour = request.getHour();
        int dayOfWeek = request.getDayOfWeek();

        if (capacity <= 0
                || occupancy < 0
                || occupancy > capacity
                || hour < 0
                || hour > 23
                || dayOfWeek < 1
                || dayOfWeek > 7) {

            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok(
                generatePrediction(capacity, occupancy, hour, dayOfWeek)
        );
    }

    // New API: prediction for an individual parking lot
    @GetMapping("/lot/{lotId}")
    public ResponseEntity<ParkingPredictionResponse> predictForLot(
            @PathVariable Long lotId) {

        List<ParkingSlot> slots =
                parkingSlotRepo.findByParkingLotParkingLotId(lotId);

        if (slots == null || slots.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        // Actual capacity = total slot records for this lot
        int capacity = slots.size();

        // Count currently occupied slots
        int occupancy = (int) slots.stream()
                .filter(slot -> slot.getSlotStatus() == SlotStatus.OCCUPIED)
                .count();

        int hour = LocalTime.now().getHour();

        // Monday = 1, Sunday = 7
        int dayOfWeek = LocalDate.now().getDayOfWeek().getValue();

        ParkingPredictionResponse response =
                generatePrediction(
                        capacity,
                        occupancy,
                        hour,
                        dayOfWeek
                );

        return ResponseEntity.ok(response);
    }

    private ParkingPredictionResponse generatePrediction(
            int capacity,
            int occupancy,
            int hour,
            int dayOfWeek) {

        int predictedOccupancy =
                parkingOccupancyModel.predictOccupancy(
                        capacity,
                        occupancy,
                        hour,
                        dayOfWeek
                );

        // Keep predicted occupancy within valid capacity
        predictedOccupancy = Math.max(
                0,
                Math.min(capacity, predictedOccupancy)
        );

        int availableSlots = capacity - predictedOccupancy;

        double demandPercentage =
                (predictedOccupancy * 100.0) / capacity;

        return new ParkingPredictionResponse(
                predictedOccupancy,
                availableSlots,
                demandPercentage
        );
    }
}