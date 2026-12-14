package com.haramain.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.haramain.backend.model.HET_BookingDetailsManagement;
import com.haramain.backend.model.HET_PackageDetailManagement;
import com.haramain.backend.repository.HET_BookingDBRepository;
import com.haramain.backend.repository.HET_PackagesDBRepository;

@Service
public class HET_BookingHandling {

    private final HET_BookingDBRepository bookingRepository;
    private final HET_PackagesDBRepository packageRepository;
    private final HET_CustomerVoucherValidation validationService;

    public HET_BookingHandling(
            HET_BookingDBRepository bookingRepository,
            HET_PackagesDBRepository packageRepository,
            HET_CustomerVoucherValidation validationService) {
        this.bookingRepository = bookingRepository;
        this.packageRepository = packageRepository;
        this.validationService = validationService;
    }

    public List<HET_BookingDetailsManagement> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Optional<HET_BookingDetailsManagement> getBookingById(String bookingId) {
        return bookingRepository.findById(bookingId);
    }

    public HET_BookingDetailsManagement createBooking(HET_BookingDetailsManagement booking) {
        if (booking.getPackageTitle() == null || booking.getPackageTitle().trim().isEmpty()) {
            throw new IllegalArgumentException("Package selection is required.");
        }

        Optional<HET_PackageDetailManagement> matchedPkgOpt = findMatchingPackage(booking.getPackageId(), booking.getPackageTitle());
        if (matchedPkgOpt.isPresent()) {
            HET_PackageDetailManagement pkg = matchedPkgOpt.get();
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

    public Optional<HET_BookingDetailsManagement> updateStatus(String bookingId, String status) {
        return bookingRepository.findById(bookingId).map(booking -> {
            booking.setStatus(status);
            return bookingRepository.save(booking);
        });
    }

    public Optional<HET_BookingDetailsManagement> updateWorkflow(String bookingId, String workflowJson, String status, String voucherJson) {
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

    public Optional<HET_BookingDetailsManagement> updateVoucher(String bookingId, String voucherJson) {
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
        Optional<HET_BookingDetailsManagement> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isEmpty()) {
            return false;
        }

        HET_BookingDetailsManagement booking = bookingOpt.get();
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

    private Optional<HET_PackageDetailManagement> findMatchingPackage(String packageId, String packageTitle) {
        if (packageId != null && !packageId.isEmpty()) {
            Optional<HET_PackageDetailManagement> byId = packageRepository.findById(packageId);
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