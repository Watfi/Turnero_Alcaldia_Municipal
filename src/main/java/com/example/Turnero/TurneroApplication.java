package com.example.Turnero;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class TurneroApplication {

	public static void main(String[] args) {
		SpringApplication.run(TurneroApplication.class, args);
	}

}
