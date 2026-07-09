package com.minha.erp.controller;

import com.minha.erp.dto.events.EventRequest;
import com.minha.erp.dto.events.EventResponse;
import com.minha.erp.entity.Event;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.EventRepository;
import com.minha.erp.service.AuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/events")
@Tag(name = "Events", description = "School calendar events planning APIs")
public class EventController {

    private final EventRepository eventRepository;
    private final AuditService auditService;

    public EventController(EventRepository eventRepository, AuditService auditService) {
        this.eventRepository = eventRepository;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List all planned calendar events")
    public ResponseEntity<List<EventResponse>> list() {
        List<EventResponse> list = eventRepository.findAllByOrderByEventDateAsc().stream()
            .map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Schedule a new school calendar event (Admin only)")
    public ResponseEntity<EventResponse> create(@Valid @RequestBody EventRequest request, Authentication auth) {
        Event event = new Event(
            request.title(),
            request.description(),
            LocalDate.parse(request.eventDate()),
            request.location()
        );
        Event saved = eventRepository.save(event);
        auditService.log(auth.getName(), "EVENT_CREATE", "Event", saved.getId().toString(), saved.getTitle(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cancel / delete a scheduled event (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        Event event = eventRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + id));
        eventRepository.delete(event);
        auditService.log(auth.getName(), "EVENT_DELETE", "Event", id.toString(), event.getTitle(), null);
        return ResponseEntity.noContent().build();
    }

    private EventResponse toResponse(Event event) {
        return new EventResponse(
            event.getId().toString(),
            event.getTitle(),
            event.getDescription(),
            event.getEventDate().toString(),
            event.getLocation()
        );
    }
}
