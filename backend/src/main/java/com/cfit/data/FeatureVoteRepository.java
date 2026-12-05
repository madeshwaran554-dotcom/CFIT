package com.cfit.data;

import org.springframework.data.jpa.repository.JpaRepository;

public interface FeatureVoteRepository extends JpaRepository<FeatureVote, FeatureVoteId> {
    boolean existsByFeatureIdAndUserId(String featureId, String userId);

    long countByFeatureId(String featureId);

    void deleteByFeatureIdAndUserId(String featureId, String userId);
}
