package com.smart_mandi.controller;





import com.smart_mandi.client.DharunApiClient;
import com.smart_mandi.dto.external.MandiPriceDto;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/test/mandi")
@RequiredArgsConstructor
public class MandiTestController {

    private final DharunApiClient dharunApiClient;

    @GetMapping
    public List<MandiPriceDto> fetchPrices(

            @RequestParam(required = false)
            String state,

            @RequestParam(required = false)
            String district,

            @RequestParam(required = false)
            String commodity,

            @RequestParam(required = false)
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate date) {

        return dharunApiClient.fetchPrices(
                state,
                district,
                commodity,
                date
        );
    }
}