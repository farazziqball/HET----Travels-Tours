package com.haramain.backend.repository;

import com.haramain.backend.model.HET_BookingDetailsManagement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HET_BookingDBRepository extends JpaRepository<HET_BookingDetailsManagement, String> {
}