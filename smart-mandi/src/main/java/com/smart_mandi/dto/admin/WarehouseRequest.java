package com.smart_mandi.dto.admin;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.smart_mandi.enums.WarehouseType;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class WarehouseRequest {

    @NotBlank(message = "Warehouse name is required")
    @Size(max = 150)
    private String warehouseName;

    @NotBlank(message = "Phone number is required")
    @Size(max = 30)
    private String phoneNumber;

    @NotNull(message = "Warehouse type is required")
    private WarehouseType warehouseType;

    @DecimalMin(value = "0.0")
    private BigDecimal availableCapacityQuintals;

    private LocalDate capacityUpdatedOn;

    @NotNull(message = "Storage rate is required")
    @DecimalMin(value = "0.0")
    private BigDecimal storageRate;

    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    private boolean active = true;
}
