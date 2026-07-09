package com.minha.erp.controller;

import com.minha.erp.dto.marks.SubjectResponse;
import com.minha.erp.repository.SubjectRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/subjects")
@Tag(name = "Subjects", description = "Subject lookup, used by the marks entry module")
public class SubjectController {

    private final SubjectRepository subjectRepository;

    public SubjectController(SubjectRepository subjectRepository) {
        this.subjectRepository = subjectRepository;
    }

    @GetMapping
    @Operation(summary = "List all subjects")
    public List<SubjectResponse> list() {
        return subjectRepository.findAll().stream()
            .map(s -> new SubjectResponse(s.getId().toString(), s.getName(), s.getCode()))
            .toList();
    }
}
