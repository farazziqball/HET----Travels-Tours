package com.haramain.backend.repository;

import com.haramain.backend.model.HET_PackageDetailManagement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HET_PackagesDBRepository extends JpaRepository<HET_PackageDetailManagement, String> {
}