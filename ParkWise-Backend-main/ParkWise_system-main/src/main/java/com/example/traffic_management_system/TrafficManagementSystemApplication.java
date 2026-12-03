package com.example.traffic_management_system;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class TrafficManagementSystemApplication {

	public static void main(String[] args) {
		SpringApplication.run(TrafficManagementSystemApplication.class, args);
	}
}