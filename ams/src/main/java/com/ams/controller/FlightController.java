package com.ams.controller;

import com.ams.model.Flight;
import com.ams.service.FlightService;
import com.ams.util.JsonUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/flights/*")
public class FlightController extends HttpServlet {
    private static final Logger logger = LoggerFactory.getLogger(FlightController.class);
    private FlightService flightService;

    @Override
    public void init() throws ServletException {
        flightService = new FlightService();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
    
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
    
        String pathInfo = request.getPathInfo();
    
        if (pathInfo == null || pathInfo.equals("/search")) {
            handleSearchFlights(request, response);
        } else if (pathInfo.equals("/all")) {
            handleGetAllFlights(request, response);
        } else if (pathInfo.startsWith("/")) {
            // Extract flight ID from path
            try {
                int flightId = Integer.parseInt(pathInfo.substring(1));
                handleGetFlight(request, response, flightId);
            } catch (NumberFormatException e) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Invalid flight ID");
                response.getWriter().write(JsonUtil.toJson(errorResponse));
            }
        } else {
            response.setStatus(HttpServletResponse.SC_NOT_FOUND);
        }
    }

    private void handleGetAllFlights(HttpServletRequest request, HttpServletResponse response) 
        throws IOException {
    try {
        List<Flight> flights = flightService.getAllFlights();
        
        Map<String, Object> jsonResponse = new HashMap<>();
        jsonResponse.put("success", true);
        jsonResponse.put("flights", flights);
        jsonResponse.put("count", flights.size());
        
        response.getWriter().write(JsonUtil.toJson(jsonResponse));
        logger.info("Retrieved all flights: {} results", flights.size());
        
    } catch (Exception e) {
        logger.error("Error retrieving all flights", e);
        response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("success", false);
        errorResponse.put("message", "Failed to retrieve flights");
        response.getWriter().write(JsonUtil.toJson(errorResponse));
    }
}


    private void handleSearchFlights(HttpServletRequest request, HttpServletResponse response) 
            throws IOException {
        
        Map<String, Object> responseData = new HashMap<>();
        
        String sourceCity = request.getParameter("source");
        String destinationCity = request.getParameter("destination");
        String departureDate = request.getParameter("departureDate");

        if (sourceCity == null || destinationCity == null || departureDate == null) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            responseData.put("success", false);
            responseData.put("message", "Source city, destination city, and departure date are required");
            response.getWriter().write(JsonUtil.toJson(responseData));
            return;
        }

        try {
            List<Flight> flights = flightService.searchFlights(sourceCity, destinationCity, departureDate);
            
            responseData.put("success", true);
            responseData.put("flights", flights);
            responseData.put("count", flights.size());
            
            response.setStatus(HttpServletResponse.SC_OK);

        } catch (Exception e) {
            logger.error("Error searching flights", e);
            responseData.put("success", false);
            responseData.put("message", "Error searching flights");
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }

        response.getWriter().write(JsonUtil.toJson(responseData));
    }

    private void handleGetFlight(HttpServletRequest request, HttpServletResponse response, int flightId) 
            throws IOException {
        
        Map<String, Object> responseData = new HashMap<>();
        
        try {
            Flight flight = flightService.getFlightById(flightId);
            
            if (flight != null) {
                responseData.put("success", true);
                responseData.put("flight", flight);
                response.setStatus(HttpServletResponse.SC_OK);
            } else {
                responseData.put("success", false);
                responseData.put("message", "Flight not found");
                response.setStatus(HttpServletResponse.SC_NOT_FOUND);
            }

        } catch (Exception e) {
            logger.error("Error retrieving flight", e);
            responseData.put("success", false);
            responseData.put("message", "Error retrieving flight details");
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }

        response.getWriter().write(JsonUtil.toJson(responseData));
    }
}
