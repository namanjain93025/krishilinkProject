package com.smart_mandi.entity;


import jakarta.persistence.*;
import lombok.*;

import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "crop_prices",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_daily_crop_price",
            columnNames = {
                "mandi_id",
                "commodity_id",
                "variety",
                "grade",
                "arrival_date"
            }
        )
    },
    indexes = {
        @Index(
            name = "idx_crop_date",
            columnList = "commodity_id, arrival_date"
        ),
        @Index(
            name = "idx_mandi_date",
            columnList = "mandi_id, arrival_date"
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CropPrice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "mandi_id", nullable = false)
    private Mandi mandi;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "commodity_id", nullable = false)
    private Commodity commodity;

    @Builder.Default
    @Column(nullable = false, length = 150)
    private String variety = "";

    @Builder.Default
    @Column(nullable = false, length = 100)
    private String grade = "";

    @Column(
        name = "min_price",
        precision = 10,
        scale = 2
    )
    private BigDecimal minPrice;

    @Column(
        name = "max_price",
        precision = 10,
        scale = 2
    )
    private BigDecimal maxPrice;

    @Column(
        name = "modal_price",
        precision = 10,
        scale = 2
    )
    private BigDecimal modalPrice;

    @Column(name = "arrival_date", nullable = false)
    private LocalDate arrivalDate;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}