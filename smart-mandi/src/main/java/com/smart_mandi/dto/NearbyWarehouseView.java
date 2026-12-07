package com.smart_mandi.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public interface NearbyWarehouseView {

    Long getId();

    String getWarehouseName();

    String getPhoneNumber();

    String getWarehouseType();

    BigDecimal getAvailableCapacityQuintals();

    LocalDate getCapacityUpdatedOn();

    BigDecimal getStorageRate();

    Double getLatitude();

    Double getLongitude();

    Double getDistanceKm();
}
