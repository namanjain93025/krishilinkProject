package com.smart_mandi.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "farmer_crops",
    indexes = {
        @Index(name = "idx_farmer_crop_user", columnList = "user_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FarmerCrop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "user_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_farmer_crops_user")
    )
    private User user;

    @Column(nullable = false, length = 100)
    private String commodity;

    @Column(nullable = false, length = 100)
    private String variety;

    @Column(nullable = false, length = 50)
    private String grade;

    @Column(name = "quantity_quintals", nullable = false, precision = 12, scale = 2)
    private BigDecimal quantityQuintals;

    @Column(name = "farm_latitude")
    private Double farmLatitude;

    @Column(name = "farm_longitude")
    private Double farmLongitude;

    @Column(name = "location_label", length = 150)
    private String locationLabel;

    @Column(length = 300)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now(ZoneOffset.UTC);
    }
}
