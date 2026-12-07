package com.smart_mandi.service;



import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.entity.Commodity;
import com.smart_mandi.repository.CommodityRepository;
import com.smart_mandi.repository.CropPriceRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CommodityService {

    private final CommodityRepository commodityRepository;

    private final CropPriceRepository cropPriceRepository;


    // 1. Get all commodity names

    public List<String> getAllCommodities() {

        return commodityRepository

                .findAllByOrderByNameAsc()

                .stream()

                .map(Commodity::getName)

                .toList();
    }


    // 2. Get varieties of selected commodity

    public List<String> getVarieties(String commodityName) {

        Commodity commodity = findCommodity(commodityName);

        return cropPriceRepository.findDistinctVarieties(
                commodity.getId()
        );
    }


    // 3. Get grades of selected variety

    public List<String> getGrades(

            String commodityName,

            String variety) {

        if (variety == null || variety.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Variety is required"
            );
        }

        Commodity commodity = findCommodity(commodityName);

        return cropPriceRepository.findDistinctGrades(

                commodity.getId(),

                variety.trim()
        );
    }


    // 4. Common method to find commodity

    private Commodity findCommodity(String commodityName) {

        if (commodityName == null
                || commodityName.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Commodity is required"
            );
        }

        return commodityRepository

                .findByNameIgnoreCase(commodityName.trim())

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Commodity not found"
                        )
                );
    }
}
