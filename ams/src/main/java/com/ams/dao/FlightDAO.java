package com.ams.dao;

import com.ams.model.Flight;
import com.ams.util.DatabaseUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class FlightDAO {
    private static final Logger logger = LoggerFactory.getLogger(FlightDAO.class);

    public List<Flight> searchFlights(String sourceCity, String destinationCity, String departureDate) {
        List<Flight> flights = new ArrayList<>();
        
        String sql = "SELECT f.*, " +
                    "al.airline_name, " +
                    "src.iata_code as source_code, src.city as source_city, " +
                    "dest.iata_code as dest_code, dest.city as dest_city " +
                    "FROM flights f " +
                    "INNER JOIN airlines al ON f.airline_id = al.airline_id " +
                    "INNER JOIN airports src ON f.source_airport_id = src.airport_id " +
                    "INNER JOIN airports dest ON f.destination_airport_id = dest.airport_id " +
                    "WHERE src.city LIKE ? AND dest.city LIKE ? " +
                    "AND DATE(f.departure_time) = ? " +
                    "AND f.status = 'SCHEDULED' AND f.available_seats > 0 " +
                    "ORDER BY f.departure_time";

        try (Connection conn = DatabaseUtil.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setString(1, "%" + sourceCity + "%");
            stmt.setString(2, "%" + destinationCity + "%");
            stmt.setString(3, departureDate);
            
            ResultSet rs = stmt.executeQuery();
            while (rs.next()) {
                flights.add(mapResultSetToFlight(rs));
            }
        } catch (SQLException e) {
            logger.error("Error searching flights", e);
        }
        return flights;
    }

    public Flight findById(int flightId) {
        String sql = "SELECT f.*, " +
                    "al.airline_name, " +
                    "src.iata_code as source_code, src.city as source_city, " +
                    "dest.iata_code as dest_code, dest.city as dest_city " +
                    "FROM flights f " +
                    "INNER JOIN airlines al ON f.airline_id = al.airline_id " +
                    "INNER JOIN airports src ON f.source_airport_id = src.airport_id " +
                    "INNER JOIN airports dest ON f.destination_airport_id = dest.airport_id " +
                    "WHERE f.flight_id = ?";

        try (Connection conn = DatabaseUtil.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, flightId);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                return mapResultSetToFlight(rs);
            }
        } catch (SQLException e) {
            logger.error("Error finding flight by ID: " + flightId, e);
        }
        return null;
    }

    public boolean updateAvailableSeats(int flightId, int newAvailableSeats) {
        String sql = "UPDATE flights SET available_seats = ? WHERE flight_id = ?";
        
        try (Connection conn = DatabaseUtil.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, newAvailableSeats);
            stmt.setInt(2, flightId);
            
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logger.error("Error updating available seats for flight: " + flightId, e);
        }
        return false;
    }

    public List<Flight> findAll() {
        List<Flight> flights = new ArrayList<>();
        String sql = "SELECT f.*, " +
                    "al.airline_name, " +
                    "src.iata_code as source_code, src.city as source_city, " +
                    "dest.iata_code as dest_code, dest.city as dest_city " +
                    "FROM flights f " +
                    "INNER JOIN airlines al ON f.airline_id = al.airline_id " +
                    "INNER JOIN airports src ON f.source_airport_id = src.airport_id " +
                    "INNER JOIN airports dest ON f.destination_airport_id = dest.airport_id " +
                    "ORDER BY f.departure_time";

        try (Connection conn = DatabaseUtil.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            ResultSet rs = stmt.executeQuery();
            while (rs.next()) {
                flights.add(mapResultSetToFlight(rs));
            }
        } catch (SQLException e) {
            logger.error("Error finding all flights", e);
        }
        return flights;
    }

    private Flight mapResultSetToFlight(ResultSet rs) throws SQLException {
        Flight flight = new Flight();
        flight.setFlightId(rs.getInt("flight_id"));
        flight.setFlightNumber(rs.getString("flight_number"));
        flight.setAirlineId(rs.getInt("airline_id"));
        flight.setAirlineName(rs.getString("airline_name"));
        flight.setSourceAirportId(rs.getInt("source_airport_id"));
        flight.setSourceAirportCode(rs.getString("source_code"));
        flight.setSourceCity(rs.getString("source_city"));
        flight.setDestinationAirportId(rs.getInt("destination_airport_id"));
        flight.setDestinationAirportCode(rs.getString("dest_code"));
        flight.setDestinationCity(rs.getString("dest_city"));
        flight.setDepartureTime(rs.getTimestamp("departure_time"));
        flight.setArrivalTime(rs.getTimestamp("arrival_time"));
        flight.setDurationMinutes(rs.getInt("duration_minutes"));
        flight.setTotalSeats(rs.getInt("total_seats"));
        flight.setAvailableSeats(rs.getInt("available_seats"));
        flight.setEconomyPrice(rs.getBigDecimal("economy_price"));
        flight.setBusinessPrice(rs.getBigDecimal("business_price"));
        flight.setStatus(rs.getString("status"));
        flight.setCreatedAt(rs.getTimestamp("created_at"));
        flight.setUpdatedAt(rs.getTimestamp("updated_at"));
        return flight;
    }
}
