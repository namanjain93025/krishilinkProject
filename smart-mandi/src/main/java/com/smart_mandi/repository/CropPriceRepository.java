package com.smart_mandi.repository;


import com.smart_mandi.entity.CropPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface CropPriceRepository
        extends JpaRepository<CropPrice, Long> {

    // Find existing daily price for synchronization
    Optional<CropPrice>
    findByMandiIdAndCommodityIdAndVarietyAndGradeAndArrivalDate(
            Long mandiId,
            Long commodityId,
            String variety,
            String grade,
            LocalDate arrivalDate
    );

    // Find all prices for a particular date
    List<CropPrice> findByArrivalDate(
            LocalDate arrivalDate
    );

    // Find commodity prices for a particular date
    List<CropPrice> findByCommodityIdAndArrivalDate(
            Long commodityId,
            LocalDate arrivalDate
    );

    // Find mandi prices for a particular date
    List<CropPrice> findByMandiIdAndArrivalDate(
            Long mandiId,
            LocalDate arrivalDate
    );

    // Historical crop prices
    List<CropPrice>
    findByMandiIdAndCommodityIdAndArrivalDateBetweenOrderByArrivalDateAsc(
            Long mandiId,
            Long commodityId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Find prices for shortlisted nearby mandis
    @Query("""
        SELECT cp
        FROM CropPrice cp
        JOIN FETCH cp.mandi m
        JOIN FETCH cp.commodity c
        WHERE m.id IN :mandiIds
        AND c.id = :commodityId
        AND cp.arrivalDate = :arrivalDate
        ORDER BY cp.modalPrice DESC
        """)
    List<CropPrice> findNearbyMandiPrices(
            @Param("mandiIds") List<Long> mandiIds,
            @Param("commodityId") Long commodityId,
            @Param("arrivalDate") LocalDate arrivalDate
    );

    // Find latest available reporting date
    @Query("""
        SELECT MAX(cp.arrivalDate)
        FROM CropPrice cp
        WHERE cp.mandi.id = :mandiId
        AND cp.commodity.id = :commodityId
        """)
    Optional<LocalDate> findLatestAvailableDate(
            @Param("mandiId") Long mandiId,
            @Param("commodityId") Long commodityId
    );
    
    
    @Query("""
    	    SELECT cp
    	    FROM CropPrice cp

    	    JOIN FETCH cp.mandi m
    	    JOIN FETCH cp.commodity c

    	    WHERE m.id IN :mandiIds

    	    AND c.id = :commodityId

    	    AND cp.arrivalDate BETWEEN :fromDate AND :toDate

    	    AND cp.arrivalDate = (

    	        SELECT MAX(cp2.arrivalDate)

    	        FROM CropPrice cp2

    	        WHERE cp2.mandi.id = cp.mandi.id

    	        AND cp2.commodity.id = cp.commodity.id

    	        AND cp2.arrivalDate <= :toDate
    	    )

    	    AND cp.modalPrice > 0

    	    """)

    	List<CropPrice> findLatestNearbyMandiPrices(

    	        @Param("mandiIds") List<Long> mandiIds,

    	        @Param("commodityId") Long commodityId,

    	        @Param("fromDate") LocalDate fromDate,

    	        @Param("toDate") LocalDate toDate
    	);
    
    @Query("""
    	    SELECT DISTINCT cp.variety
    	    FROM CropPrice cp

    	    WHERE cp.commodity.id = :commodityId

    	    AND TRIM(cp.variety) <> ''

    	    ORDER BY cp.variety ASC
    	    """)
    	List<String> findDistinctVarieties(

    	        @Param("commodityId") Long commodityId
    	);

    @Query("""
    	    SELECT DISTINCT cp.grade
    	    FROM CropPrice cp

    	    WHERE cp.commodity.id = :commodityId

    	    AND LOWER(cp.variety) = LOWER(:variety)

    	    AND TRIM(cp.grade) <> ''

    	    ORDER BY cp.grade ASC
    	    """)
    	List<String> findDistinctGrades(

    	        @Param("commodityId") Long commodityId,

    	        @Param("variety") String variety
    	);
    
    @Query("""
    	    SELECT cp
    	    FROM CropPrice cp
    	    WHERE cp.mandi.id = :mandiId
    	    AND cp.commodity.id = :commodityId
    	    AND LOWER(cp.variety) = LOWER(:variety)
    	    AND cp.arrivalDate BETWEEN :fromDate AND :toDate
    	    AND cp.modalPrice > 0
    	    ORDER BY cp.arrivalDate ASC
    	    """)
    	List<CropPrice> findHistoricalPricesForForecast(

    	    @Param("mandiId") Long mandiId,

    	    @Param("commodityId") Long commodityId,

    	    @Param("variety") String variety,

    	    @Param("fromDate") LocalDate fromDate,

    	    @Param("toDate") LocalDate toDate

    	);

}