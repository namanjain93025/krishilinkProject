package com.smart_mandi.repository;


import com.smart_mandi.entity.SyncLog;
import com.smart_mandi.entity.SyncStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SyncLogRepository
        extends JpaRepository<SyncLog, Long> {

    Optional<SyncLog> findFirstByOrderByStartedAtDesc();

    Optional<SyncLog>
    findFirstBySourceAndStatusOrderByStartedAtDesc(
            String source,
            SyncStatus status
    );

    List<SyncLog> findTop10ByOrderByStartedAtDesc();

    List<SyncLog> findByStatusOrderByStartedAtDesc(
            SyncStatus status
    );

    boolean existsBySourceAndStatus(
            String source,
            SyncStatus status
    );
}
