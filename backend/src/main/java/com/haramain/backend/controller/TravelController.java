package com.haramain.backend.controller;

import com.haramain.backend.model.Booking;
import com.haramain.backend.model.TravelPackage;
import com.haramain.backend.repository.BookingRepository;
import com.haramain.backend.repository.PackageRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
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

    private boolean isPackageSoldOut(TravelPackage pkg) {
        Integer totalSeats = pkg.getTotalSeats();
        if (totalSeats == null || totalSeats <= 0) {
            return false;
        }
        Integer bookedSeats = pkg.getBookedSeats();
        int booked = bookedSeats != null ? bookedSeats : 0;
        return booked >= totalSeats;
    }

    // Customer Display: Only packages with available seats
    @GetMapping("/packages")
    public List<TravelPackage> getActivePackages() {
        return packageRepository.findAll()
                .stream()
                .filter(pkg -> !isPackageSoldOut(pkg))
                .collect(Collectors.toList());
    }

    // Admin History & Management: All packages (active + sold-out/expired)
    @GetMapping("/packages/all")
    public List<TravelPackage> getAllPackagesForAdmin() {
        return packageRepository.findAll();
    }

    @PostMapping("/packages")
    public TravelPackage createPackage(@RequestBody TravelPackage pkg) {
        if (pkg.getBookedSeats() == null) {
            pkg.setBookedSeats(0);
        }
        return packageRepository.save(pkg);
    }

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

        Optional<TravelPackage> matchedPkgOpt = Optional.empty();
        if (booking.getPackageId() != null && !booking.getPackageId().isEmpty()) {
            matchedPkgOpt = packageRepository.findById(booking.getPackageId());
        }
        if (matchedPkgOpt.isEmpty()) {
            matchedPkgOpt = packageRepository.findAll().stream()
                    .filter(p -> p.getTitle() != null && p.getTitle().equalsIgnoreCase(booking.getPackageTitle().trim()))
                    .findFirst();
        }

        if (matchedPkgOpt.isPresent()) {
            TravelPackage pkg = matchedPkgOpt.get();
            Integer totalSeats = pkg.getTotalSeats();
            if (totalSeats != null && totalSeats > 0) {
                Integer bookedSeats = pkg.getBookedSeats();
                int currentBooked = bookedSeats != null ? bookedSeats : 0;
                int remaining = totalSeats - currentBooked;
                if (booking.getPassengers() > remaining) {
                    return ResponseEntity.badRequest().body("Not enough seats available in this package.");
                }
                pkg.setBookedSeats(currentBooked + booking.getPassengers());
                packageRepository.save(pkg);
            }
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
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isPresent()) {
            Booking booking = bookingOpt.get();
            Optional<TravelPackage> pkgOpt = (booking.getPackageId() != null && !booking.getPackageId().isEmpty())
                    ? packageRepository.findById(booking.getPackageId())
                    : packageRepository.findAll().stream()
                        .filter(p -> p.getTitle() != null && p.getTitle().equalsIgnoreCase(booking.getPackageTitle()))
                        .findFirst();

            if (pkgOpt.isPresent()) {
                TravelPackage pkg = pkgOpt.get();
                Integer bookedSeats = pkg.getBookedSeats();
                if (bookedSeats != null && bookedSeats > 0) {
                    pkg.setBookedSeats(Math.max(0, bookedSeats - booking.getPassengers()));
                    packageRepository.save(pkg);
                }
            }

            bookingRepository.deleteById(bookingId);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}