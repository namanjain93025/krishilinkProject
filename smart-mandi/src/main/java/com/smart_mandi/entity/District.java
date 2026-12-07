package com.smart_mandi.entity;



import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "districts",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_state_district",
            columnNames = {"state_id", "name"}
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class District {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "state_id", nullable = false)
    private State state;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "api_name", nullable = false, length = 100)
    private String apiName;

    @Builder.Default
    @Column(nullable = false)
    private boolean enabled = true;
}