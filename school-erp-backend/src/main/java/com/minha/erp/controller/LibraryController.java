package com.minha.erp.controller;

import com.minha.erp.dto.library.BookRequest;
import com.minha.erp.dto.library.BookResponse;
import com.minha.erp.entity.Book;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.BookRepository;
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
@RequestMapping("/books")
@Tag(name = "Library", description = "Book inventory and catalog mapping APIs")
public class LibraryController {

    private final BookRepository bookRepository;
    private final AuditService auditService;

    public LibraryController(BookRepository bookRepository, AuditService auditService) {
        this.bookRepository = bookRepository;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List all books in the catalog")
    public ResponseEntity<List<BookResponse>> list() {
        List<BookResponse> list = bookRepository.findAllByOrderByTitleAsc().stream()
            .map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add a new book to the library (Admin only)")
    public ResponseEntity<BookResponse> create(@Valid @RequestBody BookRequest request, Authentication auth) {
        Book book = new Book(
            request.title(),
            request.author(),
            request.isbn(),
            request.status()
        );
        Book saved = bookRepository.save(book);
        auditService.log(auth.getName(), "BOOK_CREATE", "Book", saved.getId().toString(), saved.getTitle(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a book from the catalog (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        Book book = bookRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Book not found: " + id));
        bookRepository.delete(book);
        auditService.log(auth.getName(), "BOOK_DELETE", "Book", id.toString(), book.getTitle(), null);
        return ResponseEntity.noContent().build();
    }

    private BookResponse toResponse(Book book) {
        return new BookResponse(
            book.getId().toString(),
            book.getTitle(),
            book.getAuthor(),
            book.getIsbn(),
            book.getStatus()
        );
    }
}
