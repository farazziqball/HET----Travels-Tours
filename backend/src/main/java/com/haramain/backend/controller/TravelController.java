package com.haramain.backend.controller;

import com.haramain.backend.model.Booking;
import com.haramain.backend.model.TravelPackage;
import com.haramain.backend.repository.BookingRepository;
import com.haramain.backend.repository.PackageRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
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