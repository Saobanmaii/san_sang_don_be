package vn.ptit.pino.controller;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import vn.ptit.pino.dto.VrDtos.*;
import vn.ptit.pino.service.VrSessionService;

@RestController
@RequestMapping("/api")
public class VrSessionController {

    private final VrSessionService vrService;

    public VrSessionController(VrSessionService vrService) {
        this.vrService = vrService;
    }

    @PostMapping("/vr/sessions")
    @ResponseStatus(HttpStatus.CREATED)
    public SessionUploadResponse upload(
            @RequestHeader(value = "X-Device-Key", required = false) String deviceKey,
            @Valid @RequestBody SessionUploadRequest req
    ) {
        return vrService.uploadFromVr(deviceKey, req);
    }

    @GetMapping("/vr/sessions/code/{claimCode}")
    public VrSessionDetailDto getByCode(@PathVariable String claimCode) {
        return vrService.getByCode(claimCode);
    }

    @PostMapping("/vr/sessions/claim")
    public VrSessionDetailDto claim(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ClaimRequest req) {
        Long userId = AuthController.extractUserId(jwt);
        return vrService.claimSession(req.claimCode(), userId);
    }

    @GetMapping("/me/sessions")
    public List<VrSessionDetailDto> mySessions(@AuthenticationPrincipal Jwt jwt) {
        return vrService.listForUser(AuthController.extractUserId(jwt));
    }
}
