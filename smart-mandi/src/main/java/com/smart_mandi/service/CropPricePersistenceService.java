package com.smart_mandi.service;

import com.smart_mandi.dto.external.MandiPriceDto;
import com.smart_mandi.entity.Mandi;
import com.smart_mandi.entity.Commodity;
import com.smart_mandi.entity.CropPrice;

import com.smart_mandi.repository.MandiRepository;
import com.smart_mandi.repository.CommodityRepository;
import com.smart_mandi.repository.CropPriceRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CropPricePersistenceService {

    private final MandiRepository mandiRepository;

    private final CommodityRepository commodityRepository;

    private final CropPriceRepository cropPriceRepository;


    // Regular AGMARKNET synchronization

    @Transactional
    public void savePrice(MandiPriceDto dto) {

        savePriceInternal(dto, false);
    }


    // Temporary Dharun historical import

    @Transactional
    public boolean saveHistoricalPrice(MandiPriceDto dto) {

        return savePriceInternal(dto, true);
    }


    // Common persistence logic

    private boolean savePriceInternal(
            MandiPriceDto dto,
            boolean skipExisting) {

        // Step 1: Normalize incoming data

        String state = required(dto.getState(), "state");

        String district = required(dto.getDistrict(), "district");

        String market = required(dto.getMarket(), "market");

        String commodityName = required(
                dto.getCommodity(), "commodity"
        );

        String variety = normalize(dto.getVariety());

        String grade = normalize(dto.getGrade());

        LocalDate arrivalDate =
                parseDate(dto.getArrivalDate());

//
        // Step 2: Find or create mandi

        Mandi mandi = mandiRepository
                .findByStateAndDistrictAndMarketName(
                        state,
                        district,
                        market
                )
                .orElseGet(() -> mandiRepository.save(
                        Mandi.builder()
                                .state(state)
                                .district(district)
                                .marketName(market)
                                .build()
                ));


        // Step 3: Find or create commodity

        Commodity commodity = commodityRepository
                .findByNameIgnoreCase(commodityName)
                .orElseGet(() -> commodityRepository.save(
                        Commodity.builder()
                                .name(commodityName)
                                .build()
                ));


        // Step 4: Check for existing daily price record

        Optional<CropPrice> existingPrice =
                cropPriceRepository
                    .findByMandiIdAndCommodityIdAndVarietyAndGradeAndArrivalDate(
                            mandi.getId(),
                            commodity.getId(),
                            variety,
                            grade,
                            arrivalDate
                    );


        // Step 5: Skip existing records during historical import

        if (skipExisting && existingPrice.isPresent()) {

            return false;
        }


        // Step 6: Retrieve existing price or create new record

        CropPrice cropPrice = existingPrice.orElseGet(
                () -> CropPrice.builder()
                        .mandi(mandi)
                        .commodity(commodity)
                        .variety(variety)
                        .grade(grade)
                        .arrivalDate(arrivalDate)
                        .build()
        );


        // Step 7: Assign prices

        cropPrice.setMinPrice(dto.getMinPrice());

        cropPrice.setMaxPrice(dto.getMaxPrice());

        cropPrice.setModalPrice(dto.getModalPrice());


        // Step 8: Save record

        cropPriceRepository.save(cropPrice);

        return true;
    }


    // Normalize optional string fields

    private String normalize(String value) {

        return value == null ? "" : value.trim();
    }


    // Validate required string fields

    private String required(String value, String field) {

        String normalized = normalize(value);

        if (normalized.isEmpty()) {

            throw new IllegalArgumentException(
                    field + " cannot be empty"
            );
        }

        return normalized;
    }


    // Support both API date formats

    private LocalDate parseDate(String date) {

        date = required(date, "arrivalDate");

        try {

            return LocalDate.parse(date);

        } catch (DateTimeParseException e) {

            return LocalDate.parse(
                    date,
                    DateTimeFormatter.ofPattern("dd/MM/uuuu")
            );
        }
    }
}

















//package com.smart_mandi.service;



//import com.smart_mandi.dto.external.MandiPriceDto;
//import com.smart_mandi.entity.Mandi;
//import com.smart_mandi.entity.Commodity;
//import com.smart_mandi.entity.CropPrice;
//
//import com.smart_mandi.repository.MandiRepository;
//import com.smart_mandi.repository.CommodityRepository;
//import com.smart_mandi.repository.CropPriceRepository;
//
//import lombok.RequiredArgsConstructor;
//
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.time.LocalDate;
//import java.time.format.DateTimeFormatter;
//import java.time.format.DateTimeParseException;


///temp
//@Service
//@RequiredArgsConstructor
//public class CropPricePersistenceService {
//
//    private final MandiRepository mandiRepository;
//    private final CommodityRepository commodityRepository;
//    private final CropPriceRepository cropPriceRepository;
//
//    @Transactional
//    public void savePrice(MandiPriceDto dto) {
//
//        String state = required(dto.getState(), "state");
//        String district = required(dto.getDistrict(), "district");
//        String market = required(dto.getMarket(), "market");
//        String commodityName = required(
//                dto.getCommodity(), "commodity"
//        );
//
//        String variety = normalize(dto.getVariety());
//        String grade = normalize(dto.getGrade());
//
//        LocalDate arrivalDate =
//                parseDate(dto.getArrivalDate());
//
//        // Step 1: Find or create mandi---not added long and lattitude yet
//
//        Mandi mandi = mandiRepository
//                .findByStateAndDistrictAndMarketName(
//                        state,
//                        district,
//                        market
//                )
//                .orElseGet(() -> mandiRepository.save(
//                        Mandi.builder()
//                                .state(state)
//                                .district(district)
//                                .marketName(market)
//                                .build()
//                ));
//
//        // Step 2: Find or create commodity
//
//        Commodity commodity = commodityRepository
//                .findByNameIgnoreCase(commodityName)
//                .orElseGet(() -> commodityRepository.save(
//                        Commodity.builder()
//                                .name(commodityName)
//                                .build()
//                ));
//
//        // Step 3: Find or create daily price record
//
//        CropPrice cropPrice = cropPriceRepository
//                .findByMandiIdAndCommodityIdAndVarietyAndGradeAndArrivalDate(
//                        mandi.getId(),
//                        commodity.getId(),
//                        variety,
//                        grade,
//                        arrivalDate
//                )
//                .orElseGet(() -> CropPrice.builder()
//                        .mandi(mandi)
//                        .commodity(commodity)
//                        .variety(variety)
//                        .grade(grade)
//                        .arrivalDate(arrivalDate)
//                        .build()
//                );
//
//        // Step 4: Update prices
//
//        cropPrice.setMinPrice(dto.getMinPrice());
//        cropPrice.setMaxPrice(dto.getMaxPrice());
//        cropPrice.setModalPrice(dto.getModalPrice());
//
//        // Step 5: Save record
//
//        cropPriceRepository.save(cropPrice);
//    }
//
//    private String normalize(String value) {
//
//        return value == null ? "" : value.trim();
//    }
//
//    private String required(String value, String field) {
//
//        String normalized = normalize(value);
//
//        if (normalized.isEmpty()) {
//            throw new IllegalArgumentException(
//                    field + " cannot be empty"
//            );
//        }
//
//        return normalized;
//    }
//
//    private LocalDate parseDate(String date) {
//
//        date = required(date, "arrivalDate");
//
//        try {
//            return LocalDate.parse(date);
//
//        } catch (DateTimeParseException e) {
//
//            return LocalDate.parse(
//                    date,
//                    DateTimeFormatter.ofPattern("dd/MM/uuuu")
//            );
//        }
//    }
//}