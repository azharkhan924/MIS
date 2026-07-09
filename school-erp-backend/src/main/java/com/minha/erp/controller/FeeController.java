package com.minha.erp.controller;

import com.minha.erp.dto.fees.CreateFeeInvoiceRequest;
import com.minha.erp.dto.fees.FeeInvoiceResponse;
import com.minha.erp.service.FeeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/fees")
@Tag(name = "Fees", description = "Fee invoices — create, view, and pay")
public class FeeController {

    private final FeeService feeService;

    public FeeController(FeeService feeService) {
        this.feeService = feeService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create fee invoices for one or more students (Admin only)")
    public ResponseEntity<List<FeeInvoiceResponse>> create(@Valid @RequestBody CreateFeeInvoiceRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(feeService.createInvoices(request, auth.getName()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List every fee invoice in the system (Admin only)")
    public ResponseEntity<List<FeeInvoiceResponse>> listAll() {
        return ResponseEntity.ok(feeService.listAll());
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "List a student's fee invoices (self, guardian, or staff)")
    public ResponseEntity<List<FeeInvoiceResponse>> listForStudent(@PathVariable UUID studentId, Authentication auth) {
        return ResponseEntity.ok(feeService.listForStudent(studentId, auth.getName()));
    }

    @PostMapping("/{invoiceId}/pay")
    @PreAuthorize("hasAnyRole('ADMIN', 'STUDENT', 'PARENT')")
    @Operation(summary = "Mark an invoice as paid — Admin on anyone's behalf, or a student/parent for their own")
    public ResponseEntity<FeeInvoiceResponse> pay(@PathVariable UUID invoiceId, Authentication auth) {
        return ResponseEntity.ok(feeService.markPaid(invoiceId, auth.getName()));
    }
}
