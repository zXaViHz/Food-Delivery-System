package com.portfolio.fooddelivery.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OperatingHoursRequest {

    @NotBlank
    private String open;

    @NotBlank
    private String close;
}
