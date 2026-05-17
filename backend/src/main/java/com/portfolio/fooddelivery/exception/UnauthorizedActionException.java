package com.portfolio.fooddelivery.exception;

public class UnauthorizedActionException extends ApiException {

    public UnauthorizedActionException(String message) {
        super(message);
    }
}
