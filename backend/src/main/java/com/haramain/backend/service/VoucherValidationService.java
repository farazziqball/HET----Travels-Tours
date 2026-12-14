package com.haramain.backend.service;

import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.HashSet;
import java.util.Set;

@Service
public class VoucherValidationService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Validates workflow JSON and voucher JSON before allowing QR E-Voucher generation.
     * Returns null if valid, or a clear English error message if invalid.
     */
    public String validateWorkflowAndVoucher(String workflowJson, String voucherJson) {
        if (workflowJson == null || workflowJson.isBlank()) {
            return "Workflow document details are missing.";
        }

        try {
            JsonNode wfNode = objectMapper.readTree(workflowJson);
            JsonNode docsNode = wfNode.path("uploadedDocuments");

            JsonNode ticketDoc = docsNode.path("ticketDoc");
            JsonNode hotelDoc = docsNode.path("hotelDoc");
            JsonNode transportDoc = docsNode.path("transportDoc");
            JsonNode visaDoc = docsNode.path("visaDoc");

            boolean allFourPresent = isDocPresent(ticketDoc)
                    && isDocPresent(hotelDoc)
                    && isDocPresent(transportDoc)
                    && isDocPresent(visaDoc);

            // If not all 4 documents are uploaded yet, QR voucher must remain locked/empty
            if (!allFourPresent) {
                if (voucherJson != null && !voucherJson.isBlank()) {
                    return "Cannot generate QR E-Voucher until all 4 documents (Flight Ticket, Hotel Voucher, Transport Voucher, and Saudi Visa) are uploaded.";
                }
                return null;
            }

            // Ensure the exact same dummy file was not uploaded across all 4 slots
            Set<String> uniqueFileContents = new HashSet<>();
            uniqueFileContents.add(readText(ticketDoc, "dataUrl"));
            uniqueFileContents.add(readText(hotelDoc, "dataUrl"));
            uniqueFileContents.add(readText(transportDoc, "dataUrl"));
            uniqueFileContents.add(readText(visaDoc, "dataUrl"));
            if (uniqueFileContents.size() < 4) {
                return "Duplicate file detected. Please upload 4 separate genuine documents (Ticket, Hotel, Transport, and Visa).";
            }

            // Validate extracted details
            JsonNode ext = wfNode.path("extractedDetails");
            String depFlight = readText(ext, "depFlight");
            String depSector = readText(ext, "depSector");
            String depDateStr = readText(ext, "depDate");
            String retDateStr = readText(ext, "retDate");
            String depPnr = readText(ext, "depPnr");
            String makkahHotel = readText(ext, "makkahHotel");
            String madinahHotel = readText(ext, "madinahHotel");
            String routePlan = readText(ext, "routePlan");
            String visaNumber = readText(ext, "visaNumber");

            if (isDummyOrInvalidText(depFlight, 4) || isDummyOrInvalidText(depSector, 5) || isDummyOrInvalidText(depPnr, 5)) {
                return "Valid Departure Flight, Sector (e.g. KHI - JED), and PNR are required.";
            }

            if (isDummyOrInvalidText(makkahHotel, 4) || isDummyOrInvalidText(madinahHotel, 4)) {
                return "Valid Makkah and Madinah hotel names are required (numeric codes or dummy placeholders are not allowed).";
            }

            if (isDummyOrInvalidText(routePlan, 6)) {
                return "Valid Transportation Route Plan is required.";
            }

            if (!visaNumber.isEmpty() && isDummyOrInvalidText(visaNumber, 6)) {
                return "Invalid Visa Number detected. Please enter the actual Saudi Visa / MOFA number.";
            }

            // Strict Future Date Validation
            LocalDate today = LocalDate.now();
            LocalDate depDate = parseIsoDate(depDateStr);
            if (depDate == null) {
                return "Departure Date must be in YYYY-MM-DD format (e.g. 2026-12-25).";
            }
            if (depDate.isBefore(today)) {
                return "Departure Date (" + depDateStr + ") cannot be in the past.";
            }

            if (!retDateStr.isEmpty()) {
                LocalDate retDate = parseIsoDate(retDateStr);
                if (retDate == null) {
                    return "Return Date must be in YYYY-MM-DD format.";
                }
                if (retDate.isBefore(today) || !retDate.isAfter(depDate)) {
                    return "Return Date (" + retDateStr + ") must be a future date after Departure Date (" + depDateStr + ").";
                }
            }

            if (voucherJson == null || voucherJson.isBlank()) {
                return "Voucher payload is empty despite all 4 documents being uploaded.";
            }

            return null;
        } catch (Exception e) {
            return "Invalid workflow or voucher data format: " + e.getMessage();
        }
    }

    private String readText(JsonNode parent, String fieldName) {
        if (parent == null || parent.isMissingNode() || parent.isNull()) {
            return "";
        }
        JsonNode field = parent.path(fieldName);
        if (field.isMissingNode() || field.isNull()) {
            return "";
        }
        return field.asText().trim();
    }

    private boolean isDocPresent(JsonNode docNode) {
        return docNode != null
                && !docNode.isNull()
                && !readText(docNode, "title").isEmpty()
                && !readText(docNode, "dataUrl").isEmpty();
    }

    private boolean isDummyOrInvalidText(String value, int minLength) {
        if (value == null || value.length() < minLength) {
            return true;
        }
        String upper = value.toUpperCase();
        if (upper.equals("INPUT") || upper.equals("PENDING") || upper.equals("TEST") || upper.equals("N/A") || upper.equals("NONE")) {
            return true;
        }
        long letterCount = upper.chars().filter(Character::isLetter).count();
        return letterCount < 2;
    }

    private LocalDate parseIsoDate(String dateStr) {
        try {
            return LocalDate.parse(dateStr);
        } catch (DateTimeParseException e) {
            return null;
        }
    }
}