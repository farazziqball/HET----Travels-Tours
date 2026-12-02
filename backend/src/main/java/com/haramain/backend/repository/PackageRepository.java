package com.haramain.backend.repository;

import com.haramain.backend.model.TravelPackage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PackageRepository extends JpaRepository<TravelPackage, String> {
}