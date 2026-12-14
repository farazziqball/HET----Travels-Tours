package com.haramain.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "bookings")
public class HET_BookingDetailsManagement {

    @Id
    private String bookingId;

    private String fullName;
    private String phone;
    private String cnic;
    private String packageId;
    private String packageTitle;
    private String roomType;
    private int passengers;
    private String travelMonth;
    private String status;
    private String createdAt;

    // Stores all pilgrims details + uploaded passport images
    @Column(columnDefinition = "TEXT")
    private String pilgrimsJson;

    // Stores mandatory agency services included in the package
    @Column(columnDefinition = "TEXT")
    private String serviceSelectionsJson;

    // Stores admin step-by-step progress & uploaded approved documents (Ticket, Hotel, Transport, Visa)
    @Column(columnDefinition = "TEXT")
    private String workflowJson;

    // Stores QR E-Voucher details (unlocked & generated when Visa document is uploaded)
    @Column(columnDefinition = "TEXT")
    private String voucherJson;

    public HET_BookingDetailsManagement() {}

    public String getBookingId() { return bookingId; }
    public void setBookingId(String bookingId) { this.bookingId = bookingId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getCnic() { return cnic; }
    public void setCnic(String cnic) { this.cnic = cnic; }

    public String getPackageId() { return packageId; }
    public void setPackageId(String packageId) { this.packageId = packageId; }

    public String getPackageTitle() { return packageTitle; }
    public void setPackageTitle(String packageTitle) { this.packageTitle = packageTitle; }

    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }

    public int getPassengers() { return passengers; }
    public void setPassengers(int passengers) { this.passengers = passengers; }

    public String getTravelMonth() { return travelMonth; }
    public void setTravelMonth(String travelMonth) { this.travelMonth = travelMonth; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getPilgrimsJson() { return pilgrimsJson; }
    public void setPilgrimsJson(String pilgrimsJson) { this.pilgrimsJson = pilgrimsJson; }

    public String getServiceSelectionsJson() { return serviceSelectionsJson; }
    public void setServiceSelectionsJson(String serviceSelectionsJson) { this.serviceSelectionsJson = serviceSelectionsJson; }

    public String getWorkflowJson() { return workflowJson; }
    public void setWorkflowJson(String workflowJson) { this.workflowJson = workflowJson; }

    public String getVoucherJson() { return voucherJson; }
    public void setVoucherJson(String voucherJson) { this.voucherJson = voucherJson; }
}