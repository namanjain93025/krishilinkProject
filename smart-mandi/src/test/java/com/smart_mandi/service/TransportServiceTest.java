package com.smart_mandi.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.MandiRouteDto;
import com.smart_mandi.dto.NearbyTransportProviderView;
import com.smart_mandi.dto.TransportOptionDto;
import com.smart_mandi.dto.TransportOptionsResponse;
import com.smart_mandi.repository.TransportProviderRepository;

class TransportServiceTest {

    private final TransportProviderRepository repository =
            mock(TransportProviderRepository.class);

    private final MandiRouteService routeService =
            mock(MandiRouteService.class);

    private final TransportService service =
            new TransportService(repository, routeService);

    record Provider(
            Long getId,
            String getProviderName,
            String getPhoneNumber,
            String getVehicleType,
            BigDecimal getCapacityQuintals,
            BigDecimal getCostPerKm,
            Double getLatitude,
            Double getLongitude,
            Double getDistanceKm) implements NearbyTransportProviderView {
    }

    private static Provider provider(long id, String type, String capacity,
            String rate, double distance) {
        return new Provider(id, "P" + id, "DEMO-" + id, type,
                new BigDecimal(capacity), new BigDecimal(rate),
                22.7, 75.8, distance);
    }

    private void stubRoute(double roadKm) {
        MandiRouteDto route = MandiRouteDto.builder()
                .mandiId(7L)
                .marketName("Indore")
                .latitude(22.7)
                .longitude(75.9)
                .roadDistanceKm(roadKm)
                .travelDurationMinutes(30.0)
                .build();
        when(routeService.getMandiRoute(eq(7L), anyDouble(), anyDouble()))
                .thenReturn(route);
    }

    @Test
    void calculatesRoundTripCostTripsAndCostPerQuintal() {
        stubRoute(10.0);
        when(repository.findNearbyActiveProviders(anyDouble(), anyDouble(), anyDouble()))
                .thenReturn(List.of(provider(1, "PICKUP", "15", "18", 2.0)));

        TransportOptionsResponse response = service.findTransportOptions(
                22.7, 75.8, 7L, new BigDecimal("40"), 50, null);

        TransportOptionDto option = response.getOptions().get(0);
        // ceil(40 / 15) = 3 trips; 10 km x 2 x 18 x 3 = 1080
        assertEquals(3, option.getRequiredTrips());
        assertEquals(new BigDecimal("1080.00"), option.getEstimatedCost());
        assertEquals(new BigDecimal("27.00"), option.getCostPerQuintal());
        assertTrue(option.isLowestCost());
        assertEquals(new BigDecimal("10.00"), response.getRoadDistanceKm());
    }

    @Test
    void sortsByEstimatedCostAndFiltersVehicleType() {
        stubRoute(20.0);
        when(repository.findNearbyActiveProviders(anyDouble(), anyDouble(), anyDouble()))
                .thenReturn(List.of(
                        provider(1, "TRUCK", "100", "45", 1.0),
                        provider(2, "MINI_TRUCK", "25", "24", 3.0),
                        provider(3, "PICKUP", "15", "18", 2.0)));

        List<TransportOptionDto> all = service.findTransportOptions(
                22.7, 75.8, 7L, new BigDecimal("20"), 50, null).getOptions();

        // 20 qtl: truck 1800, mini truck 960, pickup 2 trips = 1440
        assertEquals(List.of(2L, 3L, 1L),
                all.stream().map(TransportOptionDto::getProviderId).toList());
        assertTrue(all.get(0).isLowestCost());
        assertFalse(all.get(1).isLowestCost());

        List<TransportOptionDto> trucks = service.findTransportOptions(
                22.7, 75.8, 7L, new BigDecimal("20"), 50, "truck").getOptions();
        assertEquals(1, trucks.size());
        assertEquals(1L, trucks.get(0).getProviderId());
    }

    @Test
    void rejectsInvalidInputs() {
        assertThrows(ResponseStatusException.class, () -> service
                .findTransportOptions(22.7, 75.8, 7L, BigDecimal.ZERO, 50, null));
        assertThrows(ResponseStatusException.class, () -> service
                .findTransportOptions(95, 75.8, 7L, BigDecimal.TEN, 50, null));
        assertThrows(ResponseStatusException.class, () -> service
                .findTransportOptions(22.7, 75.8, 7L, BigDecimal.TEN, 500, null));
        assertThrows(ResponseStatusException.class, () -> service
                .findTransportOptions(22.7, 75.8, 7L, BigDecimal.TEN, 50, "boat"));
    }
}
