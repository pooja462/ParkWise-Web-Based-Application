
package com.example.traffic_management_system.ml;

public class ParkingPredictionResponse {

    private int predictedOccupancy;
    private int availableSlots;
    private double demandPercentage;

    public ParkingPredictionResponse(
            int predictedOccupancy,
            int availableSlots,
            double demandPercentage) {

        this.predictedOccupancy = predictedOccupancy;
        this.availableSlots = availableSlots;
        this.demandPercentage = demandPercentage;
    }

    public int getPredictedOccupancy() {
        return predictedOccupancy;
    }

    public int getAvailableSlots() {
        return availableSlots;
    }

    public double getDemandPercentage() {
        return demandPercentage;
    }
}
