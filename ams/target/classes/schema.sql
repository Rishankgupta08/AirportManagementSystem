-- Create Database
CREATE DATABASE IF NOT EXISTS airport_db;
USE airport_db;

-- Users Table
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(256) NOT NULL,
    salt VARCHAR(256) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role ENUM('ADMIN', 'STAFF', 'PASSENGER') NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Airports Table
CREATE TABLE airports (
    airport_id INT PRIMARY KEY AUTO_INCREMENT,
    iata_code CHAR(3) UNIQUE NOT NULL,
    icao_code CHAR(4) UNIQUE,
    airport_name VARCHAR(100) NOT NULL,
    city VARCHAR(50) NOT NULL,
    country VARCHAR(50) NOT NULL,
    timezone VARCHAR(50),
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_iata (iata_code),
    INDEX idx_city (city),
    INDEX idx_country (country)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Airlines Table
CREATE TABLE airlines (
    airline_id INT PRIMARY KEY AUTO_INCREMENT,
    airline_code VARCHAR(10) UNIQUE NOT NULL,
    airline_name VARCHAR(100) NOT NULL,
    country VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_code (airline_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Flights Table
CREATE TABLE flights (
    flight_id INT PRIMARY KEY AUTO_INCREMENT,
    flight_number VARCHAR(10) NOT NULL,
    airline_id INT NOT NULL,
    source_airport_id INT NOT NULL,
    destination_airport_id INT NOT NULL,
    departure_time DATETIME NOT NULL,
    arrival_time DATETIME NOT NULL,
    duration_minutes INT,
    total_seats INT NOT NULL DEFAULT 180,
    available_seats INT NOT NULL DEFAULT 180,
    economy_price DECIMAL(10, 2) NOT NULL,
    business_price DECIMAL(10, 2),
    status ENUM('SCHEDULED', 'DELAYED', 'CANCELLED', 'COMPLETED') DEFAULT 'SCHEDULED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (airline_id) REFERENCES airlines(airline_id) ON DELETE CASCADE,
    FOREIGN KEY (source_airport_id) REFERENCES airports(airport_id) ON DELETE CASCADE,
    FOREIGN KEY (destination_airport_id) REFERENCES airports(airport_id) ON DELETE CASCADE,
    INDEX idx_flight_number (flight_number),
    INDEX idx_departure (departure_time),
    INDEX idx_source (source_airport_id),
    INDEX idx_destination (destination_airport_id),
    INDEX idx_status (status),
    CONSTRAINT chk_seats CHECK (available_seats >= 0 AND available_seats <= total_seats),
    CONSTRAINT chk_airports CHECK (source_airport_id != destination_airport_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bookings Table
CREATE TABLE bookings (
    booking_id INT PRIMARY KEY AUTO_INCREMENT,
    booking_reference VARCHAR(10) UNIQUE NOT NULL,
    user_id INT NOT NULL,
    flight_id INT NOT NULL,
    num_passengers INT NOT NULL DEFAULT 1,
    seat_class ENUM('ECONOMY', 'BUSINESS') DEFAULT 'ECONOMY',
    total_price DECIMAL(10, 2) NOT NULL,
    status ENUM('CONFIRMED', 'CANCELLED', 'PENDING') DEFAULT 'CONFIRMED',
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id) ON DELETE CASCADE,
    INDEX idx_booking_ref (booking_reference),
    INDEX idx_user (user_id),
    INDEX idx_flight (flight_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert Sample Admin User (password: admin123)
INSERT INTO users (username, password_hash, salt, email, role, first_name, last_name)
VALUES ('admin', 
        '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 
        'salt123', 
        'admin@airport.com', 
        'ADMIN', 
        'System', 
        'Administrator');

-- Insert Sample Airports
INSERT INTO airports (iata_code, icao_code, airport_name, city, country, timezone) VALUES
('DEL', 'VIDP', 'Indira Gandhi International Airport', 'New Delhi', 'India', 'Asia/Kolkata'),
('BOM', 'VABB', 'Chhatrapati Shivaji Maharaj International Airport', 'Mumbai', 'India', 'Asia/Kolkata'),
('BLR', 'VOBL', 'Kempegowda International Airport', 'Bangalore', 'India', 'Asia/Kolkata'),
('JFK', 'KJFK', 'John F. Kennedy International Airport', 'New York', 'USA', 'America/New_York'),
('LHR', 'EGLL', 'London Heathrow Airport', 'London', 'UK', 'Europe/London'),
('DXB', 'OMDB', 'Dubai International Airport', 'Dubai', 'UAE', 'Asia/Dubai');

-- Insert Sample Airlines
INSERT INTO airlines (airline_code, airline_name, country) VALUES
('AI', 'Air India', 'India'),
('6E', 'IndiGo', 'India'),
('BA', 'British Airways', 'UK'),
('EK', 'Emirates', 'UAE'),
('AA', 'American Airlines', 'USA');

-- Insert Sample Flights
INSERT INTO flights (flight_number, airline_id, source_airport_id, destination_airport_id, 
                     departure_time, arrival_time, duration_minutes, total_seats, 
                     available_seats, economy_price, business_price, status) VALUES
('AI101', 1, 1, 2, '2025-10-26 06:00:00', '2025-10-26 08:30:00', 150, 180, 180, 5500.00, 15000.00, 'SCHEDULED'),
('6E202', 2, 2, 3, '2025-10-26 09:00:00', '2025-10-26 11:00:00', 120, 186, 186, 4500.00, 12000.00, 'SCHEDULED'),
('BA303', 3, 1, 5, '2025-10-27 22:00:00', '2025-10-28 05:30:00', 570, 250, 250, 45000.00, 120000.00, 'SCHEDULED'),
('EK404', 4, 6, 1, '2025-10-26 03:00:00', '2025-10-26 07:30:00', 210, 300, 300, 25000.00, 75000.00, 'SCHEDULED');
