
package com.example.traffic_management_system.ml;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

import java.time.LocalDateTime;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class ParkingDataPreProcessor {

    private static final String DATASET_PATH =
            "/datasets/dataset.csv";

    private static final DateTimeFormatter FORMATTER =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    // Represents one row from the CSV dataset
    public static class ParkingRecord {

        private String parkingLotId;
        private int capacity;
        private int occupancy;
        private LocalDateTime lastUpdated;

        public ParkingRecord(String parkingLotId, int capacity,
                             int occupancy, LocalDateTime lastUpdated) {
            this.parkingLotId = parkingLotId;
            this.capacity = capacity;
            this.occupancy = occupancy;
            this.lastUpdated = lastUpdated;
        }

        public String getParkingLotId() {
            return parkingLotId;
        }

        public int getCapacity() {
            return capacity;
        }

        public int getOccupancy() {
            return occupancy;
        }

        public LocalDateTime getLastUpdated() {
            return lastUpdated;
        }
    }

    // Represents one ML training example
    public static class TrainingRecord {

        private String parkingLotId;
        private int capacity;
        private int currentOccupancy;
        private int hour;
        private int dayOfWeek;
        private int targetOccupancy;

        public TrainingRecord(
                String parkingLotId,
                int capacity,
                int currentOccupancy,
                int hour,
                int dayOfWeek,
                int targetOccupancy) {

            this.parkingLotId = parkingLotId;
            this.capacity = capacity;
            this.currentOccupancy = currentOccupancy;
            this.hour = hour;
            this.dayOfWeek = dayOfWeek;
            this.targetOccupancy = targetOccupancy;
        }

        public String getParkingLotId() {
            return parkingLotId;
        }

        public int getCapacity() {
            return capacity;
        }

        public int getCurrentOccupancy() {
            return currentOccupancy;
        }

        public int getHour() {
            return hour;
        }

        public int getDayOfWeek() {
            return dayOfWeek;
        }

        public int getTargetOccupancy() {
            return targetOccupancy;
        }
    }

    // Reads and validates parking records from CSV
    public List<ParkingRecord> loadParkingData() throws IOException {

        List<ParkingRecord> records = new ArrayList<>();

        InputStream inputStream =
                getClass().getResourceAsStream(DATASET_PATH);

        if (inputStream == null) {
            throw new IOException(
                    "Dataset file not found: " + DATASET_PATH);
        }

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(
                        inputStream, StandardCharsets.UTF_8))) {

            String line;
            int lineNumber = 0;

            while ((line = reader.readLine()) != null) {

                lineNumber++;

                if (lineNumber == 1) {
                    continue;
                }

                if (line.isBlank()) {
                    continue;
                }

                String[] values = line.split(",", -1);

                if (values.length != 4) {
                    throw new IOException(
                            "Invalid CSV format at line: " + lineNumber);
                }

                try {
                    String parkingLotId = values[0].trim();
                    int capacity = Integer.parseInt(values[1].trim());
                    int occupancy = Integer.parseInt(values[2].trim());

                    LocalDateTime lastUpdated =
                            LocalDateTime.parse(
                                    values[3].trim(), FORMATTER);

                    if (capacity <= 0) {
                        throw new IOException("Invalid capacity at line: " + lineNumber);
                    }

                    occupancy = Math.max(0, Math.min(occupancy, capacity));

                    records.add(new ParkingRecord(
                            parkingLotId,
                            capacity,
                            occupancy,
                            lastUpdated
                    ));

                } catch (NumberFormatException
                         | DateTimeParseException e) {

                    throw new IOException(
                            "Invalid data at CSV line: " + lineNumber, e);
                }
            }
        }

        return records;
    }

    // Creates training records using occupancy approximately one hour later
    public List<TrainingRecord> createTrainingRecords()
            throws IOException {

        List<ParkingRecord> records = loadParkingData();
        List<TrainingRecord> trainingRecords = new ArrayList<>();

        // Sort records by parking lot and timestamp
        records.sort(
                Comparator.comparing(ParkingRecord::getParkingLotId)
                        .thenComparing(ParkingRecord::getLastUpdated)
        );

        for (int i = 0; i < records.size(); i++) {

            ParkingRecord current = records.get(i);

            LocalDateTime targetTime =
                    current.getLastUpdated().plusHours(1);

            ParkingRecord nearestRecord = null;
            long smallestDifference = Long.MAX_VALUE;

            // Only check later records from the same parking lot
            for (int j = i + 1; j < records.size(); j++) {

                ParkingRecord future = records.get(j);

                if (!current.getParkingLotId().equals(
                        future.getParkingLotId())) {
                    break;
                }

                long difference = Math.abs(
                        Duration.between(
                                targetTime,
                                future.getLastUpdated()
                        ).toMinutes()
                );

                if (difference <= 15
                        && difference < smallestDifference) {

                    smallestDifference = difference;
                    nearestRecord = future;
                }

                // Records are sorted, so later records cannot be closer
                if (future.getLastUpdated().isAfter(targetTime.plusMinutes(15))) {
                    break;
                }
            }

            if (nearestRecord != null) {

                trainingRecords.add(new TrainingRecord(
                        current.getParkingLotId(),
                        current.getCapacity(),
                        current.getOccupancy(),
                        current.getLastUpdated().getHour(),
                        current.getLastUpdated().getDayOfWeek().getValue(),
                        nearestRecord.getOccupancy()
                ));
            }
        }

        return trainingRecords;
    }
}
