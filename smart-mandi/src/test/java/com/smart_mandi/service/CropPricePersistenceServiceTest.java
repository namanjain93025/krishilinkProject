package com.smart_mandi.service;

import com.smart_mandi.dto.external.MandiPriceDto;
import com.smart_mandi.entity.Commodity;
import com.smart_mandi.entity.CropPrice;
import com.smart_mandi.entity.Mandi;
import com.smart_mandi.repository.CommodityRepository;
import com.smart_mandi.repository.CropPriceRepository;
import com.smart_mandi.repository.MandiRepository;
import com.smart_mandi.service.CropPricePersistenceService.HistoricalSaveOutcome;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CropPricePersistenceServiceTest {

    @Mock
    private MandiRepository mandiRepository;

    @Mock
    private CommodityRepository commodityRepository;

    @Mock
    private CropPriceRepository cropPriceRepository;

    @InjectMocks
    private CropPricePersistenceService service;

    private Mandi mandi;
    private Commodity commodity;

    @BeforeEach
    void setUp() {
        mandi = Mandi.builder().id(10L).state("Madhya Pradesh").district("Indore").marketName("Indore APMC").build();
        commodity = Commodity.builder().id(20L).name("Wheat").build();
    }

    @Test
    void saveHistoricalPriceWithOutcome_insertsWhenNotExisting() {
        when(mandiRepository.findByStateAndDistrictAndMarketName("Madhya Pradesh", "Indore", "Indore APMC"))
                .thenReturn(Optional.of(mandi));
        when(commodityRepository.findByNameIgnoreCase("Wheat"))
                .thenReturn(Optional.of(commodity));
        when(cropPriceRepository.findByMandiIdAndCommodityIdAndVarietyAndGradeAndArrivalDate(
                10L, 20L, "Wheat", "FAQ", LocalDate.of(2026, 12, 8)))
                .thenReturn(Optional.empty());

        HistoricalSaveOutcome outcome = service.saveHistoricalPriceWithOutcome(sampleDto("2500", "2700", "2600"));

        assertEquals(HistoricalSaveOutcome.INSERTED, outcome);
        verify(cropPriceRepository).save(any(CropPrice.class));
    }

    @Test
    void saveHistoricalPriceWithOutcome_skipsWhenIdenticalRecordExists() {
        CropPrice existing = CropPrice.builder()
                .id(1L)
                .mandi(mandi)
                .commodity(commodity)
                .variety("Wheat")
                .grade("FAQ")
                .arrivalDate(LocalDate.of(2026, 12, 8))
                .minPrice(new BigDecimal("2500.00"))
                .maxPrice(new BigDecimal("2700.00"))
                .modalPrice(new BigDecimal("2600.00"))
                .build();

        when(mandiRepository.findByStateAndDistrictAndMarketName("Madhya Pradesh", "Indore", "Indore APMC"))
                .thenReturn(Optional.of(mandi));
        when(commodityRepository.findByNameIgnoreCase("Wheat"))
                .thenReturn(Optional.of(commodity));
        when(cropPriceRepository.findByMandiIdAndCommodityIdAndVarietyAndGradeAndArrivalDate(
                10L, 20L, "Wheat", "FAQ", LocalDate.of(2026, 12, 8)))
                .thenReturn(Optional.of(existing));

        HistoricalSaveOutcome outcome = service.saveHistoricalPriceWithOutcome(sampleDto("2500", "2700", "2600"));

        assertEquals(HistoricalSaveOutcome.SKIPPED_EXISTING, outcome);
        verify(cropPriceRepository, never()).save(any());
    }

    @Test
    void saveHistoricalPriceWithOutcome_reportsConflictAndPreservesExistingPrice() {
        CropPrice existing = CropPrice.builder()
                .id(1L)
                .mandi(mandi)
                .commodity(commodity)
                .variety("Wheat")
                .grade("FAQ")
                .arrivalDate(LocalDate.of(2026, 12, 8))
                .minPrice(new BigDecimal("2500.00"))
                .maxPrice(new BigDecimal("2700.00"))
                .modalPrice(new BigDecimal("2600.00"))
                .build();

        when(mandiRepository.findByStateAndDistrictAndMarketName("Madhya Pradesh", "Indore", "Indore APMC"))
                .thenReturn(Optional.of(mandi));
        when(commodityRepository.findByNameIgnoreCase("Wheat"))
                .thenReturn(Optional.of(commodity));
        when(cropPriceRepository.findByMandiIdAndCommodityIdAndVarietyAndGradeAndArrivalDate(
                10L, 20L, "Wheat", "FAQ", LocalDate.of(2026, 12, 8)))
                .thenReturn(Optional.of(existing));

        HistoricalSaveOutcome outcome = service.saveHistoricalPriceWithOutcome(sampleDto("2500", "2700", "2650"));

        assertEquals(HistoricalSaveOutcome.CONFLICT, outcome);
        assertEquals(new BigDecimal("2600.00"), existing.getModalPrice());
        verify(cropPriceRepository, never()).save(any());
    }

    @Test
    void previewHistoricalPriceOutcome_doesNotPersistAnything() {
        when(mandiRepository.findByStateAndDistrictAndMarketName("Madhya Pradesh", "Indore", "Indore APMC"))
                .thenReturn(Optional.empty());
        when(commodityRepository.findByNameIgnoreCase("Wheat"))
                .thenReturn(Optional.empty());

        HistoricalSaveOutcome outcome = service.previewHistoricalPriceOutcome(sampleDto("2500", "2700", "2600"));

        assertEquals(HistoricalSaveOutcome.INSERTED, outcome);
        verify(mandiRepository, never()).save(any());
        verify(commodityRepository, never()).save(any());
        verify(cropPriceRepository, never()).save(any());
    }

    private MandiPriceDto sampleDto(String min, String max, String modal) {
        return MandiPriceDto.builder()
                .state("Madhya Pradesh")
                .district("Indore")
                .market("Indore APMC")
                .commodity("Wheat")
                .variety("Wheat")
                .grade("FAQ")
                .arrivalDate("2026-12-08")
                .minPrice(new BigDecimal(min))
                .maxPrice(new BigDecimal(max))
                .modalPrice(new BigDecimal(modal))
                .build();
    }
}
