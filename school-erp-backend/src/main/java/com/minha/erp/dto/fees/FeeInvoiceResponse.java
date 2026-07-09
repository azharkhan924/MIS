package com.minha.erp.dto.fees;

public record FeeInvoiceResponse(
    String id,
    String studentId,
    String studentName,
    String term,
    String feeType,
    double amount,
    String dueDate,
    String status,
    boolean overdue,
    String paidOn
) {
}
