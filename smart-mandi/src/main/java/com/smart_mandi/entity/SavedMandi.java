package com.smart_mandi.entity;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "saved_mandis",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_saved_mandi_user_mandi", columnNames = {"user_id", "mandi_id"})
    },
    indexes = {
        @Index(name = "idx_saved_mandi_user", columnList = "user_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SavedMandi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "user_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_saved_mandis_user")
    )
    private User user;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(
        name = "mandi_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_saved_mandis_mandi")
    )
    private Mandi mandi;

    @Column(length = 120)
    private String nickname;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now(ZoneOffset.UTC);
    }
}
