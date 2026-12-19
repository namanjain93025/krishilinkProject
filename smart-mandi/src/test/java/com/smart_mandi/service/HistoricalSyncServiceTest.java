package com.smart_mandi.service;

import com.smart_mandi.client.DharunApiClient;
import com.smart_mandi.dto.admin.HistoricalRecoveryResult;
import com.smart_mandi.dto.external.DharunFetchResult;
import com.smart_mandi.dto.external.MandiPriceDto;
import com.smart_mandi.entity.District;
import com.smart_mandi.entity.State;
import com.smart_mandi.entity.SyncLog;
import com.smart_mandi.enums.SyncStatus;
import com.smart_mandi.repository.DistrictRepository;
import com.smart_mandi.repository.StateRepository;
import com.smart_mandi.repository.SyncLogRepository;
import com.smart_mandi.service.CropPricePersistenceService.HistoricalSaveOutcome;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HistoricalSyncServiceTest {

    @Mock
    private DharunApiClient dharunApiClient;

    @Mock
    private CropPricePersistenceService persistenceService;

    @Mock
    private StateRepository stateRepository;

    @Mock
    private DistrictRepository districtRepository;

    @Mock
    private SyncLogRepository syncLogRepository;

    @InjectMocks
    private HistoricalSyncService service;

    private State mp;
    private District indore;
    private District bhopal;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(service, "timezone", "Asia/Kolkata");
        ReflectionTestUtils.setField(service, "requestDelayMs", 0L);

        mp = State.builder().id(1L).name("Madhya Pradesh").enabled(true).build();
        indore = District.builder().id(10L).state(mp).name("Indore").apiName("Indore").enabled(true).build();
        bhopal = District.builder().id(11L).state(mp).name("Bhopal").apiName("Bhopal").enabled(true).build();
    }

    @Test
    void recoverHistoricalPrices_rejectsInvalidDateRange() {
        assertThrows(
                ResponseStatusException.class,
                () -> service.recoverHistoricalPrices(
                        LocalDate.of(2026, 12, 13),
                        LocalDate.of(2026, 12, 8),
                        "Madhya Pradesh",
                        false
                )
        );
    }

    @Test
    void recoverHistoricalPrices_handlesMultipleDistrictsDuplicatesAndConflicts() {
        LocalDate date = LocalDate.of(2026, 12, 8);
        when(stateRepository.findByNameIgnoreCase("Madhya Pradesh")).thenReturn(Optional.of(mp));
        when(districtRepository.findByStateIdAndEnabledTrue(1L)).thenReturn(List.of(indore, bhopal));
        when(syncLogRepository.save(any(SyncLog.class))).thenAnswer(inv -> inv.getArgument(0));

        MandiPriceDto dto1 = dto("Indore", "2600");
        MandiPriceDto dto2 = dto("Bhopal", "2700");

        when(dharunApiClient.fetchPricesWithMeta("Madhya Pradesh", "Indore", null, date))
                .thenReturn(new DharunFetchResult(List.of(dto1), 1, false));
        when(dharunApiClient.fetchPricesWithMeta("Madhya Pradesh", "Bhopal", null, date))
                .thenReturn(new DharunFetchResult(List.of(dto2), 1, false));

        when(persistenceService.saveHistoricalPriceWithOutcome(dto1))
                .thenReturn(HistoricalSaveOutcome.INSERTED);
        when(persistenceService.saveHistoricalPriceWithOutcome(dto2))
                .thenReturn(HistoricalSaveOutcome.CONFLICT);

        HistoricalRecoveryResult result = service.recoverHistoricalPrices(date, date, "Madhya Pradesh", false);

        assertEquals(SyncStatus.SUCCESS, result.getStatus());
        assertEquals(2, result.getRecordsFetched());
        assertEquals(1, result.getRecordsInserted());
        assertEquals(1, result.getConflictingRecords());
        assertEquals(2, result.getSuccessfulDistricts());
        verify(syncLogRepository, times(2)).save(any(SyncLog.class));
    }

    @Test
    void recoverHistoricalPrices_handlesCircuitBreakerOpenWithoutBypassing() {
        LocalDate date = LocalDate.of(2026, 12, 8);
        when(stateRepository.findByNameIgnoreCase("Madhya Pradesh")).thenReturn(Optional.of(mp));
        when(districtRepository.findByStateIdAndEnabledTrue(1L)).thenReturn(List.of(indore, bhopal));
        when(syncLogRepository.save(any(SyncLog.class))).thenAnswer(inv -> inv.getArgument(0));

        CircuitBreaker cb = CircuitBreaker.ofDefaults("dharunApi");
        CallNotPermittedException cbException = CallNotPermittedException.createCallNotPermittedException(cb);

        when(dharunApiClient.fetchPricesWithMeta("Madhya Pradesh", "Indore", null, date))
                .thenThrow(cbException);

        HistoricalRecoveryResult result = service.recoverHistoricalPrices(date, date, "Madhya Pradesh", false);

        assertEquals(SyncStatus.FAILED, result.getStatus());
        assertEquals(2, result.getSkippedDistricts());
        verify(dharunApiClient, times(1)).fetchPricesWithMeta(any(), any(), any(), any());
    }

    @Test
    void recoverHistoricalPrices_marksPartialSuccessOnDistrictFailureOrTruncation() {
        LocalDate date = LocalDate.of(2026, 12, 8);
        when(stateRepository.findByNameIgnoreCase("Madhya Pradesh")).thenReturn(Optional.of(mp));
        when(districtRepository.findByStateIdAndEnabledTrue(1L)).thenReturn(List.of(indore, bhopal));
        when(syncLogRepository.save(any(SyncLog.class))).thenAnswer(inv -> inv.getArgument(0));

        MandiPriceDto dto1 = dto("Indore", "2600");
        when(dharunApiClient.fetchPricesWithMeta("Madhya Pradesh", "Indore", null, date))
                .thenReturn(new DharunFetchResult(List.of(dto1), 1500, true));
        when(dharunApiClient.fetchPricesWithMeta("Madhya Pradesh", "Bhopal", null, date))
                .thenThrow(new IllegalStateException("Timeout"));
        when(persistenceService.saveHistoricalPriceWithOutcome(dto1))
                .thenReturn(HistoricalSaveOutcome.INSERTED);

        HistoricalRecoveryResult result = service.recoverHistoricalPrices(date, date, "Madhya Pradesh", false);

        assertEquals(SyncStatus.PARTIAL_SUCCESS, result.getStatus());
        assertEquals(1, result.getSuccessfulDistricts());
        assertEquals(1, result.getFailedDistricts());
        assertEquals(1, result.getTruncatedResponses());
    }

    @Test
    void recoverHistoricalPrices_dryRunDoesNotWriteSyncLogOrPersist() {
        LocalDate date = LocalDate.of(2026, 12, 8);
        when(stateRepository.findByNameIgnoreCase("Madhya Pradesh")).thenReturn(Optional.of(mp));
        when(districtRepository.findByStateIdAndEnabledTrue(1L)).thenReturn(List.of(indore));

        MandiPriceDto dto1 = dto("Indore", "2600");
        when(dharunApiClient.fetchPricesWithMeta("Madhya Pradesh", "Indore", null, date))
                .thenReturn(new DharunFetchResult(List.of(dto1), 1, false));
        when(persistenceService.previewHistoricalPriceOutcome(dto1))
                .thenReturn(HistoricalSaveOutcome.SKIPPED_EXISTING);

        HistoricalRecoveryResult result = service.recoverHistoricalPrices(date, date, "Madhya Pradesh", true);

        assertTrue(result.isDryRun());
        assertEquals(1, result.getRecordsSkipped());
        verify(syncLogRepository, never()).save(any());
        verify(persistenceService, never()).saveHistoricalPriceWithOutcome(any());
    }

    private MandiPriceDto dto(String district, String modal) {
        return MandiPriceDto.builder()
                .state("Madhya Pradesh")
                .district(district)
                .market(district + " APMC")
                .commodity("Wheat")
                .variety("Wheat")
                .grade("FAQ")
                .arrivalDate("2026-12-08")
                .minPrice(new BigDecimal("2500"))
                .maxPrice(new BigDecimal("2700"))
                .modalPrice(new BigDecimal(modal))
                .build();
    }
}
