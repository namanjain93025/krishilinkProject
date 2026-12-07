package com.smart_mandi.entity;

import java.math.BigDecimal;

import com.smart_mandi.enums.VehicleType;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "transport_providers",
    indexes = {
        @Index(
            name = "idx_transport_active",
            columnList = "active"
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransportProvider {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "provider_name", nullable = false, length = 150)
    private String providerName;

    @Column(name = "phone_number", nullable = false, length = 30)
    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_type", nullable = false, length = 30)
    private VehicleType vehicleType;

    @Column(
        name = "capacity_quintals",
        nullable = false,
        precision = 10,
        scale = 2
    )
    private BigDecimal capacityQuintals;

    @Column(
        name = "cost_per_km",
        nullable = false,
        precision = 10,
        scale = 2
    )
    private BigDecimal costPerKm;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Builder.Default
    @Column(nullable = false)
    private boolean active = true;
}
