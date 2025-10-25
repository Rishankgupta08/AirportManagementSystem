package com.ams.model;

import java.math.BigDecimal;
import java.sql.Timestamp;

public class Flight {
    private int flightId;
    private String flightNumber;
    private int airlineId;
    private String airlineName; // For joined queries
    private int sourceAirportId;
    private String sourceAirportCode;
    private String sourceCity;
    private int destinationAirportId;
    private String destinationAirportCode;
    private String destinationCity;
    private Timestamp departureTime;
    private Timestamp arrivalTime;
    private int durationMinutes;
    private int totalSeats;
    private int availableSeats;
    private BigDecimal economyPrice;
    private BigDecimal businessPrice;
    private String status; // SCHEDULED, DELAYED, CANCELLED, COMPLETED
    private Timestamp createdAt;
    private Timestamp updatedAt;

    public Flight() {}

    // Getters and Setters
    public int getFlightId() { return flightId; }
    public void setFlightId(int flightId) { this.flightId = flightId; }

    public String getFlightNumber() { return flightNumber; }
    public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }

    public int getAirlineId() { return airlineId; }
    public void setAirlineId(int airlineId) { this.airlineId = airlineId; }

    public String getAirlineName() { return airlineName; }
    public void setAirlineName(String airlineName) { this.airlineName = airlineName; }

    public int getSourceAirportId() { return sourceAirportId; }
    public void setSourceAirportId(int sourceAirportId) { this.sourceAirportId = sourceAirportId; }

    public String getSourceAirportCode() { return sourceAirportCode; }
    public void setSourceAirportCode(String sourceAirportCode) { this.sourceAirportCode = sourceAirportCode; }

    public String getSourceCity() { return sourceCity; }
    public void setSourceCity(String sourceCity) { this.sourceCity = sourceCity; }

    public int getDestinationAirportId() { return destinationAirportId; }
    public void setDestinationAirportId(int destinationAirportId) { this.destinationAirportId = destinationAirportId; }

    public String getDestinationAirportCode() { return destinationAirportCode; }
    public void setDestinationAirportCode(String destinationAirportCode) { this.destinationAirportCode = destinationAirportCode; }

    public String getDestinationCity() { return destinationCity; }
    public void setDestinationCity(String destinationCity) { this.destinationCity = destinationCity; }

    public Timestamp getDepartureTime() { return departureTime; }
    public void setDepartureTime(Timestamp departureTime) { this.departureTime = departureTime; }

    public Timestamp getArrivalTime() { return arrivalTime; }
    public void setArrivalTime(Timestamp arrivalTime) { this.arrivalTime = arrivalTime; }

    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }

    public int getTotalSeats() { return totalSeats; }
    public void setTotalSeats(int totalSeats) { this.totalSeats = totalSeats; }

    public int getAvailableSeats() { return availableSeats; }
    public void setAvailableSeats(int availableSeats) { this.availableSeats = availableSeats; }

    public BigDecimal getEconomyPrice() { return economyPrice; }
    public void setEconomyPrice(BigDecimal economyPrice) { this.economyPrice = economyPrice; }

    public BigDecimal getBusinessPrice() { return businessPrice; }
    public void setBusinessPrice(BigDecimal businessPrice) { this.businessPrice = businessPrice; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Timestamp getCreatedAt() { return createdAt; }
    public void setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; }

    public Timestamp getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Timestamp updatedAt) { this.updatedAt = updatedAt; }
}
