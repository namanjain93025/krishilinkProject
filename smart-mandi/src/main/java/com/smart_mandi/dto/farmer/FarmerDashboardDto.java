package com.smart_mandi.dto.farmer;

import java.util.List;

import com.smart_mandi.dto.auth.UserProfileDto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class FarmerDashboardDto {

    private UserProfileDto profile;
    private int savedMandisCount;
    private int cropsCount;
    private List<SavedMandiDto> savedMandis;
    private List<FarmerCropDto> crops;
}
