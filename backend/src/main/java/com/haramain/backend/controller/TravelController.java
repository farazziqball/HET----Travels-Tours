package com.haramain.backend.controller;

import com.haramain.backend.model.Booking;
import com.haramain.backend.model.TravelPackage;
import com.haramain.backend.repository.PackageRepository;
import com.haramain.backend.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TravelController {

    private final PackageRepository packageRepository;
    private final BookingService bookingService;

    public TravelController(PackageRepository packageRepository, BookingService bookingService) {
        this.packageRepository = packageRepository;
        this.bookingService = bookingService;
    }

    private boolean isPackageSoldOut(TravelPackage pkg) {
        Integer totalSeats = pkg.getTotalSeats();
        if (totalSeats == null || totalSeats <= 0) return false;
        Integer bookedSeats = pkg.getBookedSeats();
        int booked = bookedSeats != null ? bookedSeats : 0;
        return booked >= totalSeats;
    }

    @GetMapping("/packages")
    public List<TravelPackage> getActivePackages() {
        return packageRepository.findAll().stream()
                .filter(pkg -> !isPackageSoldOut(pkg))
                .collect(Collectors.toList());
    }

    @GetMapping("/packages/all")
    public List<TravelPackage> getAllPackagesForAdmin() {
        return packageRepository.findAll();
    }

    @PostMapping("/packages")
    public TravelPackage createPackage(@RequestBody TravelPackage pkg) {
        if (pkg.getBookedSeats() == null) pkg.setBookedSeats(0);
        return packageRepository.save(pkg);
    }

    @DeleteMapping("/packages/{id}")
    public ResponseEntity<Void> deletePackage(@PathVariable String id) {
        if (!packageRepository.existsById(id)) return ResponseEntity.notFound().build();
        packageRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/bookings")
    public List<Booking> getAllBookings() {
        return bookingService.getAllBookings();
    }

    @GetMapping("/bookings/{bookingId}")
    public ResponseEntity<Booking> getBookingById(@PathVariable String bookingId) {
        return bookingService.getBookingById(bookingId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/bookings")
    public ResponseEntity<?> createBooking(@RequestBody Booking booking) {
        try {
            return ResponseEntity.ok(bookingService.createBooking(booking));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PatchMapping("/bookings/{bookingId}/status")
    public ResponseEntity<Booking> updateBookingStatus(
            @PathVariable String bookingId,
            @RequestBody Map<String, String> payload) {
        return bookingService.updateStatus(bookingId, payload.get("status"))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/bookings/{bookingId}/workflow")
    public ResponseEntity<?> updateBookingWorkflow(
            @PathVariable String bookingId,
            @RequestBody Map<String, String> payload) {
        try {
            return bookingService.updateWorkflow(
                            bookingId,
                            payload.get("workflowJson"),
                            payload.get("status"),
                            payload.get("voucherJson"))
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PutMapping("/bookings/{bookingId}/voucher")
    public ResponseEntity<?> updateVoucherDetails(
            @PathVariable String bookingId,
            @RequestBody Map<String, String> payload) {
        try {
            return bookingService.updateVoucher(bookingId, payload.get("voucherJson"))
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @DeleteMapping("/bookings/{bookingId}")
    public ResponseEntity<Void> deleteBooking(@PathVariable String bookingId) {
        return bookingService.deleteBooking(bookingId)
                ? ResponseEntity.ok().build()
                : ResponseEntity.notFound().build();
    }
}