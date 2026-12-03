package com.example.traffic_management_system.GlobalExceptionHandler;

import com.example.traffic_management_system.Dto.ErrorDetection;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalException {
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ErrorDetection> handleRuntimeException(
            RuntimeException ex) {
        ErrorDetection errorResponse =
                new ErrorDetection(
                        HttpStatus.BAD_REQUEST.value(),
                        ex.getMessage()
                );

        return new ResponseEntity<>(
                errorResponse,
                HttpStatus.BAD_REQUEST
        );

    }

    }
