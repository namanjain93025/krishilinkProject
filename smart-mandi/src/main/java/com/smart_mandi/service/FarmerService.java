package com.smart_mandi.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.MandiRecommendationDto;
import com.smart_mandi.dto.auth.UserProfileDto;
import com.smart_mandi.dto.farmer.FarmerCropDto;
import com.smart_mandi.dto.farmer.FarmerCropRequest;
import com.smart_mandi.dto.farmer.FarmerDashboardDto;
import com.smart_mandi.dto.farmer.SaveMandiRequest;
import com.smart_mandi.dto.farmer.SavedMandiDto;
import com.smart_mandi.entity.FarmerCrop;
import com.smart_mandi.entity.Mandi;
import com.smart_mandi.entity.SavedMandi;
import com.smart_mandi.entity.User;
import com.smart_mandi.repository.FarmerCropRepository;
import com.smart_mandi.repository.MandiRepository;
import com.smart_mandi.repository.SavedMandiRepository;
import com.smart_mandi.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FarmerService {

    private final UserRepository userRepository;
    private final MandiRepository mandiRepository;
    private final SavedMandiRepository savedMandiRepository;
    private final FarmerCropRepository farmerCropRepository;
    private final MandiRecommendationService recommendationService;

    @Transactional(readOnly = true)
    public FarmerDashboardDto getDashboard(Long userId) {
        User user = getUser(userId);
        List<SavedMandiDto> savedMandis = savedMandiRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(SavedMandiDto::from)
            .toList();
        List<FarmerCropDto> crops = farmerCropRepository.findByUserIdOrderByUpdatedAtDesc(userId)
            .stream()
            .map(FarmerCropDto::from)
            .toList();

        return FarmerDashboardDto.builder()
            .profile(UserProfileDto.from(user))
            .savedMandisCount(savedMandis.size())
            .cropsCount(crops.size())
            .savedMandis(savedMandis)
            .crops(crops)
            .build();
    }

    @Transactional(readOnly = true)
    public List<SavedMandiDto> getSavedMandis(Long userId) {
        return savedMandiRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(SavedMandiDto::from)
            .toList();
    }

    @Transactional
    public SavedMandiDto saveMandi(Long userId, SaveMandiRequest request) {
        User user = getUser(userId);
        Mandi mandi = mandiRepository.findById(request.getMandiId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mandi not found"));

        if (savedMandiRepository.existsByUserIdAndMandiId(userId, mandi.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This mandi is already saved");
        }

        SavedMandi saved = SavedMandi.builder()
            .user(user)
            .mandi(mandi)
            .nickname(StringUtils.hasText(request.getNickname()) ? request.getNickname().trim() : null)
            .build();

        return SavedMandiDto.from(savedMandiRepository.save(saved));
    }

    @Transactional
    public void deleteSavedMandi(Long userId, Long savedMandiId) {
        SavedMandi existing = savedMandiRepository.findById(savedMandiId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Saved mandi not found"));

        if (!existing.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot delete another farmer's saved mandi");
        }

        savedMandiRepository.delete(existing);
    }

    @Transactional(readOnly = true)
    public List<FarmerCropDto> getCrops(Long userId) {
        return farmerCropRepository.findByUserIdOrderByUpdatedAtDesc(userId)
            .stream()
            .map(FarmerCropDto::from)
            .toList();
    }

    @Transactional
    public FarmerCropDto createCrop(Long userId, FarmerCropRequest request) {
        User user = getUser(userId);
        FarmerCrop crop = FarmerCrop.builder()
            .user(user)
            .commodity(request.getCommodity().trim())
            .variety(request.getVariety().trim())
            .grade(request.getGrade().trim())
            .quantityQuintals(request.getQuantityQuintals())
            .farmLatitude(request.getFarmLatitude())
            .farmLongitude(request.getFarmLongitude())
            .locationLabel(StringUtils.hasText(request.getLocationLabel()) ? request.getLocationLabel().trim() : null)
            .notes(StringUtils.hasText(request.getNotes()) ? request.getNotes().trim() : null)
            .build();

        return FarmerCropDto.from(farmerCropRepository.save(crop));
    }

    @Transactional
    public FarmerCropDto updateCrop(Long userId, Long cropId, FarmerCropRequest request) {
        FarmerCrop crop = farmerCropRepository.findById(cropId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Crop record not found"));

        if (!crop.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot modify another farmer's crop record");
        }

        crop.setCommodity(request.getCommodity().trim());
        crop.setVariety(request.getVariety().trim());
        crop.setGrade(request.getGrade().trim());
        crop.setQuantityQuintals(request.getQuantityQuintals());
        crop.setFarmLatitude(request.getFarmLatitude());
        crop.setFarmLongitude(request.getFarmLongitude());
        crop.setLocationLabel(StringUtils.hasText(request.getLocationLabel()) ? request.getLocationLabel().trim() : null);
        crop.setNotes(StringUtils.hasText(request.getNotes()) ? request.getNotes().trim() : null);

        return FarmerCropDto.from(farmerCropRepository.save(crop));
    }

    @Transactional
    public void deleteCrop(Long userId, Long cropId) {
        FarmerCrop crop = farmerCropRepository.findById(cropId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Crop record not found"));

        if (!crop.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot delete another farmer's crop record");
        }

        farmerCropRepository.delete(crop);
    }

    @Transactional(readOnly = true)
    public List<MandiRecommendationDto> getPersonalizedRecommendations(
            Long userId,
            Long cropId,
            double radius,
            BigDecimal costPerKm) {

        FarmerCrop crop;
        if (cropId != null) {
            crop = farmerCropRepository.findById(cropId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Crop record not found"));
            if (!crop.getUser().getId().equals(userId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot access another farmer's crop record");
            }
        } else {
            crop = farmerCropRepository.findByUserIdOrderByUpdatedAtDesc(userId).stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Add a crop profile with farm coordinates to get personalized recommendations"
                ));
        }

        if (crop.getFarmLatitude() == null || crop.getFarmLongitude() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Farm latitude and longitude are required on your crop profile"
            );
        }

        return recommendationService.recommendMandis(
            crop.getFarmLatitude(),
            crop.getFarmLongitude(),
            radius,
            crop.getCommodity(),
            crop.getVariety(),
            crop.getGrade(),
            crop.getQuantityQuintals(),
            costPerKm
        );
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
