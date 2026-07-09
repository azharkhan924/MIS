package com.minha.erp.dto.common;

public record AnalyticsResponse(
    long totalStudents,
    long totalTeachers,
    long totalClasses,
    long totalSections,
    long openComplaints,
    double totalFeesTarget,
    double totalFeesCollected
) {}
