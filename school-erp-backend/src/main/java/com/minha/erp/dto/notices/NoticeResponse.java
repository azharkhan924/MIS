package com.minha.erp.dto.notices;

public record NoticeResponse(
    String id,
    String title,
    String body,
    String category,
    String postedOn,
    String audience
) {}
