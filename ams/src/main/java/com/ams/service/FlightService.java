package com.ams.service;

import com.ams.dao.FlightDAO;
import com.ams.model.Flight;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

public class FlightService {
    private static final Logger logger = LoggerFactory.getLogger(FlightService.class);
    private FlightDAO flightDAO;

    public FlightService() {
        this.flightDAO = new FlightDAO();
    }

    public List<Flight> searchFlights(String sourceCity, String destinationCity, String departureDate) {
        logger.info("Searching flights from {} to {} on {}", sourceCity, destinationCity, departureDate);
        
        if (sourceCity == null || destinationCity == null || departureDate == null) {
            logger.warn("Invalid search parameters provided");
            return null;
        }

        List<Flight> flights = flightDAO.searchFlights(sourceCity, destinationCity, departureDate);
        logger.info("Found {} flights matching search criteria", flights.size());
        
        return flights;
    }

    public Flight getFlightById(int flightId) {
        logger.info("Retrieving flight details for ID: {}", flightId);
        return flightDAO.findById(flightId);
    }

    public List<Flight> getAllFlights() {
        logger.info("Retrieving all flights");
        return flightDAO.findAll();
    }

    public boolean isFlightAvailable(int flightId, int requestedSeats) {
        Flight flight = flightDAO.findById(flightId);
        if (flight == null) {
            logger.warn("Flight not found: {}", flightId);
            return false;
        }

        boolean available = flight.getAvailableSeats() >= requestedSeats;
        logger.info("Flight {} availability check: {} seats requested, {} available, result: {}", 
                   flightId, requestedSeats, flight.getAvailableSeats(), available);
        
        return available;
    }

    public boolean reserveSeats(int flightId, int numSeats) {
        Flight flight = flightDAO.findById(flightId);
        if (flight == null) {
            logger.error("Cannot reserve seats - flight not found: {}", flightId);
            return false;
        }

        if (flight.getAvailableSeats() < numSeats) {
            logger.warn("Cannot reserve {} seats - only {} available for flight {}", 
                       numSeats, flight.getAvailableSeats(), flightId);
            return false;
        }

        int newAvailableSeats = flight.getAvailableSeats() - numSeats;
        boolean success = flightDAO.updateAvailableSeats(flightId, newAvailableSeats);
        
        if (success) {
            logger.info("Successfully reserved {} seats for flight {}", numSeats, flightId);
        } else {
            logger.error("Failed to reserve seats for flight {}", flightId);
        }
        
        return success;
    }
}
