package com.smart_mandi.dto.farmer;

import java.time.LocalDateTime;

import com.smart_mandi.entity.SavedMandi;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SavedMandiDto {

    private Long id;
    private Long mandiId;
    private String marketName;
    private String district;
    private String state;
    private Double latitude;
    private Double longitude;
    private String nickname;
    private LocalDateTime createdAt;

    public static SavedMandiDto from(SavedMandi entity) {
        return SavedMandiDto.builder()
            .id(entity.getId())
            .mandiId(entity.getMandi().getId())
            .marketName(entity.getMandi().getMarketName())
            .district(entity.getMandi().getDistrict())
            .state(entity.getMandi().getState())
            .latitude(entity.getMandi().getLatitude())
            .longitude(entity.getMandi().getLongitude())
            .nickname(entity.getNickname())
            .createdAt(entity.getCreatedAt())
            .build();
    }
}
