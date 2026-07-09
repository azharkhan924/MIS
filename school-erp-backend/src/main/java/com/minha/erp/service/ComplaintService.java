package com.minha.erp.service;

import com.minha.erp.dto.complaints.ComplaintRequest;
import com.minha.erp.dto.complaints.ComplaintResponse;
import com.minha.erp.dto.complaints.UpdateComplaintStatusRequest;
import com.minha.erp.entity.Complaint;
import com.minha.erp.entity.ComplaintStatus;
import com.minha.erp.entity.User;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.ComplaintRepository;
import com.minha.erp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public ComplaintService(
        ComplaintRepository complaintRepository,
        UserRepository userRepository,
        AuditService auditService,
        NotificationService notificationService
    ) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    @Transactional
    public ComplaintResponse submit(ComplaintRequest request, String actorUsername) {
        User user = userRepository.findByUsernameIgnoreCase(actorUsername)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + actorUsername));

        Complaint complaint = complaintRepository.save(
            new Complaint(user, request.category(), request.subject(), request.description()));

        auditService.log(actorUsername, "COMPLAINT_SUBMIT", "Complaint", complaint.getId().toString(), request.subject(), null);
        return toResponse(complaint);
    }

    @Transactional(readOnly = true)
    public java.util.List<ComplaintResponse> listMine(String actorUsername) {
        User user = userRepository.findByUsernameIgnoreCase(actorUsername)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + actorUsername));
        return complaintRepository.findByRaisedBy_IdOrderByCreatedAtDesc(user.getId()).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public java.util.List<ComplaintResponse> listAll() {
        return complaintRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional
    public ComplaintResponse updateStatus(UUID complaintId, UpdateComplaintStatusRequest request, String actorUsername) {
        Complaint complaint = complaintRepository.findById(complaintId)
            .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        complaint.setStatus(ComplaintStatus.valueOf(request.status()));
        if (request.resolutionNotes() != null) {
            complaint.setResolutionNotes(request.resolutionNotes());
        }
        complaintRepository.save(complaint);

        auditService.log(actorUsername, "COMPLAINT_STATUS_UPDATE", "Complaint", complaintId.toString(), request.status(), null);

        notificationService.notifyComplaintStatusChanged(
            complaint.getRaisedBy().getFullName(), complaint.getRaisedBy().getEmail(),
            complaint.getSubject(), complaint.getStatus().name()
        );

        return toResponse(complaint);
    }

    private ComplaintResponse toResponse(Complaint c) {
        return new ComplaintResponse(
            c.getId().toString(), c.getCategory(), c.getSubject(), c.getDescription(),
            c.getStatus().name(), c.getResolutionNotes(),
            c.getRaisedBy().getFullName(), c.getRaisedBy().getRole().name(),
            c.getCreatedAt().toString()
        );
    }
}
