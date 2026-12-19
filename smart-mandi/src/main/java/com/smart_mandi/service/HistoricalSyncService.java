package com.smart_mandi.service;

import com.smart_mandi.client.DharunApiClient;
import com.smart_mandi.dto.admin.HistoricalRecoveryResult;
import com.smart_mandi.dto.admin.HistoricalRecoveryResult.DailyRecoverySummary;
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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

@Service
@RequiredArgsConstructor
@Slf4j
public class HistoricalSyncService {

    private static final String SOURCE_DHARUN = "DHARUN";
    private static final int MAX_SAMPLE_DETAILS = 50;

    private final DharunApiClient dharunApiClient;
    private final CropPricePersistenceService persistenceService;
    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;
    private final SyncLogRepository syncLogRepository;

    private final AtomicBoolean running = new AtomicBoolean(false);

    @Value("${mandi.sync.timezone:Asia/Kolkata}")
    private String timezone;

    @Value("${api.dharun.request-delay-ms:1000}")
    private long requestDelayMs;

    public HistoricalRecoveryResult recoverHistoricalPrices(
            LocalDate fromDate,
            LocalDate toDate,
            String stateFilter,
            boolean dryRun) {

        validateDateRange(fromDate, toDate);

        if (!running.compareAndSet(false, true)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Historical synchronization is already running"
            );
        }

        try {
            return executeRecovery(fromDate, toDate, stateFilter, dryRun);
        } finally {
            running.set(false);
        }
    }

    private HistoricalRecoveryResult executeRecovery(
            LocalDate fromDate,
            LocalDate toDate,
            String stateFilter,
            boolean dryRun) {

        long startNanos = System.nanoTime();
        LocalDateTime startedAt = now();

        List<State> states = resolveTargetStates(stateFilter);
        String stateLabel = stateFilter != null && !stateFilter.isBlank()
                ? states.get(0).getName()
                : "ALL_ENABLED";

        SyncLog syncLog = null;
        if (!dryRun) {
            syncLog = syncLogRepository.save(
                    SyncLog.builder()
                            .source(SOURCE_DHARUN)
                            .startedAt(startedAt)
                            .status(SyncStatus.RUNNING)
                            .build()
            );
        }

        int totalFetched = 0;
        int totalInserted = 0;
        int totalSkipped = 0;
        int totalConflicts = 0;
        int totalFailedRecords = 0;
        int totalTruncated = 0;

        int totalSuccessfulDistricts = 0;
        int totalFailedDistricts = 0;
        int totalSkippedDistricts = 0;
        int totalEmptyDistrictDates = 0;

        List<String> failedDetails = new ArrayList<>();
        List<String> skippedDetails = new ArrayList<>();
        List<String> conflictSamples = new ArrayList<>();
        List<DailyRecoverySummary> dailySummaries = new ArrayList<>();

        SyncStatus finalStatus = SyncStatus.SUCCESS;
        boolean circuitOpen = false;

        try {
            for (LocalDate date = fromDate; !date.isAfter(toDate); date = date.plusDays(1)) {
                int dayFetched = 0;
                int dayInserted = 0;
                int daySkipped = 0;
                int dayConflicts = 0;
                int dayFailedRecords = 0;
                int daySuccessfulDistricts = 0;
                int dayFailedDistricts = 0;
                int daySkippedDistricts = 0;
                int dayEmptyDistricts = 0;
                int dayTruncated = 0;

                for (State state : states) {
                    List<District> districts = districtRepository.findByStateIdAndEnabledTrue(state.getId());

                    for (District district : districts) {
                        if (circuitOpen) {
                            daySkippedDistricts++;
                            totalSkippedDistricts++;
                            addBounded(skippedDetails, district.getName() + " (" + date + "): circuit breaker open");
                            continue;
                        }

                        try {
                            DharunFetchResult fetchResult = dharunApiClient.fetchPricesWithMeta(
                                    state.getName(),
                                    district.getApiName(),
                                    null,
                                    date
                            );

                            if (fetchResult.truncated()) {
                                dayTruncated++;
                                totalTruncated++;
                            }

                            List<MandiPriceDto> records = fetchResult.records();
                            dayFetched += records.size();
                            totalFetched += records.size();

                            if (records.isEmpty()) {
                                dayEmptyDistricts++;
                                totalEmptyDistrictDates++;
                            }

                            for (MandiPriceDto record : records) {
                                try {
                                    HistoricalSaveOutcome outcome = dryRun
                                            ? persistenceService.previewHistoricalPriceOutcome(record)
                                            : persistenceService.saveHistoricalPriceWithOutcome(record);

                                    switch (outcome) {
                                        case INSERTED -> {
                                            dayInserted++;
                                            totalInserted++;
                                        }
                                        case SKIPPED_EXISTING -> {
                                            daySkipped++;
                                            totalSkipped++;
                                        }
                                        case CONFLICT -> {
                                            dayConflicts++;
                                            totalConflicts++;
                                            addBounded(
                                                    conflictSamples,
                                                    record.getMarket() + " | " + record.getCommodity()
                                                            + " | " + date + " | incoming modal=" + record.getModalPrice()
                                            );
                                        }
                                    }
                                } catch (Exception e) {
                                    dayFailedRecords++;
                                    totalFailedRecords++;
                                    log.error("Failed to process historical record for {} ({}): {}",
                                            district.getName(), date, e.getMessage());
                                }
                            }

                            daySuccessfulDistricts++;
                            totalSuccessfulDistricts++;

                        } catch (CallNotPermittedException e) {
                            circuitOpen = true;
                            daySkippedDistricts++;
                            totalSkippedDistricts++;
                            addBounded(skippedDetails, district.getName() + " (" + date + "): circuit breaker open");
                            log.warn("Circuit breaker open during Dharun historical recovery at {} ({})",
                                    district.getName(), date);
                        } catch (Exception e) {
                            dayFailedDistricts++;
                            totalFailedDistricts++;
                            addBounded(failedDetails,
                                    district.getName() + " (" + date + "): " + e.getClass().getSimpleName());
                            log.error("Dharun historical fetch failed for state={}, district={}, date={}: {}",
                                    state.getName(), district.getApiName(), date, e.getMessage());
                        }

                        applyRequestDelay();
                    }
                }

                dailySummaries.add(
                        DailyRecoverySummary.builder()
                                .date(date)
                                .recordsFetched(dayFetched)
                                .recordsInserted(dayInserted)
                                .recordsSkipped(daySkipped)
                                .conflictingRecords(dayConflicts)
                                .failedRecords(dayFailedRecords)
                                .successfulDistricts(daySuccessfulDistricts)
                                .failedDistricts(dayFailedDistricts)
                                .skippedDistricts(daySkippedDistricts)
                                .emptyDistricts(dayEmptyDistricts)
                                .truncatedResponses(dayTruncated)
                                .build()
                );
            }

            finalStatus = determineStatus(
                    totalSuccessfulDistricts,
                    totalFailedDistricts,
                    totalSkippedDistricts,
                    totalFailedRecords,
                    totalTruncated
            );

        } catch (Exception e) {
            finalStatus = totalInserted > 0 ? SyncStatus.PARTIAL_SUCCESS : SyncStatus.FAILED;
            addBounded(failedDetails, "Fatal error: " + e.getClass().getSimpleName());
            log.error("Dharun historical recovery failed unexpectedly: {}", e.getMessage(), e);
        }

        long durationMs = (System.nanoTime() - startNanos) / 1_000_000L;

        if (syncLog != null) {
            syncLog.setStatus(finalStatus);
            syncLog.setRecordsFetched(totalFetched);
            syncLog.setRecordsSaved(totalInserted);
            syncLog.setCompletedAt(now());
            syncLog.setErrorMessage(buildSyncLogSummary(
                    fromDate, toDate, stateLabel, durationMs,
                    totalInserted, totalSkipped, totalConflicts,
                    totalFailedRecords, totalSuccessfulDistricts,
                    totalFailedDistricts, totalSkippedDistricts,
                    totalEmptyDistrictDates, totalTruncated, failedDetails
            ));
            syncLogRepository.save(syncLog);
        }

        return HistoricalRecoveryResult.builder()
                .source(SOURCE_DHARUN)
                .fromDate(fromDate)
                .toDate(toDate)
                .state(stateLabel)
                .dryRun(dryRun)
                .status(finalStatus)
                .durationMs(durationMs)
                .recordsFetched(totalFetched)
                .recordsInserted(totalInserted)
                .recordsSkipped(totalSkipped)
                .conflictingRecords(totalConflicts)
                .failedRecords(totalFailedRecords)
                .truncatedResponses(totalTruncated)
                .successfulDistricts(totalSuccessfulDistricts)
                .failedDistricts(totalFailedDistricts)
                .skippedDistricts(totalSkippedDistricts)
                .emptyDistrictDates(totalEmptyDistrictDates)
                .failedDetails(failedDetails)
                .skippedDetails(skippedDetails)
                .conflictSamples(conflictSamples)
                .dateWiseSummary(dailySummaries)
                .build();
    }

    private void validateDateRange(LocalDate fromDate, LocalDate toDate) {
        if (fromDate == null || toDate == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "fromDate and toDate are required");
        }
        if (fromDate.isAfter(toDate)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "fromDate must not be after toDate");
        }
    }

    private List<State> resolveTargetStates(String stateFilter) {
        if (stateFilter != null && !stateFilter.isBlank()) {
            State state = stateRepository.findByNameIgnoreCase(stateFilter.trim())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Unknown state: " + stateFilter
                    ));
            if (!state.isEnabled()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "State is not enabled: " + state.getName()
                );
            }
            return List.of(state);
        }

        List<State> enabled = stateRepository.findByEnabledTrue();
        if (enabled.isEmpty()) {
            throw new IllegalStateException("No enabled states found");
        }
        return enabled;
    }

    private SyncStatus determineStatus(
            int successfulDistricts,
            int failedDistricts,
            int skippedDistricts,
            int failedRecords,
            int truncatedResponses) {

        if (successfulDistricts == 0 && (failedDistricts > 0 || skippedDistricts > 0)) {
            return SyncStatus.FAILED;
        }
        if (failedDistricts > 0 || skippedDistricts > 0 || failedRecords > 0 || truncatedResponses > 0) {
            return SyncStatus.PARTIAL_SUCCESS;
        }
        return SyncStatus.SUCCESS;
    }

    private String buildSyncLogSummary(
            LocalDate fromDate,
            LocalDate toDate,
            String stateLabel,
            long durationMs,
            int inserted,
            int skipped,
            int conflicts,
            int failedRecords,
            int successfulDistricts,
            int failedDistricts,
            int skippedDistricts,
            int emptyDistrictDates,
            int truncatedResponses,
            List<String> failedDetails) {

        StringBuilder sb = new StringBuilder();
        sb.append("Range=").append(fromDate).append("..").append(toDate)
                .append("; State=").append(stateLabel)
                .append("; DurationMs=").append(durationMs)
                .append("; Inserted=").append(inserted)
                .append("; SkippedExisting=").append(skipped)
                .append("; Conflicts=").append(conflicts)
                .append("; FailedRecords=").append(failedRecords)
                .append("; DistrictsOk=").append(successfulDistricts)
                .append("; DistrictsFailed=").append(failedDistricts)
                .append("; DistrictsSkipped=").append(skippedDistricts)
                .append("; EmptyDistrictDates=").append(emptyDistrictDates)
                .append("; Truncated=").append(truncatedResponses);

        if (!failedDetails.isEmpty()) {
            sb.append("; Errors=").append(String.join(" | ", failedDetails));
        }
        return sb.toString();
    }

    private void applyRequestDelay() {
        if (requestDelayMs <= 0) {
            return;
        }
        try {
            Thread.sleep(requestDelayMs);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Historical synchronization interrupted", e);
        }
    }

    private void addBounded(List<String> list, String item) {
        if (list.size() < MAX_SAMPLE_DETAILS) {
            list.add(item);
        }
    }

    private LocalDateTime now() {
        return LocalDateTime.now(ZoneId.of(timezone));
    }
}
