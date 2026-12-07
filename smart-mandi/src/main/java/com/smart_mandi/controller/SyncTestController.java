package com.smart_mandi.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.service.MandiPriceSyncService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/test/sync")
@RequiredArgsConstructor
public class SyncTestController {

    private final MandiPriceSyncService syncService;

    @PostMapping
    public String syncPrices() {

        syncService.syncPrices();

        return "Synchronization attempt finished. Check sync logs.";
    }
}