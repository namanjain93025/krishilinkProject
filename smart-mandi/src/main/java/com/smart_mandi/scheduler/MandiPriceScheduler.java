package com.smart_mandi.scheduler;


import com.smart_mandi.service.MandiPriceSyncService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class MandiPriceScheduler {

    private final MandiPriceSyncService syncService;

    @Scheduled(
            cron = "${mandi.sync.cron}",
            zone = "${mandi.sync.timezone}"
    )
    public void syncMandiPrices() {

        log.info("Scheduled synchronization started");

        try {

            syncService.syncPrices();

            log.info("Scheduled synchronization attempt finished");

        } catch (Exception e) {

            log.error("Scheduled synchronization failed", e);
        }
    }
}