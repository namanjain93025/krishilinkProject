package com.smart_mandi.dto;


public interface NearbyMandiDto {

    Long getId();

    String getMarketName();

    String getDistrict();

    String getState();

    Double getLatitude();

    Double getLongitude();

    Double getDistanceKm();
}