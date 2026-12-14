package com.haramain.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.haramain.backend.model.Booking;
import com.haramain.backend.model.TravelPackage;
import com.haramain.backend.repository.BookingRepository;
import com.haramain.backend.repository.PackageRepository;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PackageRepository packageRepository;
    private final VoucherValidationService validationService;

    public BookingService(
            BookingRepository bookingRepository,
            PackageRepository packageRepository,
            VoucherValidationService validationService) {
        this.bookingRepository = bookingRepository;
        this.packageRepository = packageRepository;
        this.validationService = validationService;
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Optional<Booking> getBookingById(String bookingId) {
        return bookingRepository.findById(bookingId);
    }

    public Booking createBooking(Booking booking) {
        if (booking.getPackageTitle() == null || booking.getPackageTitle().trim().isEmpty()) {
            throw new IllegalArgumentException("Package selection is required.");
        }

        Optional<TravelPackage> matchedPkgOpt = findMatchingPackage(booking.getPackageId(), booking.getPackageTitle());
        if (matchedPkgOpt.isPresent()) {
            TravelPackage pkg = matchedPkgOpt.get();
            Integer totalSeats = pkg.getTotalSeats();
            if (totalSeats != null && totalSeats > 0) {
                Integer bookedSeats = pkg.getBookedSeats();
                int currentBooked = bookedSeats != null ? bookedSeats : 0;
                int remaining = totalSeats - currentBooked;
                if (booking.getPassengers() > remaining) {
                    throw new IllegalArgumentException("Not enough seats available in this package.");
                }
                pkg.setBookedSeats(currentBooked + booking.getPassengers());
                packageRepository.save(pkg);
            }
        }

        return bookingRepository.save(booking);
    }

    public Optional<Booking> updateStatus(String bookingId, String status) {
        return bookingRepository.findById(bookingId).map(booking -> {
            booking.setStatus(status);
            return bookingRepository.save(booking);
        });
    }

    public Optional<Booking> updateWorkflow(String bookingId, String workflowJson, String status, String voucherJson) {
        String validationError = validationService.validateWorkflowAndVoucher(workflowJson, voucherJson);
        if (validationError != null) {
            throw new IllegalArgumentException(validationError);
        }

        return bookingRepository.findById(bookingId).map(booking -> {
            if (workflowJson != null) booking.setWorkflowJson(workflowJson);
            if (status != null) booking.setStatus(status);
            if (voucherJson != null) booking.setVoucherJson(voucherJson);
            return bookingRepository.save(booking);
        });
    }

    public Optional<Booking> updateVoucher(String bookingId, String voucherJson) {
        return bookingRepository.findById(bookingId).map(booking -> {
            String validationError = validationService.validateWorkflowAndVoucher(booking.getWorkflowJson(), voucherJson);
            if (validationError != null) {
                throw new IllegalArgumentException(validationError);
            }
            booking.setVoucherJson(voucherJson);
            return bookingRepository.save(booking);
        });
    }

    public boolean deleteBooking(String bookingId) {
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isEmpty()) {
            return false;
        }

        Booking booking = bookingOpt.get();
        findMatchingPackage(booking.getPackageId(), booking.getPackageTitle()).ifPresent(pkg -> {
            Integer bookedSeats = pkg.getBookedSeats();
            if (bookedSeats != null && bookedSeats > 0) {
                int currentSeats = bookedSeats;
                pkg.setBookedSeats(Math.max(0, currentSeats - booking.getPassengers()));
                packageRepository.save(pkg);
            }
        });

        bookingRepository.deleteById(bookingId);
        return true;
    }

    private Optional<TravelPackage> findMatchingPackage(String packageId, String packageTitle) {
        if (packageId != null && !packageId.isEmpty()) {
            Optional<TravelPackage> byId = packageRepository.findById(packageId);
            if (byId.isPresent()) return byId;
        }
        if (packageTitle != null) {
            return packageRepository.findAll().stream()
                    .filter(p -> p.getTitle() != null && p.getTitle().equalsIgnoreCase(packageTitle.trim()))
                    .findFirst();
        }
        return Optional.empty();
    }
}