package com.ams.controller;

import com.ams.model.Booking;
import com.ams.model.User;
import com.ams.service.BookingService;
import com.ams.util.JsonUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.BufferedReader;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/bookings/*")
public class BookingController extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private static final Logger logger = LoggerFactory.getLogger(BookingController.class);
    private BookingService bookingService;

    @Override
    public void init() throws ServletException {
        bookingService = new BookingService();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // Check authentication
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Authentication required");
            response.getWriter().write(JsonUtil.toJson(errorResponse));
            return;
        }

        User user = (User) session.getAttribute("user");
        handleGetUserBookings(request, response, user);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // Check authentication
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Authentication required");
            response.getWriter().write(JsonUtil.toJson(errorResponse));
            return;
        }

        User user = (User) session.getAttribute("user");
        handleCreateBooking(request, response, user);
    }

    private void handleCreateBooking(HttpServletRequest request, HttpServletResponse response, User user) 
            throws IOException {
        
        Map<String, Object> responseData = new HashMap<>();
        
        try {
            // Read JSON request body
            StringBuilder sb = new StringBuilder();
            BufferedReader reader = request.getReader();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            
            // Parse booking data
            Map<String, Object> bookingData = JsonUtil.fromJsonToObjectMap(sb.toString());
            
            int flightId = ((Double) bookingData.get("flightId")).intValue();
            int numPassengers = ((Double) bookingData.get("numPassengers")).intValue();
            String seatClass = (String) bookingData.getOrDefault("seatClass", "ECONOMY");

            Booking booking = bookingService.createBooking(user, flightId, numPassengers, seatClass);
            
            if (booking != null) {
                responseData.put("success", true);
                responseData.put("message", "Booking created successfully");
                responseData.put("booking", booking);
                response.setStatus(HttpServletResponse.SC_CREATED);
            } else {
                responseData.put("success", false);
                responseData.put("message", "Failed to create booking - flight may not be available");
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            }

        } catch (Exception e) {
            logger.error("Error creating booking", e);
            responseData.put("success", false);
            responseData.put("message", "Error creating booking");
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }

        response.getWriter().write(JsonUtil.toJson(responseData));
    }

    private void handleGetUserBookings(HttpServletRequest request, HttpServletResponse response, User user) 
            throws IOException {
        
        Map<String, Object> responseData = new HashMap<>();
        
        try {
            List<Booking> bookings = bookingService.getUserBookings(user.getUserId());
            
            responseData.put("success", true);
            responseData.put("bookings", bookings);
            responseData.put("count", bookings.size());
            
            response.setStatus(HttpServletResponse.SC_OK);

        } catch (Exception e) {
            logger.error("Error retrieving user bookings", e);
            responseData.put("success", false);
            responseData.put("message", "Error retrieving bookings");
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }

        response.getWriter().write(JsonUtil.toJson(responseData));
    }
}
