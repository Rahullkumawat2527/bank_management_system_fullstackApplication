package com.bank.management.util;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class IdGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();

    /** Generates a random 10-digit account number, e.g. 4029183756 */
    public static String generateAccountNumber() {
        StringBuilder sb = new StringBuilder("40"); // bank prefix
        for (int i = 0; i < 8; i++) {
            sb.append(RANDOM.nextInt(10));
        }
        return sb.toString();
    }

    /** Generates a transaction reference, e.g. TXN-20260722-A1B2C3 */
    public static String generateTransactionReference() {
        String date = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String suffix = Long.toHexString(RANDOM.nextLong()).toUpperCase().substring(0, 6);
        return "TXN-" + date + "-" + suffix;
    }
}
