
package com.example.traffic_management_system.ml;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ParkingMLConfig {

    @Bean
    public ParkingOccupancyModel parkingOccupancyModel() {
        return new ParkingOccupancyModel();
    }

    @Bean
    public CommandLineRunner trainParkingModel(
            ParkingOccupancyModel parkingOccupancyModel) {

        return args -> {
            parkingOccupancyModel.trainAndEvaluate();
        };
    }
}
