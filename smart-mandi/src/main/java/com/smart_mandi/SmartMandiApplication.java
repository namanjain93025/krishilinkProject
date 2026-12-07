package com.smart_mandi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SmartMandiApplication {

	public static void main(String[] args) {
		SpringApplication.run(SmartMandiApplication.class, args);
	}

}
