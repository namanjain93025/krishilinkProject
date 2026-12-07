package com.smart_mandi.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.dto.SellWaitRequest;
import com.smart_mandi.dto.SellWaitResponse;
import com.smart_mandi.service.SellWaitService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/sell-wait")
@RequiredArgsConstructor
public class SellWaitController {

    private final SellWaitService sellWaitService;

    @PostMapping
    public SellWaitResponse getRecommendation(
            @RequestBody SellWaitRequest request) {

        return sellWaitService.getRecommendation(request);
    }
}