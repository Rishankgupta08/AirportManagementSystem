package com.ams.service;

import com.ams.dao.UserDAO;
import com.ams.model.User;
import com.ams.util.PasswordUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class AuthService {
    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);
    private UserDAO userDAO;

    public AuthService() {
        this.userDAO = new UserDAO();
    }

    public User authenticate(String username, String password) {
        logger.info("Authentication attempt for user: {}", username);
        
        User user = userDAO.findByUsername(username);
        if (user != null) {
            boolean isValid = PasswordUtil.verifyPassword(password, user.getSalt(), user.getPasswordHash());
            if (isValid) {
                logger.info("Authentication successful for user: {}", username);
                return user;
            }
        }
        
        logger.warn("Authentication failed for user: {}", username);
        return null;
    }

    public boolean register(User user, String password) {
        logger.info("Registration attempt for user: {}", user.getUsername());
        
        // Check if username already exists
        User existingUser = userDAO.findByUsername(user.getUsername());
        if (existingUser != null) {
            logger.warn("Registration failed - username already exists: {}", user.getUsername());
            return false;
        }

        // Hash password
        String salt = PasswordUtil.generateSalt();
        String hashedPassword = PasswordUtil.hashPassword(password, salt);
        
        user.setSalt(salt);
        user.setPasswordHash(hashedPassword);
        user.setActive(true);

        boolean success = userDAO.save(user);
        if (success) {
            logger.info("Registration successful for user: {}", user.getUsername());
        } else {
            logger.error("Registration failed for user: {}", user.getUsername());
        }
        
        return success;
    }

    public boolean isAuthorized(User user, String requiredRole) {
        if (user == null) return false;
        
        String userRole = user.getRole();
        
        // Admin can access everything
        if ("ADMIN".equals(userRole)) return true;
        
        // Staff can access staff-level features
        if ("STAFF".equals(userRole) && ("STAFF".equals(requiredRole) || "PASSENGER".equals(requiredRole))) {
            return true;
        }
        
        // Passenger can only access passenger features
        return "PASSENGER".equals(userRole) && "PASSENGER".equals(requiredRole);
    }
}
