package com.haramain.backend.controller;

import com.haramain.backend.model.Booking;
import com.haramain.backend.model.TravelPackage;
import com.haramain.backend.repository.BookingRepository;
import com.haramain.backend.repository.PackageRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TravelController {

    private final PackageRepository packageRepository;
    private final BookingRepository bookingRepository;

    public TravelController(PackageRepository packageRepository, BookingRepository bookingRepository) {
        this.packageRepository = packageRepository;
        this.bookingRepository = bookingRepository;
    }

    private boolean isPackageExpired(TravelPackage pkg) {
        if (pkg.getLastDate() == null || pkg.getLastDate().trim().isEmpty()) {
            return false;
        }
        try {
            LocalDate expiry = LocalDate.parse(pkg.getLastDate().trim());
            LocalDate today = LocalDate.now(ZoneId.of("Asia/Karachi"));
            return today.isAfter(expiry);
        } catch (Exception e) {
            return false;
        }
    }

    // Customer Display: Only non-expired active packages
    @GetMapping("/packages")
    public List<TravelPackage> getActivePackages() {
        return packageRepository.findAll()
                .stream()
                .filter(pkg -> !isPackageExpired(pkg))
                .collect(Collectors.toList());
    }

    // Admin History & Management: All packages (active + expired)
    @GetMapping("/packages/all")
    public List<TravelPackage> getAllPackagesForAdmin() {
        return packageRepository.findAll();
    }

    @PostMapping("/packages")
    public TravelPackage createPackage(@RequestBody TravelPackage pkg) {
        return packageRepository.save(pkg);
    }

    // Delete from display without wiping booking history
    @DeleteMapping("/packages/{id}")
    public ResponseEntity<Void> deletePackage(@PathVariable String id) {
        if (packageRepository.existsById(id)) {
            packageRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/bookings")
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    @GetMapping("/bookings/{bookingId}")
    public ResponseEntity<Booking> getBookingById(@PathVariable String bookingId) {
        return bookingRepository.findById(bookingId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/bookings")
    public ResponseEntity<?> createBooking(@RequestBody Booking booking) {
        if (booking.getPackageTitle() == null || booking.getPackageTitle().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Package selection is required.");
        }
        return ResponseEntity.ok(bookingRepository.save(booking));
    }

    @PatchMapping("/bookings/{bookingId}/status")
    public ResponseEntity<Booking> updateBookingStatus(
            @PathVariable String bookingId,
            @RequestBody Map<String, String> payload) {
        return bookingRepository.findById(bookingId)
                .map(booking -> {
                    booking.setStatus(payload.get("status"));
                    return ResponseEntity.ok(bookingRepository.save(booking));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/bookings/{bookingId}/workflow")
    public ResponseEntity<Booking> updateBookingWorkflow(
            @PathVariable String bookingId,
            @RequestBody Map<String, String> payload) {
        return bookingRepository.findById(bookingId)
                .map(booking -> {
                    if (payload.containsKey("workflowJson")) {
                        booking.setWorkflowJson(payload.get("workflowJson"));
                    }
                    if (payload.containsKey("status")) {
                        booking.setStatus(payload.get("status"));
                    }
                    if (payload.containsKey("voucherJson")) {
                        booking.setVoucherJson(payload.get("voucherJson"));
                    }
                    return ResponseEntity.ok(bookingRepository.save(booking));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/bookings/{bookingId}/voucher")
    public ResponseEntity<Booking> updateVoucherDetails(
            @PathVariable String bookingId,
            @RequestBody Map<String, String> payload) {
        return bookingRepository.findById(bookingId)
                .map(booking -> {
                    booking.setVoucherJson(payload.get("voucherJson"));
                    return ResponseEntity.ok(bookingRepository.save(booking));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/bookings/{bookingId}")
    public ResponseEntity<Void> deleteBooking(@PathVariable String bookingId) {
        if (bookingRepository.existsById(bookingId)) {
            bookingRepository.deleteById(bookingId);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}