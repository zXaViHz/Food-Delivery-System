package com.portfolio.fooddelivery.exception;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class ErrorResponse {

    private String message;
    private String path;
    private int status;
    private Instant timestamp;
}
