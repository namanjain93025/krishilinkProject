package com.smart_mandi.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
//noting so important
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.dto.admin.AdminUserUpdateRequest;
import com.smart_mandi.dto.admin.HistoricalRecoveryResult;
import com.smart_mandi.dto.admin.TransportProviderRequest;
import com.smart_mandi.dto.admin.WarehouseRequest;
import com.smart_mandi.dto.auth.UserProfileDto;
import com.smart_mandi.entity.SyncLog;
import com.smart_mandi.entity.TransportProvider;
import com.smart_mandi.entity.Warehouse;
import com.smart_mandi.service.AdminService;
import com.smart_mandi.service.HistoricalSyncService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final HistoricalSyncService historicalSyncService;

    @PostMapping("/sync")
    public Map<String, String> triggerSync() {
        adminService.triggerManualSync();
        return Map.of("message", "Synchronization attempt finished. Check sync logs.");
    }

    @PostMapping("/historical-sync")
    public HistoricalRecoveryResult triggerHistoricalSync(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String state,
            @RequestParam(defaultValue = "false") boolean dryRun) {
        return historicalSyncService.recoverHistoricalPrices(fromDate, toDate, state, dryRun);
    }

    @GetMapping("/sync-logs")
    public List<SyncLog> getSyncLogs() {
        return adminService.getSyncLogs();
    }

    @GetMapping("/users")
    public List<UserProfileDto> listUsers() {
        return adminService.listUsers();
    }

    @PatchMapping("/users/{id}")
    public UserProfileDto updateUser(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @RequestBody AdminUserUpdateRequest request) {
        return adminService.updateUser(Long.parseLong(jwt.getSubject()), id, request);
    }

    @GetMapping("/warehouses")
    public List<Warehouse> listWarehouses() {
        return adminService.listWarehouses();
    }

    @PostMapping("/warehouses")
    public ResponseEntity<Warehouse> createWarehouse(@Valid @RequestBody WarehouseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createWarehouse(request));
    }

    @PutMapping("/warehouses/{id}")
    public Warehouse updateWarehouse(
            @PathVariable Long id,
            @Valid @RequestBody WarehouseRequest request) {
        return adminService.updateWarehouse(id, request);
    }

    @DeleteMapping("/warehouses/{id}")
    public ResponseEntity<Void> deleteWarehouse(@PathVariable Long id) {
        adminService.deleteWarehouse(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/transport")
    public List<TransportProvider> listTransportProviders() {
        return adminService.listTransportProviders();
    }

    @PostMapping("/transport")
    public ResponseEntity<TransportProvider> createTransportProvider(
            @Valid @RequestBody TransportProviderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createTransportProvider(request));
    }

    @PutMapping("/transport/{id}")
    public TransportProvider updateTransportProvider(
            @PathVariable Long id,
            @Valid @RequestBody TransportProviderRequest request) {
        return adminService.updateTransportProvider(id, request);
    }

    @DeleteMapping("/transport/{id}")
    public ResponseEntity<Void> deleteTransportProvider(@PathVariable Long id) {
        adminService.deleteTransportProvider(id);
        return ResponseEntity.noContent().build();
    }
}
