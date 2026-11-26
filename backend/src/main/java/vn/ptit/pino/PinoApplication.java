package vn.ptit.pino;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class PinoApplication {
    public static void main(String[] args) {
        SpringApplication.run(PinoApplication.class, args);
    }
}
