package com.smart_mandi.exception;

import java.time.LocalDateTime;
import java.time.ZoneId;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.ErrorResponse;

import jakarta.servlet.http.HttpServletRequest;

import lombok.extern.slf4j.Slf4j;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {


    // 1. Handle ResponseStatusException

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponse> handleResponseStatus(

            ResponseStatusException ex,

            HttpServletRequest request) {

        return buildResponse(

                ex.getStatusCode().value(),

                ex.getReason() != null
                        ? ex.getReason()
                        : "Request failed",

                request
        );
    }


    // 2. Handle missing request parameters

    @ExceptionHandler(
            MissingServletRequestParameterException.class
    )
    public ResponseEntity<ErrorResponse> handleMissingParameter(

            MissingServletRequestParameterException ex,

            HttpServletRequest request) {

        return buildResponse(

                HttpStatus.BAD_REQUEST.value(),

                "Missing required parameter: "
                        + ex.getParameterName(),

                request
        );
    }


    // 3. Handle invalid parameter types

    @ExceptionHandler(
            MethodArgumentTypeMismatchException.class
    )
    public ResponseEntity<ErrorResponse> handleTypeMismatch(

            MethodArgumentTypeMismatchException ex,

            HttpServletRequest request) {

        return buildResponse(

                HttpStatus.BAD_REQUEST.value(),

                "Invalid value for parameter: "
                        + ex.getName(),

                request
        );
    }


    // 4. Handle external API failures

    @ExceptionHandler(RestClientException.class)
    public ResponseEntity<ErrorResponse> handleExternalApi(

            RestClientException ex,

            HttpServletRequest request) {

        log.warn(
                "External API request failed: {}",
                ex.getClass().getSimpleName()
        );

        return buildResponse(

                HttpStatus.SERVICE_UNAVAILABLE.value(),

                "External service is temporarily unavailable. "
                        + "Please try again later.",

                request
        );
    }


    // 5. Handle unexpected exceptions

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneralException(

            Exception ex,

            HttpServletRequest request) {

        log.error(
                "Unexpected request failure: {}",
                ex.getClass().getSimpleName()
        );

        return buildResponse(

                HttpStatus.INTERNAL_SERVER_ERROR.value(),

                "Something went wrong. Please try again later.",

                request
        );
    }


    // Common method to build error responses

    private ResponseEntity<ErrorResponse> buildResponse(

            int status,

            String message,

            HttpServletRequest request) {

        HttpStatus httpStatus = HttpStatus.resolve(status);

        ErrorResponse response = ErrorResponse.builder()

                .timestamp(
                        LocalDateTime.now(
                                ZoneId.of("Asia/Kolkata")
                        )
                )

                .status(status)

                .error(
                        httpStatus != null
                                ? httpStatus.getReasonPhrase()
                                : "Error"
                )

                .message(message)

                .path(request.getRequestURI())

                .build();

        return ResponseEntity.status(status).body(response);
    }
    
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> handleInvalidRequestBody(
            HttpMessageNotReadableException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Invalid or missing JSON request body",
                request
        );
    }
    
}
