package vn.ptit.pino.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import vn.ptit.pino.config.PinoProperties;
import vn.ptit.pino.model.UserAccount;

@Service
public class JwtService {

    private final JwtEncoder encoder;
    private final PinoProperties props;

    public JwtService(JwtEncoder encoder, PinoProperties props) {
        this.encoder = encoder;
        this.props = props;
    }

    public String createToken(UserAccount user) {
        Instant now = Instant.now();
        int ttl = props.jwt() != null && props.jwt().ttlHours() > 0 ? props.jwt().ttlHours() : 720;
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("pino-backend")
                .issuedAt(now)
                .expiresAt(now.plus(ttl, ChronoUnit.HOURS))
                .subject(user.getEmail())
                .claim("uid", user.getId())
                .claim("role", user.getRole())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
