package com.minha.erp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

/**
 * Fires the WhatsApp/email alerts described in the original spec: absent-student notice,
 * low-attendance warning, and result-published notice. Both channels are OFF by default
 * (app.notifications.*.enabled=false) and every send falls back to a console log line
 * instead of throwing — a notification failure should never break attendance marking or
 * exam publishing.
 *
 * WhatsApp uses Meta's Cloud API (Graph API). To go live: create a Meta developer app,
 * add the WhatsApp product, grab a temporary or permanent access token + phone number id,
 * and set WHATSAPP_ENABLED=true / WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID. I could
 * not verify this against Meta's live API from this environment — check their current docs
 * (developers.facebook.com/docs/whatsapp/cloud-api) if the request shape has since changed.
 *
 * Email uses plain SMTP via spring-boot-starter-mail — works with any provider (Gmail app
 * password, SendGrid SMTP, etc.) once EMAIL_ENABLED=true and SMTP_* are set.
 */
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final RestTemplate restTemplate;
    private final JavaMailSender mailSender;

    @Value("${app.notifications.whatsapp.enabled}")
    private boolean whatsappEnabled;

    @Value("${app.notifications.whatsapp.access-token}")
    private String whatsappAccessToken;

    @Value("${app.notifications.whatsapp.phone-number-id}")
    private String whatsappPhoneNumberId;

    @Value("${app.notifications.whatsapp.api-version}")
    private String whatsappApiVersion;

    @Value("${app.notifications.email.enabled}")
    private boolean emailEnabled;

    @Value("${app.notifications.email.from-address}")
    private String emailFromAddress;

    @Value("${app.notifications.low-attendance-threshold}")
    private double lowAttendanceThreshold;

    public NotificationService(RestTemplate restTemplate, JavaMailSender mailSender) {
        this.restTemplate = restTemplate;
        this.mailSender = mailSender;
    }

    public double getLowAttendanceThreshold() {
        return lowAttendanceThreshold;
    }

    // ---------- Spec-defined trigger points ----------

    public void notifyAbsent(String guardianName, String guardianPhone, String guardianEmail, String studentName, String date, String grade, String section) {
        String message = String.format(
            "Dear %s,%n%nYour child %s was absent today (%s), Grade %s - %s.%nPlease contact the school if this absence was unexpected.%n%n— Minha International School",
            guardianName, studentName, date, grade, section
        );
        sendWhatsApp(guardianPhone, message);
        if (guardianEmail != null) sendEmail(guardianEmail, "Attendance Alert: " + studentName + " was absent today", message);
    }

    public void notifyLowAttendance(String guardianName, String guardianPhone, String guardianEmail, String studentName, double attendancePct) {
        String message = String.format(
            "Dear %s,%n%n%s's attendance has fallen to %.1f%%, below the school's %.0f%% minimum.%nPlease ensure regular attendance going forward.%n%n— Minha International School",
            guardianName, studentName, attendancePct, lowAttendanceThreshold
        );
        sendWhatsApp(guardianPhone, message);
        if (guardianEmail != null) sendEmail(guardianEmail, "Low Attendance Warning: " + studentName, message);
    }

    public void notifyResultPublished(String guardianName, String guardianPhone, String guardianEmail, String studentName, String examName, double percentage, String grade) {
        String message = String.format(
            "Dear %s,%n%nYour child's %s result has been published.%nPercentage: %.1f%%%nGrade: %s%nLog in to the parent portal to view the full report card.%n%n— Minha International School",
            guardianName, examName, percentage, grade
        );
        sendWhatsApp(guardianPhone, message);
        if (guardianEmail != null) sendEmail(guardianEmail, examName + " Result Published: " + studentName, message);
    }

    public void notifyPaymentConfirmation(String guardianName, String guardianPhone, String guardianEmail, String studentName, String feeType, double amount) {
        String message = String.format(
            "Dear %s,%n%nWe've received payment of ₹%.2f for %s's %s fee.%nThank you.%n%n— Minha International School",
            guardianName, amount, studentName, feeType
        );
        sendWhatsApp(guardianPhone, message);
        if (guardianEmail != null) sendEmail(guardianEmail, "Payment Confirmation: " + studentName, message);
    }

    public void notifyComplaintStatusChanged(String recipientName, String recipientEmail, String subject, String newStatus) {
        String message = String.format(
            "Dear %s,%n%nYour complaint \"%s\" has been updated to: %s.%nLog in to the portal for details.%n%n— Minha International School",
            recipientName, subject, newStatus
        );
        if (recipientEmail != null) sendEmail(recipientEmail, "Complaint Update: " + subject, message);
    }

    // ---------- Channel implementations ----------

    private void sendWhatsApp(String toPhone, String message) {
        if (!whatsappEnabled) {
            log.info("[whatsapp:mock] to={} message={}", toPhone, message.replace("\n", " "));
            return;
        }
        try {
            String url = String.format("https://graph.facebook.com/%s/%s/messages", whatsappApiVersion, whatsappPhoneNumberId);
            Map<String, Object> body = Map.of(
                "messaging_product", "whatsapp",
                "to", toPhone,
                "type", "text",
                "text", Map.of("body", message)
            );
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setBearerAuth(whatsappAccessToken);
            headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
            restTemplate.postForEntity(url, new org.springframework.http.HttpEntity<>(body, headers), String.class);
        } catch (Exception e) {
            log.warn("WhatsApp send failed for {}: {}", toPhone, e.getMessage());
        }
    }

    private void sendEmail(String toEmail, String subject, String body) {
        if (!emailEnabled) {
            log.info("[email:mock] to={} subject=\"{}\"", toEmail, subject);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(emailFromAddress);
            message.setTo(toEmail);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            log.warn("Email send failed for {}: {}", toEmail, e.getMessage());
        }
    }
}
