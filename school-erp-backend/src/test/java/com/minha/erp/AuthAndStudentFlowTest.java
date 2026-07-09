package com.minha.erp;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.minha.erp.entity.*;
import com.minha.erp.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import org.springframework.jdbc.core.JdbcTemplate;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndStudentFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private SectionRepository sectionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private Section grade9B;

    @BeforeEach
    void setUp() {
        jdbcTemplate.execute("SET REFERENTIAL_INTEGRITY FALSE");
        jdbcTemplate.execute("TRUNCATE TABLE audit_logs");
        jdbcTemplate.execute("TRUNCATE TABLE refresh_tokens");
        jdbcTemplate.execute("TRUNCATE TABLE attendance_records");
        jdbcTemplate.execute("TRUNCATE TABLE complaints");
        jdbcTemplate.execute("TRUNCATE TABLE fee_invoices");
        jdbcTemplate.execute("TRUNCATE TABLE marks");
        jdbcTemplate.execute("TRUNCATE TABLE student_guardians");
        jdbcTemplate.execute("TRUNCATE TABLE students");
        jdbcTemplate.execute("TRUNCATE TABLE teachers");
        jdbcTemplate.execute("TRUNCATE TABLE parents");
        jdbcTemplate.execute("TRUNCATE TABLE sections");
        jdbcTemplate.execute("TRUNCATE TABLE school_classes");
        jdbcTemplate.execute("TRUNCATE TABLE users");
        jdbcTemplate.execute("TRUNCATE TABLE subjects");
        jdbcTemplate.execute("TRUNCATE TABLE exams");
        jdbcTemplate.execute("SET REFERENTIAL_INTEGRITY TRUE");

        User admin = new User("admin", "admin@test.com", passwordEncoder.encode("admin123"), "Test Admin", Role.ADMIN);
        userRepository.save(admin);

        SchoolClass grade9 = schoolClassRepository.save(new SchoolClass("9"));
        grade9B = sectionRepository.save(new Section("B", grade9));
    }

    @Test
    void loginWithValidCredentials_returnsAccessToken() throws Exception {
        String body = """
            {"username": "admin", "password": "admin123"}
            """;

        mockMvc.perform(post("/auth/login").contentType("application/json").content(body))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.accessToken").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("ADMIN"));
    }

    @Test
    void loginWithInvalidPassword_returns401() throws Exception {
        String body = """
            {"username": "admin", "password": "wrong-password"}
            """;

        mockMvc.perform(post("/auth/login").contentType("application/json").content(body))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void studentEndpoint_withoutToken_isRejected() throws Exception {
        mockMvc.perform(get("/students"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void createStudent_thenListIncludesIt() throws Exception {
        String loginBody = """
            {"username": "admin", "password": "admin123"}
            """;
        String loginResponse = mockMvc.perform(post("/auth/login").contentType("application/json").content(loginBody))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();

        String accessToken = objectMapper.readTree(loginResponse).get("accessToken").asText();

        String studentBody = """
            {
              "name": "Test Student",
              "admissionNo": "MIS-TEST-0001",
              "grade": "9",
              "section": "B",
              "gender": "Male",
              "dob": "2011-05-01",
              "guardianName": "Test Guardian",
              "guardianPhone": "+911234567890",
              "email": "test.student@minhaschool.edu",
              "address": "Test Address",
              "status": "ACTIVE"
            }
            """;

        mockMvc.perform(post("/students")
                .header("Authorization", "Bearer " + accessToken)
                .contentType("application/json")
                .content(studentBody))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.admissionNo").value("MIS-" + java.time.LocalDate.now().getYear() + "-0001"));

        mockMvc.perform(get("/students").header("Authorization", "Bearer " + accessToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.total").value(1));
    }
}
