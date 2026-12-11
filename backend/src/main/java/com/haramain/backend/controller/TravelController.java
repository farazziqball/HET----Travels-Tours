package com.haramain.backend.controller;

import com.haramain.backend.model.Booking;
import com.haramain.backend.model.TravelPackage;
import com.haramain.backend.repository.BookingRepository;
import com.haramain.backend.repository.PackageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TravelController {

    @Autowired
    private PackageRepository packageRepo;

    @Autowired
    private BookingRepository bookingRepo;

    // --- PACKAGES ---

    @GetMapping("/packages")
    public List<TravelPackage> getAllPackages() {
        return packageRepo.findAll();
    }

    @PostMapping("/packages")
    public TravelPackage createPackage(@RequestBody TravelPackage pkg) {
        return packageRepo.save(pkg);
    }

    @PutMapping("/packages/{id}")
    public ResponseEntity<TravelPackage> updatePackage(@PathVariable String id, @RequestBody TravelPackage updated) {
        return packageRepo.findById(id).map(pkg -> {
            pkg.setTitle(updated.getTitle());
            pkg.setUrduTitle(updated.getUrduTitle());
            pkg.setCategory(updated.getCategory());
            pkg.setDuration(updated.getDuration());
            pkg.setDistance(updated.getDistance());
            pkg.setPriceQuad(updated.getPriceQuad());
            pkg.setPriceTriple(updated.getPriceTriple());
            pkg.setPriceDouble(updated.getPriceDouble());
            pkg.setLastDate(updated.getLastDate());
            if (updated.getImageUrl() != null) {
                pkg.setImageUrl(updated.getImageUrl());
            }
            return ResponseEntity.ok(packageRepo.save(pkg));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/packages/{id}")
    public ResponseEntity<Void> deletePackage(@PathVariable String id) {
        if (packageRepo.existsById(id)) {
            packageRepo.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    // --- BOOKINGS ---

    @GetMapping("/bookings")
    public List<Booking> getAllBookings() {
        return bookingRepo.findAll();
    }

    @GetMapping("/bookings/{id}")
    public ResponseEntity<Booking> getBookingById(@PathVariable String id) {
        return bookingRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/bookings")
    public Booking createBooking(@RequestBody Booking booking) {
        return bookingRepo.save(booking);
    }

    @PatchMapping("/bookings/{id}/status")
    public ResponseEntity<Booking> updateBookingStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {
        return bookingRepo.findById(id).map(booking -> {
            booking.setStatus(payload.get("status"));
            return ResponseEntity.ok(bookingRepo.save(booking));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/bookings/{id}/workflow")
    public ResponseEntity<Booking> updateBookingWorkflow(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {
        return bookingRepo.findById(id).map(booking -> {
            if (payload.containsKey("status")) {
                booking.setStatus(payload.get("status"));
            }
            if (payload.containsKey("workflowJson")) {
                booking.setWorkflowJson(payload.get("workflowJson"));
            }
            return ResponseEntity.ok(bookingRepo.save(booking));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/bookings/{id}/voucher")
    public ResponseEntity<Booking> updateBookingVoucher(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {
        return bookingRepo.findById(id).map(booking -> {
            booking.setVoucherJson(payload.get("voucherJson"));
            return ResponseEntity.ok(bookingRepo.save(booking));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/bookings/{id}")
    public ResponseEntity<Void> deleteBooking(@PathVariable String id) {
        if (bookingRepo.existsById(id)) {
            bookingRepo.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}