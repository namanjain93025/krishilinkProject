package com.smart_mandi.dto;

import java.math.BigDecimal;

public interface NearbyTransportProviderView {

    Long getId();

    String getProviderName();

    String getPhoneNumber();

    String getVehicleType();

    BigDecimal getCapacityQuintals();

    BigDecimal getCostPerKm();

    Double getLatitude();

    Double getLongitude();

    Double getDistanceKm();
}
