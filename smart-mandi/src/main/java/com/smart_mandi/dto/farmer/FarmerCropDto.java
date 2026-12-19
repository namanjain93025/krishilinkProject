package com.smart_mandi.dto.farmer;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.smart_mandi.entity.FarmerCrop;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class FarmerCropDto {

    private Long id;
    private String commodity;
    private String variety;
    private String grade;
    private BigDecimal quantityQuintals;
    private Double farmLatitude;
    private Double farmLongitude;
    private String locationLabel;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static FarmerCropDto from(FarmerCrop crop) {
        return FarmerCropDto.builder()
            .id(crop.getId())
            .commodity(crop.getCommodity())
            .variety(crop.getVariety())
            .grade(crop.getGrade())
            .quantityQuintals(crop.getQuantityQuintals())
            .farmLatitude(crop.getFarmLatitude())
            .farmLongitude(crop.getFarmLongitude())
            .locationLabel(crop.getLocationLabel())
            .notes(crop.getNotes())
            .createdAt(crop.getCreatedAt())
            .updatedAt(crop.getUpdatedAt())
            .build();
    }
}
