package com.smart_mandi.entity;



import com.smart_mandi.entity.SyncStatus;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "sync_logs",
    indexes = {
        @Index(
            name = "idx_sync_started",
            columnList = "started_at"
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SyncLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String source;

    @Column(name = "started_at", nullable = false)
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private SyncStatus status;

    @Column(name = "records_fetched")
    private int recordsFetched;

    @Column(name = "records_saved")
    private int recordsSaved;

    @Column(
        name = "error_message",
        columnDefinition = "TEXT"
    )
    private String errorMessage;
}
