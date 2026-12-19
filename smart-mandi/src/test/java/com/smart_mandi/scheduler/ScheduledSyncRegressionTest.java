package com.smart_mandi.scheduler;

import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import com.smart_mandi.service.MandiPriceSyncService;

class ScheduledSyncRegressionTest {

    @Test
    void scheduledSyncExecutesWithoutHttpRequestOrJwt() {
        MandiPriceSyncService syncService = Mockito.mock(MandiPriceSyncService.class);
        MandiPriceScheduler scheduler = new MandiPriceScheduler(syncService);

        scheduler.syncMandiPrices();

        verify(syncService, times(1)).syncPrices();
    }
}
