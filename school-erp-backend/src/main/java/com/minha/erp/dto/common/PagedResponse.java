package com.minha.erp.dto.common;

import java.util.List;

public record PagedResponse<T>(
    List<T> items,
    long total,
    int page,
    int pageSize
) {
    public static <T> PagedResponse<T> of(List<T> items, long total, int page, int pageSize) {
        return new PagedResponse<>(items, total, page, pageSize);
    }
}
