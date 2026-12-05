package com.cfit.data;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import jakarta.persistence.Column;

@Entity
@IdClass(FeatureVoteId.class)
@Table(name = "feature_votes")
public class FeatureVote {
    @Id
    @Column(name = "feature_id", length = 80)
    private String featureId;

    @Id
    @Column(name = "user_id", length = 36)
    private String userId;

    protected FeatureVote() {
    }

    public FeatureVote(String featureId, String userId) {
        this.featureId = featureId;
        this.userId = userId;
    }
}
