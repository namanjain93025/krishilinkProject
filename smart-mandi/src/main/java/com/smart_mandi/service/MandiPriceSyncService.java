package com.smart_mandi.service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.smart_mandi.client.AgmarknetApiClient;
import com.smart_mandi.dto.external.MandiPriceDto;
import com.smart_mandi.entity.State;
import com.smart_mandi.entity.SyncLog;
import com.smart_mandi.entity.SyncStatus;
import com.smart_mandi.repository.StateRepository;
import com.smart_mandi.repository.SyncLogRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class MandiPriceSyncService {

    private final AgmarknetApiClient agmarknetApiClient;

    private final CropPricePersistenceService persistenceService;

    private final StateRepository stateRepository;

    private final SyncLogRepository syncLogRepository;

    private final AtomicBoolean running =
            new AtomicBoolean(false);

    @Value("${mandi.sync.timezone}")
    private String timezone;


    // Prevent simultaneous synchronization

    public void syncPrices() {

        if (!running.compareAndSet(false, true)) {

            log.warn("Synchronization is already running");

            return;
        }

        try {

            executeSync();

        } finally {

            running.set(false);
        }
    }


    // Main synchronization logic

    private void executeSync() {

        log.info("AGMARKNET synchronization started");

        SyncLog syncLog = SyncLog.builder()
                .source("AGMARKNET")
                .startedAt(now())
                .status(SyncStatus.RUNNING)
                .build();

        syncLog = syncLogRepository.save(syncLog);

        int fetched = 0;
        int saved = 0;
        int failedRecords = 0;
        int failedStates = 0;
        int successfulStates = 0;

        List<String> errors = new ArrayList<>();

        try {

            // Fetch enabled states

            List<State> states =
                    stateRepository.findByEnabledTrue();

            if (states.isEmpty()) {

                throw new IllegalStateException(
                        "No enabled states found"
                );
            }


            // Fetch prices state-wise

            for (State state : states) {

                try {

                    log.info(
                            "Synchronizing state: {}",
                            state.getName()
                    );

                    List<MandiPriceDto> records =
                            agmarknetApiClient.fetchPrices(
                                    state.getName()
                            );

                    fetched += records.size();


                    // Save individual records

                    for (MandiPriceDto record : records) {

                        try {

                            persistenceService.savePrice(record);

                            saved++;

                        } catch (Exception e) {

                            failedRecords++;

                            log.error(
                                    "Failed to save mandi price",
                                    e
                            );
                        }
                    }

                    successfulStates++;

                } catch (Exception e) {

                    failedStates++;

                    errors.add(
                            "Failed to synchronize state: "
                            + state.getName()
                    );

                    log.error(
                            "State synchronization failed: {}",
                            state.getName(),
                            e.getClass().getSimpleName()
                    );
                }
            }


            // Determine synchronization status

            if (successfulStates == 0
                    || (failedRecords > 0 && saved == 0)) {

                syncLog.setStatus(SyncStatus.FAILED);

            } else if (failedStates > 0
                    || failedRecords > 0) {

                syncLog.setStatus(
                        SyncStatus.PARTIAL_SUCCESS
                );

            } else {

                syncLog.setStatus(SyncStatus.SUCCESS);
            }


        } catch (Exception e) {

            syncLog.setStatus(
                    saved > 0
                    ? SyncStatus.PARTIAL_SUCCESS
                    : SyncStatus.FAILED
            );

            errors.add(e.getClass().getSimpleName());

            log.error(
                    "Synchronization failed: {}",
                    e.getClass().getSimpleName()
            );


        } finally {

            // Update synchronization log

            syncLog.setRecordsFetched(fetched);

            syncLog.setRecordsSaved(saved);

            syncLog.setCompletedAt(now());

            if (!errors.isEmpty() || failedRecords > 0) {

                syncLog.setErrorMessage(

                        "Failed states: " + failedStates

                        + "; Failed records: " + failedRecords

                        + "; " + String.join("; ", errors)
                );
            }

            syncLogRepository.save(syncLog);


            // Print summary

            log.info("========== SYNC SUMMARY ==========");

            log.info("Source: AGMARKNET");

            log.info("Successful API states: {}", successfulStates);

            log.info("Failed API states: {}", failedStates);

            log.info("Records fetched: {}", fetched);

            log.info("Records saved: {}", saved);

            log.info("Failed records: {}", failedRecords);

            log.info("Status: {}", syncLog.getStatus());

            log.info("==================================");
        }
    }


    private LocalDateTime now() {

        return LocalDateTime.now(
                ZoneId.of(timezone)
        );
    }
}
