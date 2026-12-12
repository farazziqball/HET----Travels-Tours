package com.haramain.backend.model;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "packages")
public class TravelPackage {

    @Id
    private String id;

    private String category;
    private String title;

    @Column(columnDefinition = "TEXT")
    private String urduTitle;

    private String duration;
    private String distance;
    private String priceQuad;
    private String priceTriple;
    private String priceDouble;
    private boolean popular;

    // Seat limit system (replaces lastDate expiry)
    private Integer totalSeats;
    private Integer bookedSeats;

    // Comma-separated available departure dates for this package
    @Column(columnDefinition = "TEXT")
    private String availableDates;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> features;

    public TravelPackage() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getUrduTitle() { return urduTitle; }
    public void setUrduTitle(String urduTitle) { this.urduTitle = urduTitle; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getDistance() { return distance; }
    public void setDistance(String distance) { this.distance = distance; }

    public String getPriceQuad() { return priceQuad; }
    public void setPriceQuad(String priceQuad) { this.priceQuad = priceQuad; }

    public String getPriceTriple() { return priceTriple; }
    public void setPriceTriple(String priceTriple) { this.priceTriple = priceTriple; }

    public String getPriceDouble() { return priceDouble; }
    public void setPriceDouble(String priceDouble) { this.priceDouble = priceDouble; }

    public boolean isPopular() { return popular; }
    public void setPopular(boolean popular) { this.popular = popular; }

    public Integer getTotalSeats() { return totalSeats; }
    public void setTotalSeats(Integer totalSeats) { this.totalSeats = totalSeats; }

    public Integer getBookedSeats() { return bookedSeats; }
    public void setBookedSeats(Integer bookedSeats) { this.bookedSeats = bookedSeats; }

    public String getAvailableDates() { return availableDates; }
    public void setAvailableDates(String availableDates) { this.availableDates = availableDates; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public List<String> getFeatures() { return features; }
    public void setFeatures(List<String> features) { this.features = features; }
}