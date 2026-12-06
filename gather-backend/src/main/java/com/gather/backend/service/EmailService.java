
package com.gather.backend.service;

import com.gather.backend.model.Event;
import com.gather.backend.model.Registration;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendRegistrationEmail(Registration registration) {
        sendTicketEmail(registration, false);
    }

    public void sendWaitlistPromotionEmail(Registration registration) {
        sendTicketEmail(registration, true);
    }

    private void sendTicketEmail(
            Registration registration,
            boolean promoted) {

        try {
            Event event = registration.getEvent();

            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper = new MimeMessageHelper(
                    message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(registration.getEmail());

            helper.setSubject(promoted
                    ? "Your GATHER Waitlist Promotion"
                    : "Your GATHER Event Registration");

            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMMM dd, yyyy 'at' hh:mm a");

            String statusMessage = "WAITLISTED".equals(registration.getStatus())
                    ? "You are currently on the waitlist. Your place is not yet confirmed."
                    : "Your registration is confirmed. We look forward to seeing you!";

            if (promoted) {
                statusMessage = "Good news! A slot has opened, and your registration is now confirmed.";
            }

            String html = """
                    <html>
                    <body style="font-family: Arial, sans-serif; color: #222;">
                        <h2>GATHER Event Update</h2>
                        <p>Hello %s,</p>
                        <p>%s</p>
                        <h3>Event Details</h3>
                        <p><strong>Event:</strong> %s</p>
                        <p><strong>Venue:</strong> %s</p>
                        <p><strong>Starts:</strong> %s</p>
                        <p><strong>Ends:</strong> %s</p>
                        <h3>Your Ticket</h3>
                        <p><strong>Ticket Code:</strong> %s</p>
                        <p><strong>Status:</strong> %s</p>
                        <p>Your QR code is attached to this email.</p>
                        <p>Thank you for using GATHER!</p>
                    </body>
                    </html>
                    """.formatted(
                    registration.getFullName(),
                    statusMessage,
                    event.getTitle(),
                    event.getVenue(),
                    event.getStartDateTime().format(formatter),
                    event.getEndDateTime().format(formatter),
                    registration.getTicketCode(),
                    registration.getStatus());

            helper.setText(html, true);

            byte[] qrCode = generateQrCode(registration.getTicketCode());

            helper.addAttachment(
                    "GATHER-Ticket-QR.png",
                    new ByteArrayResource(qrCode),
                    "image/png");

            mailSender.send(message);

        } catch (Exception e) {
            // Email failure must not prevent registration or promotion.
            System.err.println(
                    "Unable to send GATHER email: " + e.getMessage());
        }
    }

    private byte[] generateQrCode(String ticketCode) throws Exception {

        QRCodeWriter qrCodeWriter = new QRCodeWriter();

        Map<EncodeHintType, Object> hints = new HashMap<>();
        hints.put(EncodeHintType.MARGIN, 1);

        BitMatrix bitMatrix = qrCodeWriter.encode(
                ticketCode,
                BarcodeFormat.QR_CODE,
                300,
                300,
                hints);

        ByteArrayOutputStream output = new ByteArrayOutputStream();

        MatrixToImageWriter.writeToStream(
                bitMatrix,
                "PNG",
                output);

        return output.toByteArray();
    }
}
