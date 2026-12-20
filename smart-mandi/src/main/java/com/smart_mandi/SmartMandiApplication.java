package com.smart_mandi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.smart_mandi.config.RailwayRuntime;

@SpringBootApplication
@EnableScheduling
public class SmartMandiApplication {

	public static void main(String[] args) {
		RailwayRuntime.apply();
		SpringApplication.run(SmartMandiApplication.class, args);
	}

}
