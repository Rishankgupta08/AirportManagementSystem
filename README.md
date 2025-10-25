# ✈️ Airport Management System

A full-stack web application for searching flights, booking tickets, and managing airport customers. This project is built with Java (Servlets), MySQL, Maven, and a modern HTML/CSS/JS frontend. It features authentication, modal-based login/register, a dynamic profile avatar, and robust booking logic.

---

## 🚀 Features

- 🔍 Flight search by source/destination city and date
- 🔑 User authentication: login, register (modal popups)
- 🎫 Book a seat (economy/business) on available flights
- 👤 View your bookings with price and status
- 🧭 Dynamic navigation bar with profile avatar showing user initial
- 📱 Responsive design

---

## 🛠️ Tech Stack

- Java Servlets + Tomcat
- MySQL database
- Maven (build tool)
- HTML5 & CSS3 (custom, responsive)
- Vanilla JavaScript (no front-end frameworks)
- Modal-based authentication (no page reload for login/register)
- Git for version control

---

## 📂 Folder Structure

    D:/AMS/
    ├── .git/
    ├── .vscode/
    ├── README.md
    └── ams/
    |   ├── .github/
    |   ├── logs/
    |    │   └── airport-management.log
    |   ├── pom.xml
    |   ├── src/
    |   │   ├── main/
    │   │   ├── java/
    │   │   │   └── com/
    │   │   │       └── ams/
    │   │   │           ├── controller/
    │   │   │           │   ├── AuthController.java
    │   │   │           │   ├── BookingController.java
    │   │   │           │   └── FlightController.java
    │   │   │           ├── dao/
    │   │   │           │   ├── BookingDAO.java
    │   │   │           │   ├── FlightDAO.java
    │   │   │           │   └── UserDAO.java
    │   │   │           ├── Main.java
    │   │   │           ├── model/
    │   │   │           │   ├── Airport.java
    │   │   │           │   ├── Booking.java
    │   │   │           │   ├── Flight.java
    │   │   │           │   └── User.java
    │   │   │           ├── service/
    │   │   │           │   ├── AuthService.java
    │   │   │           │   ├── BookingService.java
    │   │   │           │   └── FlightService.java
    │   │   │           └── util/
    │   │   │               ├── DatabaseUtil.java
    │   │   │               ├── JsonUtil.java
    │   │   │               └── PasswordUtil.java
    │   │   ├── resources/
    │   │   │   ├── db.properties
    │   │   │   ├── logback.xml
    │   │   │   └── schema.sql
    │   │   └── webapp/
    │   │       ├── all-flights.html
    │   │       ├── bookings.html
    │   │       ├── css/
    │   │       │   └── style.css
    │   │       ├── index.html
    │   │       ├── js/
    │   │       │   ├── app.js
    │   │       │   └── bookings.js
    │   │       ├── pages/
    │   │       └── WEB-INF/
    │   │           └── web.xml
    │   └── test/
    │       └── java/
    └── target/
        ├── airport-management/
        ├── airport-management.war
        ├── apache-tomcat-maven-plugin/
        ├── classes/
        │   ├── db.properties
        │   ├── logback.xml
        │   ├── schema.sql
        │   └── com/
        │       └── ams/
        │           ├── controller/
        │           ├── dao/
        │           ├── model/
        │           ├── service/
        │           └── util/
        ├── generated-sources/
        ├── generated-test-sources/
        ├── maven-archiver/
        ├── maven-status/
        │   └── maven-compiler-plugin/
        │       ├── compile/
        │       └── testCompile/
        ├── test-classes/
        └── tomcat/
## 🚦 How to Run Locally

1. **Clone the repo:**  
   `git clone https://github.com/Rishankgupta08/AirportManagementSystem.git`  
   `cd AirportManagementSystem/ams`

2. **Setup Database:**  
   - Import `src/main/resources/schema.sql` into your MySQL instance
   - Edit `src/main/resources/db.properties` with your local DB credentials

3. **Build:**  
   `mvn clean install`

4. **Run on Tomcat:**  
   `mvn tomcat7:run`

5. **Launch:**  
   Visit [http://localhost:8080/index.html](http://localhost:8080/index.html) in your browser.

---

## 🤝 Contributing

- Fork and open Pull Requests!
- If you encounter a bug, open an Issue with steps to reproduce.

---
## 🔗 About

Created by Rishank Gupta  
For queries or contributions, please raise an Issue or contact via GitHub.


