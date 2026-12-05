package com.cfit.data;

public class ContentRecord {
    private final String id;
    private final String collectionName;
    private final String ownerId;
    private String data;

    public ContentRecord(String id, String collectionName, String ownerId, String data) {
        this.id = id;
        this.collectionName = collectionName;
        this.ownerId = ownerId;
        this.data = data;
    }

    public String getId() {
        return id;
    }

    public String getCollectionName() {
        return collectionName;
    }

    public String getOwnerId() {
        return ownerId;
    }

    public String getData() {
        return data;
    }

    public void setData(String data) {
        this.data = data;
    }
}
