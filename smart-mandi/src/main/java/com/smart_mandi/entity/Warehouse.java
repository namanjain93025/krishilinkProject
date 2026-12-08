package com.smart_mandi.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

import com.smart_mandi.enums.WarehouseType;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "warehouses",
    indexes = {
        @Index(
            name = "idx_warehouse_active",
            columnList = "active"
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Warehouse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "warehouse_name", nullable = false, length = 150)
    private String warehouseName;

    @Column(name = "phone_number", nullable = false, length = 30)
    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "warehouse_type", nullable = false, length = 30)
    private WarehouseType warehouseType;

    // Reported by the warehouse; null means unknown
    @Column(
        name = "available_capacity_quintals",
        precision = 12,
        scale = 2
    )
    private BigDecimal availableCapacityQuintals;

    // Date the reported capacity was last confirmed; null means unknown
    @Column(name = "capacity_updated_on")
    private LocalDate capacityUpdatedOn;

    // Rupees per quintal per day
    @Column(
        name = "storage_rate",
        nullable = false,
        precision = 10,
        scale = 2
    )
    private BigDecimal storageRate;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Builder.Default
    @Column(nullable = false)
    private boolean active = true;

    @Builder.Default
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "warehouse_commodities",
        joinColumns = @JoinColumn(name = "warehouse_id"),
        inverseJoinColumns = @JoinColumn(name = "commodity_id")
    )
    private Set<Commodity> commodities = new HashSet<>();
}
