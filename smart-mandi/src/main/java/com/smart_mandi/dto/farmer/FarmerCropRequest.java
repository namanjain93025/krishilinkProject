package com.smart_mandi.dto.farmer;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FarmerCropRequest {

    @NotBlank(message = "Commodity is required")
    @Size(max = 100)
    private String commodity;

    @NotBlank(message = "Variety is required")
    @Size(max = 100)
    private String variety;

    @NotBlank(message = "Grade is required")
    @Size(max = 50)
    private String grade;

    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.1", message = "Quantity must be positive")
    @DecimalMax(value = "100000", message = "Quantity is too large")
    private BigDecimal quantityQuintals;

    @DecimalMin(value = "-90.0")
    @DecimalMax(value = "90.0")
    private Double farmLatitude;

    @DecimalMin(value = "-180.0")
    @DecimalMax(value = "180.0")
    private Double farmLongitude;

    @Size(max = 150)
    private String locationLabel;

    @Size(max = 300)
    private String notes;
}
