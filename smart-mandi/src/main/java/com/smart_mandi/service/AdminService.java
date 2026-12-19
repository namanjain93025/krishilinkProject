package com.smart_mandi.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.admin.AdminUserUpdateRequest;
import com.smart_mandi.dto.admin.TransportProviderRequest;
import com.smart_mandi.dto.admin.WarehouseRequest;
import com.smart_mandi.dto.auth.UserProfileDto;
import com.smart_mandi.entity.SyncLog;
import com.smart_mandi.entity.TransportProvider;
import com.smart_mandi.entity.User;
import com.smart_mandi.entity.Warehouse;
import com.smart_mandi.enums.AccountStatus;
import com.smart_mandi.repository.SyncLogRepository;
import com.smart_mandi.repository.TransportProviderRepository;
import com.smart_mandi.repository.UserRepository;
import com.smart_mandi.repository.WarehouseRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final SyncLogRepository syncLogRepository;
    private final WarehouseRepository warehouseRepository;
    private final TransportProviderRepository transportProviderRepository;
    private final RefreshTokenService refreshTokenService;
    private final MandiPriceSyncService syncService;

    public void triggerManualSync() {
        syncService.syncPrices();
    }

    @Transactional(readOnly = true)
    public List<SyncLog> getSyncLogs() {
        return syncLogRepository.findAll(Sort.by(Sort.Direction.DESC, "startedAt"))
            .stream()
            .limit(50)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<UserProfileDto> listUsers() {
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
            .stream()
            .map(UserProfileDto::from)
            .toList();
    }

    @Transactional
    public UserProfileDto updateUser(Long actorUserId, Long targetUserId, AdminUserUpdateRequest request) {
        User target = userRepository.findById(targetUserId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (actorUserId.equals(targetUserId) && request.getStatus() != null && request.getStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Administrators cannot disable their own account");
        }
        if (actorUserId.equals(targetUserId) && request.getRole() != null && request.getRole() != target.getRole()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Administrators cannot demote their own role");
        }

        if (request.getStatus() != null) {
            target.setStatus(request.getStatus());
            if (request.getStatus() != AccountStatus.ACTIVE) {
                refreshTokenService.revokeAllForUser(targetUserId);
            }
        }
        if (request.getRole() != null) {
            target.setRole(request.getRole());
        }

        return UserProfileDto.from(userRepository.save(target));
    }

    @Transactional(readOnly = true)
    public List<Warehouse> listWarehouses() {
        return warehouseRepository.findAll(Sort.by(Sort.Direction.ASC, "warehouseName"));
    }

    @Transactional
    public Warehouse createWarehouse(WarehouseRequest request) {
        Warehouse warehouse = Warehouse.builder()
            .warehouseName(request.getWarehouseName().trim())
            .phoneNumber(request.getPhoneNumber().trim())
            .warehouseType(request.getWarehouseType())
            .availableCapacityQuintals(request.getAvailableCapacityQuintals())
            .capacityUpdatedOn(request.getCapacityUpdatedOn())
            .storageRate(request.getStorageRate())
            .latitude(request.getLatitude())
            .longitude(request.getLongitude())
            .active(request.isActive())
            .build();
        return warehouseRepository.save(warehouse);
    }

    @Transactional
    public Warehouse updateWarehouse(Long id, WarehouseRequest request) {
        Warehouse warehouse = warehouseRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Warehouse not found"));
        warehouse.setWarehouseName(request.getWarehouseName().trim());
        warehouse.setPhoneNumber(request.getPhoneNumber().trim());
        warehouse.setWarehouseType(request.getWarehouseType());
        warehouse.setAvailableCapacityQuintals(request.getAvailableCapacityQuintals());
        warehouse.setCapacityUpdatedOn(request.getCapacityUpdatedOn());
        warehouse.setStorageRate(request.getStorageRate());
        warehouse.setLatitude(request.getLatitude());
        warehouse.setLongitude(request.getLongitude());
        warehouse.setActive(request.isActive());
        return warehouseRepository.save(warehouse);
    }

    @Transactional
    public void deleteWarehouse(Long id) {
        if (!warehouseRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Warehouse not found");
        }
        warehouseRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<TransportProvider> listTransportProviders() {
        return transportProviderRepository.findAll(Sort.by(Sort.Direction.ASC, "providerName"));
    }

    @Transactional
    public TransportProvider createTransportProvider(TransportProviderRequest request) {
        TransportProvider provider = TransportProvider.builder()
            .providerName(request.getProviderName().trim())
            .phoneNumber(request.getPhoneNumber().trim())
            .vehicleType(request.getVehicleType())
            .capacityQuintals(request.getCapacityQuintals())
            .costPerKm(request.getCostPerKm())
            .latitude(request.getLatitude())
            .longitude(request.getLongitude())
            .active(request.isActive())
            .build();
        return transportProviderRepository.save(provider);
    }

    @Transactional
    public TransportProvider updateTransportProvider(Long id, TransportProviderRequest request) {
        TransportProvider provider = transportProviderRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transport provider not found"));
        provider.setProviderName(request.getProviderName().trim());
        provider.setPhoneNumber(request.getPhoneNumber().trim());
        provider.setVehicleType(request.getVehicleType());
        provider.setCapacityQuintals(request.getCapacityQuintals());
        provider.setCostPerKm(request.getCostPerKm());
        provider.setLatitude(request.getLatitude());
        provider.setLongitude(request.getLongitude());
        provider.setActive(request.isActive());
        return transportProviderRepository.save(provider);
    }

    @Transactional
    public void deleteTransportProvider(Long id) {
        if (!transportProviderRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Transport provider not found");
        }
        transportProviderRepository.deleteById(id);
    }
}
