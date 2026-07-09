package com.minha.erp.service;

import com.minha.erp.dto.fees.CreateFeeInvoiceRequest;
import com.minha.erp.dto.fees.FeeInvoiceResponse;
import com.minha.erp.entity.FeeInvoice;
import com.minha.erp.entity.FeeStatus;
import com.minha.erp.entity.Student;
import com.minha.erp.exception.BadRequestException;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.FeeInvoiceRepository;
import com.minha.erp.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class FeeService {

    private final FeeInvoiceRepository feeInvoiceRepository;
    private final StudentRepository studentRepository;
    private final AccessControlService accessControlService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public FeeService(
        FeeInvoiceRepository feeInvoiceRepository,
        StudentRepository studentRepository,
        AccessControlService accessControlService,
        AuditService auditService,
        NotificationService notificationService
    ) {
        this.feeInvoiceRepository = feeInvoiceRepository;
        this.studentRepository = studentRepository;
        this.accessControlService = accessControlService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    @Transactional
    public List<FeeInvoiceResponse> createInvoices(CreateFeeInvoiceRequest request, String actorUsername) {
        LocalDate dueDate = LocalDate.parse(request.dueDate());
        List<FeeInvoiceResponse> created = request.studentIds().stream().map(idStr -> {
            UUID studentId = UUID.fromString(idStr);
            Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
            FeeInvoice invoice = feeInvoiceRepository.save(
                new FeeInvoice(student, request.term(), request.feeType(), request.amount(), dueDate));
            return toResponse(invoice);
        }).toList();

        auditService.log(actorUsername, "FEE_INVOICE_CREATE", "FeeInvoice", null,
            created.size() + " invoices created for " + request.feeType(), null);
        return created;
    }

    @Transactional(readOnly = true)
    public List<FeeInvoiceResponse> listForStudent(UUID studentId, String actorUsername) {
        accessControlService.assertCanViewStudent(studentId, actorUsername);
        return feeInvoiceRepository.findByStudent_IdOrderByDueDateDesc(studentId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<FeeInvoiceResponse> listAll() {
        return feeInvoiceRepository.findAllByOrderByDueDateDesc().stream().map(this::toResponse).toList();
    }

    @Transactional
    public FeeInvoiceResponse markPaid(UUID invoiceId, String actorUsername) {
        FeeInvoice invoice = feeInvoiceRepository.findById(invoiceId)
            .orElseThrow(() -> new ResourceNotFoundException("Invoice not found: " + invoiceId));
        accessControlService.assertCanViewStudent(invoice.getStudent().getId(), actorUsername);

        if (invoice.getStatus() == FeeStatus.PAID) {
            throw new BadRequestException("This invoice has already been paid.");
        }

        invoice.setStatus(FeeStatus.PAID);
        invoice.setPaidOn(Instant.now());
        feeInvoiceRepository.save(invoice);
        auditService.log(actorUsername, "FEE_PAYMENT", "FeeInvoice", invoiceId.toString(),
            invoice.getFeeType() + " — " + invoice.getAmount(), null);

        Student student = invoice.getStudent();
        String guardianEmail = student.getGuardians().stream().findFirst().map(p -> p.getUser().getEmail()).orElse(null);
        notificationService.notifyPaymentConfirmation(
            student.getGuardianName(), student.getGuardianPhone(), guardianEmail,
            student.getFullName(), invoice.getFeeType(), invoice.getAmount()
        );

        return toResponse(invoice);
    }

    private FeeInvoiceResponse toResponse(FeeInvoice invoice) {
        boolean overdue = invoice.getStatus() == FeeStatus.PENDING && invoice.getDueDate().isBefore(LocalDate.now());
        return new FeeInvoiceResponse(
            invoice.getId().toString(),
            invoice.getStudent().getId().toString(),
            invoice.getStudent().getFullName(),
            invoice.getTerm(),
            invoice.getFeeType(),
            invoice.getAmount(),
            invoice.getDueDate().toString(),
            invoice.getStatus().name(),
            overdue,
            invoice.getPaidOn() != null ? invoice.getPaidOn().toString() : null
        );
    }
}
