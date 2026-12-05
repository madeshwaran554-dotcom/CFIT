package com.cfit.data;

import java.io.Serializable;
import java.util.Objects;

public class FeatureVoteId implements Serializable {
    private String featureId;
    private String userId;

    public FeatureVoteId() {
    }

    public FeatureVoteId(String featureId, String userId) {
        this.featureId = featureId;
        this.userId = userId;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) return true;
        if (!(other instanceof FeatureVoteId that)) return false;
        return Objects.equals(featureId, that.featureId) && Objects.equals(userId, that.userId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(featureId, userId);
    }
}
