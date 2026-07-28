package com.bank.management.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    /**
     * Sent asynchronously so a slow SMTP server never delays the
     * deposit/withdrawal/transfer response back to the client.
     */
    @Async
    public void sendTransactionNotification(String toEmail, String fullName, String transactionType,
                                             BigDecimal amount, String accountNumber, BigDecimal newBalance) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Transaction Alert: " + transactionType);
            message.setText(String.format(
                    "Hello %s,%n%nA %s of $%s was processed on account %s.%nYour new balance is $%s.%n%n" +
                    "If you did not authorize this transaction, please contact us immediately.%n%nRegards,%nBank Management Team",
                    fullName, transactionType, amount, maskAccountNumber(accountNumber), newBalance
            ));
            mailSender.send(message);
        } catch (Exception e) {
            // Email failure should never roll back a successful, already-committed transaction
            log.error("Failed to send transaction email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Async
    public void sendWelcomeEmail(String toEmail, String fullName) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Welcome to Bank Management System");
            message.setText(String.format(
                    "Hello %s,%n%nYour account has been created successfully. You can now log in and start managing your finances.%n%nRegards,%nBank Management Team",
                    fullName
            ));
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send welcome email to {}: {}", toEmail, e.getMessage());
        }
    }

    private String maskAccountNumber(String accountNumber) {
        if (accountNumber == null || accountNumber.length() < 4) return accountNumber;
        return "****" + accountNumber.substring(accountNumber.length() - 4);
    }
}
