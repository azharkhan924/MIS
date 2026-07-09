package com.minha.erp.dto.complaints;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ComplaintRequest(
    @NotBlank(message = "Category is required") String category,
    @NotBlank(message = "Subject is required") @Size(max = 150) String subject,
    @NotBlank(message = "Description is required") @Size(max = 1000) String description
) {
}
