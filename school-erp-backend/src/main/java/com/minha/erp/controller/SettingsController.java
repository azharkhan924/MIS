package com.minha.erp.controller;

import com.minha.erp.entity.SystemSetting;
import com.minha.erp.repository.SystemSettingRepository;
import com.minha.erp.service.AuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/settings")
@Tag(name = "Settings", description = "School settings configuration APIs")
public class SettingsController {

    private final SystemSettingRepository systemSettingRepository;
    private final AuditService auditService;

    public SettingsController(SystemSettingRepository systemSettingRepository, AuditService auditService) {
        this.systemSettingRepository = systemSettingRepository;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "Get all system settings")
    public ResponseEntity<Map<String, String>> getSettings() {
        Map<String, String> settings = new HashMap<>();
        systemSettingRepository.findAll().forEach(s -> settings.put(s.getSettingKey(), s.getSettingValue()));

        // Default settings if empty
        if (settings.isEmpty()) {
            settings.put("schoolName", "Minha International School");
            settings.put("schoolAddress", "Indore, Madhya Pradesh, India");
            settings.put("schoolPhone", "+91 98765 00001");
            settings.put("schoolEmail", "info@minhaschool.edu");
            settings.put("currentTerm", "Term 1");
            settings.put("academicYear", "2026-2027");
        }

        return ResponseEntity.ok(settings);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update system settings (Admin only)")
    public ResponseEntity<Map<String, String>> updateSettings(@RequestBody Map<String, String> request, Authentication auth) {
        for (Map.Entry<String, String> entry : request.entrySet()) {
            SystemSetting setting = systemSettingRepository.findBySettingKey(entry.getKey())
                .orElse(new SystemSetting(entry.getKey(), entry.getValue()));
            setting.setSettingValue(entry.getValue());
            systemSettingRepository.save(setting);
        }

        auditService.log(auth.getName(), "SETTINGS_UPDATE", "Settings", null, "Updated school configurations", null);
        return getSettings();
    }
}
