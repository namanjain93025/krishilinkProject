package com.smart_mandi.controller;



import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.service.CommodityService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/commodities")
@RequiredArgsConstructor
public class CommodityController {

    private final CommodityService commodityService;


    @GetMapping
    public List<String> getAllCommodities() {

        return commodityService.getAllCommodities();
    }


    @GetMapping("/varieties")
    public List<String> getVarieties(

            @RequestParam String commodity) {

        return commodityService.getVarieties(commodity);
    }


    @GetMapping("/grades")
    public List<String> getGrades(

            @RequestParam String commodity,

            @RequestParam String variety) {

        return commodityService.getGrades(
                commodity,
                variety
        );
    }
}
