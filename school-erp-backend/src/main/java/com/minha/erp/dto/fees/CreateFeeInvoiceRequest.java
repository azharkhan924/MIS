package com.minha.erp.dto.fees;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record CreateFeeInvoiceRequest(
    @NotEmpty(message = "At least one student id is required") List<String> studentIds,
    @NotBlank(message = "Term is required") String term,
    @NotBlank(message = "Fee type is required") String feeType,
    @Positive(message = "Amount must be greater than zero") double amount,
    @NotBlank(message = "Due date is required") String dueDate
) {
}
