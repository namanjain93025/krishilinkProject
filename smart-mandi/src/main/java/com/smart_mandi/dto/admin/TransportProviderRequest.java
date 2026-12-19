package com.smart_mandi.dto.admin;

import java.math.BigDecimal;

import com.smart_mandi.enums.VehicleType;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TransportProviderRequest {

    @NotBlank(message = "Provider name is required")
    @Size(max = 150)
    private String providerName;

    @NotBlank(message = "Phone number is required")
    @Size(max = 30)
    private String phoneNumber;

    @NotNull(message = "Vehicle type is required")
    private VehicleType vehicleType;

    @NotNull(message = "Capacity is required")
    @DecimalMin(value = "0.1")
    private BigDecimal capacityQuintals;

    @NotNull(message = "Cost per km is required")
    @DecimalMin(value = "0.0")
    private BigDecimal costPerKm;

    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    private boolean active = true;
}
