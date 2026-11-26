package vn.ptit.pino.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "pino")
public record PinoProperties(Jwt jwt, Vr vr, Cors cors) {

    public record Jwt(String secret, int ttlHours) {}

    public record Vr(String deviceKey, int codeTtlHours) {}

    public record Cors(List<String> origins) {}
}
