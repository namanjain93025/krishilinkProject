package com.smart_mandi.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.NearbyWarehouseView;
import com.smart_mandi.dto.WarehouseOptionDto;
import com.smart_mandi.dto.WarehouseSearchResponse;
import com.smart_mandi.entity.Commodity;
import com.smart_mandi.enums.CapacityStatus;
import com.smart_mandi.repository.CommodityRepository;
import com.smart_mandi.repository.WarehouseRepository;

class WarehouseServiceTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 8);

    private final WarehouseRepository warehouseRepository =
            mock(WarehouseRepository.class);

    private final CommodityRepository commodityRepository =
            mock(CommodityRepository.class);

    private final WarehouseService service = new WarehouseService(
            warehouseRepository,
            commodityRepository,
            Clock.fixed(TODAY.atStartOfDay().toInstant(ZoneOffset.UTC), ZoneOffset.UTC));

    record Store(
            Long getId,
            String getWarehouseName,
            String getPhoneNumber,
            String getWarehouseType,
            BigDecimal getAvailableCapacityQuintals,
            LocalDate getCapacityUpdatedOn,
            BigDecimal getStorageRate,
            Double getLatitude,
            Double getLongitude,
            Double getDistanceKm) implements NearbyWarehouseView {
    }

    private static Store store(long id, String type, String capacity,
            LocalDate updated, String rate) {
        return new Store(id, "W" + id, "DEMO-" + id, type,
                capacity == null ? null : new BigDecimal(capacity),
                updated, new BigDecimal(rate), 22.7, 75.8, 5.0);
    }

    private void stubCommodity() {
        when(commodityRepository.findByNameIgnoreCase("Wheat"))
                .thenReturn(Optional.of(Commodity.builder().id(1L).name("Wheat").build()));
    }

    @Test
    void calculatesDailyAndTotalStorageCost() {
        stubCommodity();
        when(warehouseRepository.findNearbyActiveWarehouses(
                anyDouble(), anyDouble(), anyDouble(), eq(1L)))
                .thenReturn(List.of(store(1, "GENERAL", "500", TODAY, "2")));

        WarehouseSearchResponse response = service.findNearbyWarehouses(
                22.7, 75.8, "Wheat", new BigDecimal("20"), 7, 50, null);

        WarehouseOptionDto option = response.getWarehouses().get(0);
        // 20 quintals x Rs 2 per quintal per day = Rs 40 per day
        assertEquals(new BigDecimal("40.00"), option.getDailyStorageCost());
        assertEquals(new BigDecimal("280.00"), option.getTotalStorageCost());
        assertEquals(CapacityStatus.AVAILABLE, option.getCapacityStatus());
        assertTrue(option.isLowestCost());
    }

    @Test
    void excludesInsufficientCapacityAndFlagsUnknownOrOutdatedCapacity() {
        stubCommodity();
        when(warehouseRepository.findNearbyActiveWarehouses(
                anyDouble(), anyDouble(), anyDouble(), eq(1L)))
                .thenReturn(List.of(
                        store(1, "GENERAL", "10", TODAY, "1"),
                        store(2, "GENERAL", null, null, "1.5"),
                        store(3, "COLD_STORAGE", "800", TODAY.minusDays(90), "3.5"),
                        store(4, "COLD_STORAGE", "300", TODAY, "4")));

        WarehouseSearchResponse response = service.findNearbyWarehouses(
                22.7, 75.8, "Wheat", new BigDecimal("20"), 5, 50, null);

        List<WarehouseOptionDto> options = response.getWarehouses();
        assertEquals(1, response.getExcludedForInsufficientCapacity());
        assertEquals(List.of(2L, 3L, 4L),
                options.stream().map(WarehouseOptionDto::getWarehouseId).toList());
        assertEquals(CapacityStatus.CONFIRMATION_REQUIRED, options.get(0).getCapacityStatus());
        assertEquals(CapacityStatus.CONFIRMATION_REQUIRED, options.get(1).getCapacityStatus());
        assertEquals(CapacityStatus.AVAILABLE, options.get(2).getCapacityStatus());

        List<WarehouseOptionDto> cold = service.findNearbyWarehouses(
                22.7, 75.8, "Wheat", new BigDecimal("20"), 5, 50, "COLD_STORAGE")
                .getWarehouses();
        assertEquals(List.of(3L, 4L),
                cold.stream().map(WarehouseOptionDto::getWarehouseId).toList());
    }

    @Test
    void rejectsInvalidInputsAndUnknownCommodity() {
        assertThrows(ResponseStatusException.class, () -> service.findNearbyWarehouses(
                22.7, 75.8, "Wheat", BigDecimal.TEN, 0, 50, null));
        assertThrows(ResponseStatusException.class, () -> service.findNearbyWarehouses(
                22.7, 75.8, "Wheat", new BigDecimal("-1"), 5, 50, null));
        when(commodityRepository.findByNameIgnoreCase("Unknown")).thenReturn(Optional.empty());
        assertThrows(ResponseStatusException.class, () -> service.findNearbyWarehouses(
                22.7, 75.8, "Unknown", BigDecimal.TEN, 5, 50, null));
    }
}
