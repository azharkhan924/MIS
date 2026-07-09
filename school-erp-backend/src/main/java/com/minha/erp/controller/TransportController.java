package com.minha.erp.controller;

import com.minha.erp.dto.transport.TransportRequest;
import com.minha.erp.dto.transport.TransportResponse;
import com.minha.erp.entity.TransportRoute;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.TransportRouteRepository;
import com.minha.erp.service.AuditService;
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
@RequestMapping("/transport")
@Tag(name = "Transport", description = "Bus routes and transport tracking APIs")
public class TransportController {

    private final TransportRouteRepository transportRouteRepository;
    private final AuditService auditService;

    public TransportController(TransportRouteRepository transportRouteRepository, AuditService auditService) {
        this.transportRouteRepository = transportRouteRepository;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List all transport routes")
    public ResponseEntity<List<TransportResponse>> list() {
        List<TransportResponse> list = transportRouteRepository.findAllByOrderByRouteNoAsc().stream()
            .map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new bus transport route (Admin only)")
    public ResponseEntity<TransportResponse> create(@Valid @RequestBody TransportRequest request, Authentication auth) {
        TransportRoute route = new TransportRoute(
            request.routeNo(),
            request.driverName(),
            request.driverPhone(),
            request.stops(),
            request.status()
        );
        TransportRoute saved = transportRouteRepository.save(route);
        auditService.log(auth.getName(), "TRANSPORT_CREATE", "TransportRoute", saved.getId().toString(), saved.getRouteNo(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a transport route (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        TransportRoute route = transportRouteRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Route not found: " + id));
        transportRouteRepository.delete(route);
        auditService.log(auth.getName(), "TRANSPORT_DELETE", "TransportRoute", id.toString(), route.getRouteNo(), null);
        return ResponseEntity.noContent().build();
    }

    private TransportResponse toResponse(TransportRoute route) {
        return new TransportResponse(
            route.getId().toString(),
            route.getRouteNo(),
            route.getDriverName(),
            route.getDriverPhone(),
            route.getStops(),
            route.getStatus()
        );
    }
}
