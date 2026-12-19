package com.smart_mandi.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.dto.MandiRecommendationDto;
import com.smart_mandi.dto.farmer.FarmerCropDto;
import com.smart_mandi.dto.farmer.FarmerCropRequest;
import com.smart_mandi.dto.farmer.FarmerDashboardDto;
import com.smart_mandi.dto.farmer.SaveMandiRequest;
import com.smart_mandi.dto.farmer.SavedMandiDto;
import com.smart_mandi.service.FarmerService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/farmer")
@PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
@RequiredArgsConstructor
public class FarmerController {

    private final FarmerService farmerService;

    @GetMapping("/dashboard")
    public FarmerDashboardDto getDashboard(@AuthenticationPrincipal Jwt jwt) {
        return farmerService.getDashboard(extractUserId(jwt));
    }

    @GetMapping("/saved-mandis")
    public List<SavedMandiDto> getSavedMandis(@AuthenticationPrincipal Jwt jwt) {
        return farmerService.getSavedMandis(extractUserId(jwt));
    }

    @PostMapping("/saved-mandis")
    public ResponseEntity<SavedMandiDto> saveMandi(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody SaveMandiRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(farmerService.saveMandi(extractUserId(jwt), request));
    }

    @DeleteMapping("/saved-mandis/{id}")
    public ResponseEntity<Void> deleteSavedMandi(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {
        farmerService.deleteSavedMandi(extractUserId(jwt), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/crops")
    public List<FarmerCropDto> getCrops(@AuthenticationPrincipal Jwt jwt) {
        return farmerService.getCrops(extractUserId(jwt));
    }

    @PostMapping("/crops")
    public ResponseEntity<FarmerCropDto> createCrop(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody FarmerCropRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(farmerService.createCrop(extractUserId(jwt), request));
    }

    @PutMapping("/crops/{id}")
    public FarmerCropDto updateCrop(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody FarmerCropRequest request) {
        return farmerService.updateCrop(extractUserId(jwt), id, request);
    }

    @DeleteMapping("/crops/{id}")
    public ResponseEntity<Void> deleteCrop(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {
        farmerService.deleteCrop(extractUserId(jwt), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/recommendations")
    public List<MandiRecommendationDto> getPersonalizedRecommendations(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) Long cropId,
            @RequestParam(defaultValue = "100") double radius,
            @RequestParam(defaultValue = "18") BigDecimal costPerKm) {
        return farmerService.getPersonalizedRecommendations(extractUserId(jwt), cropId, radius, costPerKm);
    }

    private Long extractUserId(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }
}
