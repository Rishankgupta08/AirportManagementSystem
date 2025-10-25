package com.ams.dao;

import com.ams.model.Booking;
import com.ams.util.DatabaseUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class BookingDAO {
    private static final Logger logger = LoggerFactory.getLogger(BookingDAO.class);

    public boolean save(Booking booking) {
        String sql = "INSERT INTO bookings (booking_reference, user_id, flight_id, num_passengers, seat_class, total_price, status) VALUES (?, ?, ?, ?, ?, ?, ?)";
        
        try (Connection conn = DatabaseUtil.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            stmt.setString(1, booking.getBookingReference());
            stmt.setInt(2, booking.getUserId());
            stmt.setInt(3, booking.getFlightId());
            stmt.setInt(4, booking.getNumPassengers());
            stmt.setString(5, booking.getSeatClass());
            stmt.setBigDecimal(6, booking.getTotalPrice());
            stmt.setString(7, booking.getStatus());
            
            int affectedRows = stmt.executeUpdate();
            
            if (affectedRows > 0) {
                ResultSet rs = stmt.getGeneratedKeys();
                if (rs.next()) {
                    booking.setBookingId(rs.getInt(1));
                }
                return true;
            }
        } catch (SQLException e) {
            logger.error("Error saving booking", e);
        }
        return false;
    }

    public List<Booking> findByUserId(int userId) {
        List<Booking> bookings = new ArrayList<>();
        
        String sql = "SELECT b.*, f.flight_number, " +
                    "src.city as source_city, dest.city as dest_city, " +
                    "f.departure_time " +
                    "FROM bookings b " +
                    "INNER JOIN flights f ON b.flight_id = f.flight_id " +
                    "INNER JOIN airports src ON f.source_airport_id = src.airport_id " +
                    "INNER JOIN airports dest ON f.destination_airport_id = dest.airport_id " +
                    "WHERE b.user_id = ? " +
                    "ORDER BY b.booking_date DESC";

        try (Connection conn = DatabaseUtil.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, userId);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                bookings.add(mapResultSetToBooking(rs));
            }
        } catch (SQLException e) {
            logger.error("Error finding bookings for user: " + userId, e);
        }
        return bookings;
    }

    public Booking findById(int bookingId) {
        String sql = "SELECT b.*, f.flight_number, " +
                    "src.city as source_city, dest.city as dest_city, " +
                    "f.departure_time " +
                    "FROM bookings b " +
                    "INNER JOIN flights f ON b.flight_id = f.flight_id " +
                    "INNER JOIN airports src ON f.source_airport_id = src.airport_id " +
                    "INNER JOIN airports dest ON f.destination_airport_id = dest.airport_id " +
                    "WHERE b.booking_id = ?";

        try (Connection conn = DatabaseUtil.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, bookingId);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                return mapResultSetToBooking(rs);
            }
        } catch (SQLException e) {
            logger.error("Error finding booking by ID: " + bookingId, e);
        }
        return null;
    }

    public String generateBookingReference() {
        return "BK" + System.currentTimeMillis() % 1000000;
    }

    private Booking mapResultSetToBooking(ResultSet rs) throws SQLException {
        Booking booking = new Booking();
        booking.setBookingId(rs.getInt("booking_id"));
        booking.setBookingReference(rs.getString("booking_reference"));
        booking.setUserId(rs.getInt("user_id"));
        booking.setFlightId(rs.getInt("flight_id"));
        booking.setNumPassengers(rs.getInt("num_passengers"));
        booking.setSeatClass(rs.getString("seat_class"));
        booking.setTotalPrice(rs.getBigDecimal("total_price"));
        booking.setStatus(rs.getString("status"));
        booking.setBookingDate(rs.getTimestamp("booking_date"));
        booking.setUpdatedAt(rs.getTimestamp("updated_at"));
        
        // Additional fields from joins
        booking.setFlightNumber(rs.getString("flight_number"));
        booking.setSourceCity(rs.getString("source_city"));
        booking.setDestinationCity(rs.getString("dest_city"));
        booking.setDepartureTime(rs.getTimestamp("departure_time"));
        
        return booking;
    }
}
