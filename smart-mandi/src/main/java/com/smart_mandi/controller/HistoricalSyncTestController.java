package com.smart_mandi.controller;

import com.smart_mandi.dto.admin.HistoricalRecoveryResult;
import com.smart_mandi.service.HistoricalSyncService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Profile;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@Profile("!prod")
@PreAuthorize("hasRole('ADMIN')")
@RequestMapping("/api/test/historical-sync")
@RequiredArgsConstructor
public class HistoricalSyncTestController {

    private final HistoricalSyncService historicalSyncService;

    @GetMapping
    public HistoricalRecoveryResult syncHistoricalPrices(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String state,
            @RequestParam(defaultValue = "false") boolean dryRun) {

        return historicalSyncService.recoverHistoricalPrices(fromDate, toDate, state, dryRun);
    }
}
