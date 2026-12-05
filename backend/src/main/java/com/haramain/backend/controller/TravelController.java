package com.haramain.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.haramain.backend.model.Booking;
import com.haramain.backend.model.TravelPackage;
import com.haramain.backend.repository.BookingRepository;
import com.haramain.backend.repository.PackageRepository;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://haramain-e-tayyaba-frontend.up.railway.app"
})
public class TravelController {

    private final PackageRepository packageRepo;
    private final BookingRepository bookingRepo;

    public TravelController(PackageRepository packageRepo, BookingRepository bookingRepo) {
        this.packageRepo = packageRepo;
        this.bookingRepo = bookingRepo;
    }

    // --- PACKAGES APIs ---
    @GetMapping("/packages")
    public List<TravelPackage> getAllPackages() {
        return packageRepo.findAll();
    }

    @PostMapping("/packages")
    public TravelPackage createPackage(@RequestBody TravelPackage pkg) {
        return packageRepo.save(pkg);
    }

    @DeleteMapping("/packages/{id}")
    public void deletePackage(@PathVariable String id) {
        packageRepo.findById(id).ifPresent(pkg -> {
            String targetTitle = pkg.getTitle() != null ? pkg.getTitle().trim().toLowerCase() : "";
            List<Booking> related = bookingRepo.findAll().stream()
                .filter(b -> b.getPackageTitle() != null && b.getPackageTitle().trim().toLowerCase().equals(targetTitle))
                .toList();
            bookingRepo.deleteAll(related);
        });
        packageRepo.deleteById(id);
    }

    // --- BOOKINGS APIs ---
    @GetMapping("/bookings")
    public List<Booking> getAllBookings() {
        return bookingRepo.findAll();
    }

    @PostMapping("/bookings")
    public Booking createBooking(@RequestBody Booking booking) {
        return bookingRepo.save(booking);
    }

    @DeleteMapping("/bookings/{bookingId}")
    public void deleteBooking(@PathVariable String bookingId) {
        if (bookingRepo.existsById(bookingId)) {
            bookingRepo.deleteById(bookingId);
        }
    }

    @PatchMapping("/bookings/{bookingId}/status")
    public Booking updateBookingStatus(@PathVariable String bookingId, @RequestBody Map<String, String> body) {
        Booking b = bookingRepo.findById(bookingId).orElseThrow();
        b.setStatus(body.get("status"));
        return bookingRepo.save(b);
    }

    @GetMapping("/bookings/{bookingId}")
    public Booking getBookingById(@PathVariable String bookingId) {
        return bookingRepo.findById(bookingId).orElseThrow();
    }

    @PutMapping("/bookings/{bookingId}/voucher")
    public Booking saveVoucher(@PathVariable String bookingId, @RequestBody Map<String, String> body) {
        Booking b = bookingRepo.findById(bookingId).orElseThrow();
        b.setVoucherJson(body.get("voucherJson"));
        return bookingRepo.save(b);
    }
}