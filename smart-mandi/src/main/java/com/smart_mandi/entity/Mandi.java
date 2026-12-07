package com.smart_mandi.entity;


import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "mandis",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_mandi_location",
            columnNames = {
                "state",
                "district",
                "market_name"
            }
        )
    },
    indexes = {
        @Index(
            name = "idx_mandi_state_district",
            columnList = "state, district"
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Mandi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
        name = "market_name",
        nullable = false,
        length = 150
    )
    private String marketName;

    @Column(nullable = false, length = 100)
    private String district;

    @Column(nullable = false, length = 100)
    private String state;

    private Double latitude;

    private Double longitude;
}