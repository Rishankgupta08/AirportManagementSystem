package com.ams.service;

import com.ams.dao.BookingDAO;
import com.ams.model.Booking;
import com.ams.model.Flight;
import com.ams.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;
import java.util.List;

public class BookingService {
    private static final Logger logger = LoggerFactory.getLogger(BookingService.class);
    private BookingDAO bookingDAO;
    private FlightService flightService;

    public BookingService() {
        this.bookingDAO = new BookingDAO();
        this.flightService = new FlightService();
    }

    public Booking createBooking(User user, int flightId, int numPassengers, String seatClass) {
        logger.info("Creating booking for user {} on flight {}", user.getUsername(), flightId);
        
        // Validate flight availability
        if (!flightService.isFlightAvailable(flightId, numPassengers)) {
            logger.warn("Flight {} not available for {} passengers", flightId, numPassengers);
            return null;
        }

        Flight flight = flightService.getFlightById(flightId);
        if (flight == null) {
            logger.error("Flight not found: {}", flightId);
            return null;
        }

        // Calculate total price
        BigDecimal unitPrice = "BUSINESS".equals(seatClass) ? 
                              flight.getBusinessPrice() : flight.getEconomyPrice();
        BigDecimal totalPrice = unitPrice.multiply(new BigDecimal(numPassengers));

        // Create booking
        Booking booking = new Booking();
        booking.setBookingReference(bookingDAO.generateBookingReference());
        booking.setUserId(user.getUserId());
        booking.setFlightId(flightId);
        booking.setNumPassengers(numPassengers);
        booking.setSeatClass(seatClass);
        booking.setTotalPrice(totalPrice);
        booking.setStatus("CONFIRMED");

        // Save booking and reserve seats (transaction would be ideal here)
        boolean bookingSaved = bookingDAO.save(booking);
        if (bookingSaved) {
            boolean seatsReserved = flightService.reserveSeats(flightId, numPassengers);
            if (seatsReserved) {
                logger.info("Booking created successfully: {}", booking.getBookingReference());
                return booking;
            } else {
                logger.error("Failed to reserve seats after booking creation - manual intervention required");
                // In production, we'd rollback the booking here
            }
        }

        logger.error("Failed to create booking for user {} on flight {}", user.getUsername(), flightId);
        return null;
    }

    public List<Booking> getUserBookings(int userId) {
        logger.info("Retrieving bookings for user ID: {}", userId);
        return bookingDAO.findByUserId(userId);
    }

    public Booking getBookingById(int bookingId) {
        logger.info("Retrieving booking by ID: {}", bookingId);
        return bookingDAO.findById(bookingId);
    }
}
