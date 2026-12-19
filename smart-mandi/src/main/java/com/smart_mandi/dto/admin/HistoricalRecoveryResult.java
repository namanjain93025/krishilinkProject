package com.smart_mandi.dto.admin;

import com.smart_mandi.enums.SyncStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HistoricalRecoveryResult {

    private String source;
    private LocalDate fromDate;
    private LocalDate toDate;
    private String state;
    private boolean dryRun;
    private SyncStatus status;
    private long durationMs;

    private int recordsFetched;
    private int recordsInserted;
    private int recordsSkipped;
    private int conflictingRecords;
    private int failedRecords;
    private int truncatedResponses;

    private int successfulDistricts;
    private int failedDistricts;
    private int skippedDistricts;
    private int emptyDistrictDates;

    private List<String> failedDetails;
    private List<String> skippedDetails;
    private List<String> conflictSamples;
    private List<DailyRecoverySummary> dateWiseSummary;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyRecoverySummary {
        private LocalDate date;
        private int recordsFetched;
        private int recordsInserted;
        private int recordsSkipped;
        private int conflictingRecords;
        private int failedRecords;
        private int successfulDistricts;
        private int failedDistricts;
        private int skippedDistricts;
        private int emptyDistricts;
        private int truncatedResponses;
    }
}
