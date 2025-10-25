package com.ams.controller;

import com.ams.model.User;
import com.ams.service.AuthService;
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
import java.util.Map;

@WebServlet("/api/auth/*")
public class AuthController extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);
    private AuthService authService;

    @Override
    public void init() throws ServletException {
        authService = new AuthService();
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        String pathInfo = request.getPathInfo();
        
        if (pathInfo == null) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        switch (pathInfo) {
            case "/login":
                handleLogin(request, response);
                break;
            case "/register":
                handleRegister(request, response);
                break;
            case "/logout":
                handleLogout(request, response);
                break;
            default:
                response.setStatus(HttpServletResponse.SC_NOT_FOUND);
        }
    }

    private void handleLogin(HttpServletRequest request, HttpServletResponse response) 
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
            
            // Parse login data
            Map<String, String> loginData = JsonUtil.fromJsonToStringMap(sb.toString());
            String username = loginData.get("username");
            String password = loginData.get("password");

            if (username == null || password == null) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                responseData.put("success", false);
                responseData.put("message", "Username and password are required");
                response.getWriter().write(JsonUtil.toJson(responseData));
                return;
            }

            User user = authService.authenticate(username, password);
            
            if (user != null) {
                // Create session
                HttpSession session = request.getSession(true);
                session.setAttribute("user", user);
                session.setMaxInactiveInterval(30 * 60); // 30 minutes

                responseData.put("success", true);
                responseData.put("message", "Login successful");
                responseData.put("user", user);
                
                response.setStatus(HttpServletResponse.SC_OK);
            } else {
                responseData.put("success", false);
                responseData.put("message", "Invalid username or password");
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            }

        } catch (Exception e) {
            logger.error("Error during login", e);
            responseData.put("success", false);
            responseData.put("message", "Login failed");
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }

        response.getWriter().write(JsonUtil.toJson(responseData));
    }

    private void handleRegister(HttpServletRequest request, HttpServletResponse response) 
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
            
            // Parse registration data
            Map<String, String> registerData = JsonUtil.fromJsonToStringMap(sb.toString());
            
            User user = new User();
            user.setUsername(registerData.get("username"));
            user.setEmail(registerData.get("email"));
            user.setFirstName(registerData.get("firstName"));
            user.setLastName(registerData.get("lastName"));
            user.setPhone(registerData.get("phone"));
            user.setRole(registerData.getOrDefault("role", "PASSENGER"));

            String password = registerData.get("password");

            if (user.getUsername() == null || user.getEmail() == null || password == null) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                responseData.put("success", false);
                responseData.put("message", "Username, email, and password are required");
                response.getWriter().write(JsonUtil.toJson(responseData));
                return;
            }

            boolean success = authService.register(user, password);
            
            if (success) {
                responseData.put("success", true);
                responseData.put("message", "Registration successful");
                response.setStatus(HttpServletResponse.SC_CREATED);
            } else {
                responseData.put("success", false);
                responseData.put("message", "Registration failed - username may already exist");
                response.setStatus(HttpServletResponse.SC_CONFLICT);
            }

        } catch (Exception e) {
            logger.error("Error during registration", e);
            responseData.put("success", false);
            responseData.put("message", "Registration failed");
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }

        response.getWriter().write(JsonUtil.toJson(responseData));
    }

    private void handleLogout(HttpServletRequest request, HttpServletResponse response) 
            throws IOException {
        
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }

        Map<String, Object> responseData = new HashMap<>();
        responseData.put("success", true);
        responseData.put("message", "Logout successful");
        
        response.setStatus(HttpServletResponse.SC_OK);
        response.getWriter().write(JsonUtil.toJson(responseData));
    }
}
