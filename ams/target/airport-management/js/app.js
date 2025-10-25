const API_BASE_URL = '/api';

// Session Management
let currentUser = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    checkSession();
    initializeEventListeners();
    setMinDate();
});

// Show user initial in navbar when logged in
document.addEventListener("DOMContentLoaded", function() {
    const userData = JSON.parse(sessionStorage.getItem('user'));
    if (userData && userData.username) {
        const avatar = document.getElementById('profileAvatar');
        avatar.textContent = userData.username[0].toUpperCase(); // or use user's actual initial
    }
});

// Dropdown toggle logic
const profileDropdown = document.getElementById('profileDropdown');
const profileAvatar = document.getElementById('profileAvatar');
const profileDropdownMenu = document.getElementById('profileDropdownMenu');

if (profileAvatar) {
    profileAvatar.addEventListener('click', function(e) {
        e.stopPropagation();
        profileDropdown.classList.toggle('open');
    });
}

// Close dropdown when clicking outside
document.addEventListener('click', function() {
    if (profileDropdown) profileDropdown.classList.remove('open');
});

// Prevent closing on menu click
if (profileDropdownMenu) {
    profileDropdownMenu.addEventListener('click', function(e) {
        e.stopPropagation();
    });
}

// Logout
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
            sessionStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    });
}

// Optionally: add logic for View Profile button
const viewProfileBtn = document.getElementById('viewProfileBtn');
if (viewProfileBtn) {
    viewProfileBtn.addEventListener('click', function() {
        window.location.href = 'profile.html'; // if you implement profile page
    });
}

function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('departureDate').setAttribute('min', today);
}

function checkSession() {
    const userData = sessionStorage.getItem('user');
    if (userData) {
        currentUser = JSON.parse(userData);
        updateUIForLoggedInUser();
    }
}
function updateNavbarByLoginStatus() {
    const userData = JSON.parse(sessionStorage.getItem('user'));
    const isLoggedIn = Boolean(userData);

    // Always show Home & All Flights
    document.querySelector('a[href="index.html"]').style.display = "inline-block";
    document.querySelector('a[href="all-flights.html"]').style.display = "inline-block";

    document.getElementById("loginLink").style.display = isLoggedIn ? "none" : "inline-block";
    document.getElementById("registerLink").style.display = isLoggedIn ? "none" : "inline-block";
    document.getElementById("myBookingsLink").style.display = isLoggedIn ? "inline-block" : "none";
    document.getElementById("profileDropdown").style.display = isLoggedIn ? "inline-block" : "none";

    // Set user initial when logged in
    if (isLoggedIn && userData.username) {
        document.getElementById('profileAvatar').textContent = userData.username[0].toUpperCase();
    }
}

// Run this after DOMContentLoaded or after login/logout
document.addEventListener('DOMContentLoaded', updateNavbarByLoginStatus);
// Also call updateNavbarByLoginStatus() after login and after successful logout!
document.getElementById('logoutBtn').onclick = function () {
    fetch('/api/auth/logout', { method: "POST" }).finally(() => {
        sessionStorage.removeItem('user');
        updateNavbarByLoginStatus();
        window.location.href = "index.html"; // or just refresh!
    });
};

function updateUIForLoggedInUser() {
    document.getElementById('loginLink').style.display = 'none';
    document.getElementById('registerLink').style.display = 'none';
    const allFlightsLink = document.getElementById('allFlightsLink');
    if (allFlightsLink) {
        allFlightsLink.style.display = 'block';
    }
    document.getElementById('logoutLink').style.display = 'block';
    document.getElementById('myBookingsLink').style.display = 'block';
    document.getElementById('profileDropdown').style.display = 'inline-block';
}

function updateUIForLoggedOutUser() {
    document.getElementById('loginLink').style.display = 'block';
    document.getElementById('registerLink').style.display = 'block';
    const allFlightsLink = document.getElementById('allFlightsLink');
    if (allFlightsLink) {
        allFlightsLink.style.display = 'none';
    }
    document.getElementById('logoutLink').style.display = 'none';
    document.getElementById('myBookingsLink').style.display = 'none';
}

function initializeEventListeners() {
    // Search Form
    document.getElementById('searchForm').addEventListener('submit', handleSearchFlights);
    
    // Login/Register Links
    document.getElementById('loginLink').addEventListener('click', openLoginModal);
    document.getElementById('registerLink').addEventListener('click', openRegisterModal);
    document.getElementById('logoutLink').addEventListener('click', handleLogout);
    document.getElementById('myBookingsLink').addEventListener('click', () => {
        window.location.href = 'bookings.html';
    });
    
    // Modal Controls
    const modals = document.querySelectorAll('.modal');
    const closeBtns = document.querySelectorAll('.close');
    
    closeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });
    
    window.addEventListener('click', function(e) {
        modals.forEach(modal => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Login Form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Register Form
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // Switch between login and register
    document.getElementById('switchToRegister').addEventListener('click', function(e) {
        e.preventDefault();
        closeAllModals();
        openRegisterModal();
    });
    
    document.getElementById('switchToLogin').addEventListener('click', function(e) {
        e.preventDefault();
        closeAllModals();
        openLoginModal();
    });
    
    // Booking Form
    document.getElementById('bookingForm').addEventListener('submit', handleBookingSubmit);
    document.getElementById('numPassengers').addEventListener('input', updateBookingPrice);
    document.getElementById('seatClass').addEventListener('change', updateBookingPrice);
}

// Modal Functions
function openLoginModal() {
    document.getElementById('loginModal').classList.add('active');
}

function openRegisterModal() {
    document.getElementById('registerModal').classList.add('active');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

// Search Flights
async function handleSearchFlights(e) {
    e.preventDefault();
    
    const source = document.getElementById('sourceCity').value.trim();
    const destination = document.getElementById('destinationCity').value.trim();
    const departureDate = document.getElementById('departureDate').value;
    
    if (!source || !destination || !departureDate) {
        showAlert('Please fill in all fields', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/flights/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&departureDate=${departureDate}`);
        
        if (!response.ok) {
            throw new Error('Failed to search flights');
        }
        
        const data = await response.json();
        
        if (data.success && data.flights && data.flights.length > 0) {
            displayFlights(data.flights);
        } else {
            showNoFlightsMessage();
        }
        
    } catch (error) {
        console.error('Error searching flights:', error);
        showAlert('Error searching flights. Please try again.', 'error');
    }
}

function displayFlights(flights) {
    const resultsSection = document.getElementById('resultsSection');
    const resultsContainer = document.getElementById('flightResults');
    
    resultsContainer.innerHTML = '';
    
    flights.forEach(flight => {
        const flightCard = createFlightCard(flight);
        resultsContainer.appendChild(flightCard);
    });
    
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// In app.js, update createFlightCard() function
function createFlightCard(flight) {
    const card = document.createElement('div');
    card.className = 'flight-card modern';
    
    const departureTime = new Date(flight.departureTime).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const arrivalTime = new Date(flight.arrivalTime).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const duration = Math.floor(flight.durationMinutes / 60) + 'h ' + (flight.durationMinutes % 60) + 'm';
    
    // Calculate seat availability percentage
    const availabilityPercent = (flight.availableSeats / flight.totalSeats) * 100;
    const availabilityClass = availabilityPercent > 50 ? 'high' : availabilityPercent > 20 ? 'medium' : 'low';
    
    card.innerHTML = `
        <div class="flight-card-header">
            <div class="airline-info">
                <div class="airline-logo">${flight.airlineName.substring(0, 2)}</div>
                <div>
                    <div class="airline-name">${flight.airlineName}</div>
                    <div class="flight-number">${flight.flightNumber}</div>
                </div>
            </div>
            <div class="flight-badge ${availabilityClass}">
                ${flight.availableSeats} seats left
            </div>
        </div>
        
        <div class="flight-route">
            <div class="route-point">
                <div class="route-time">${departureTime}</div>
                <div class="route-code">${flight.sourceAirportCode}</div>
                <div class="route-city">${flight.sourceCity}</div>
            </div>
            
            <div class="route-line">
                <div class="duration-badge">✈️ ${duration}</div>
                <div class="route-arrow">━━━━━→</div>
            </div>
            
            <div class="route-point">
                <div class="route-time">${arrivalTime}</div>
                <div class="route-code">${flight.destinationAirportCode}</div>
                <div class="route-city">${flight.destinationCity}</div>
            </div>
        </div>
        
        <div class="flight-prices">
            <div class="price-option">
                <span class="price-label">Economy</span>
                <span class="price-value">₹${flight.economyPrice.toLocaleString()}</span>
            </div>
            <div class="price-option featured">
                <span class="price-label">Business</span>
                <span class="price-value">₹${flight.businessPrice.toLocaleString()}</span>
            </div>
        </div>
        
        <div class="flight-actions">
            <button class="btn btn--primary btn--full-width" onclick="openBookingModal(${flight.flightId}, ${flight.economyPrice}, ${flight.businessPrice})">
                Book Now
            </button>
        </div>
    `;
    
    return card;
}

function showNoFlightsMessage() {
    const resultsSection = document.getElementById('resultsSection');
    const resultsContainer = document.getElementById('flightResults');
    
    resultsContainer.innerHTML = `
        <div class="card">
            <div class="card__body text-center">
                <h3>No Flights Found</h3>
                <p>Sorry, no flights were found for your search criteria. Please try different dates or destinations.</p>
            </div>
        </div>
    `;
    
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Login
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            sessionStorage.setItem('user', JSON.stringify(data.user));
            updateUIForLoggedInUser();
            closeAllModals();
            showAlert('Login successful!', 'success');
            document.getElementById('loginForm').reset();
        } else {
            showAlert(data.message || 'Login failed', 'error');
        }
        
    } catch (error) {
        console.error('Error during login:', error);
        showAlert('Login failed. Please try again.', 'error');
    }
}

// Register
async function handleRegister(e) {
    e.preventDefault();
    
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    if (password !== confirmPassword) {
        showAlert('Passwords do not match', 'error');
        return;
    }
    
    const userData = {
        username: document.getElementById('regUsername').value.trim(),
        email: document.getElementById('regEmail').value.trim(),
        firstName: document.getElementById('regFirstName').value.trim(),
        lastName: document.getElementById('regLastName').value.trim(),
        phone: document.getElementById('regPhone').value.trim(),
        password: password
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Registration successful! Please login.', 'success');
            document.getElementById('registerForm').reset();
            closeAllModals();
            setTimeout(() => openLoginModal(), 1000);
        } else {
            showAlert(data.message || 'Registration failed', 'error');
        }
        
    } catch (error) {
        console.error('Error during registration:', error);
        showAlert('Registration failed. Please try again.', 'error');
    }
}

// Logout
async function handleLogout() {
    try {
        await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST'
        });
        
        currentUser = null;
        sessionStorage.removeItem('user');
        updateUIForLoggedOutUser();
        showAlert('Logged out successfully', 'info');
        
        // Hide results if visible
        document.getElementById('resultsSection').style.display = 'none';
        
    } catch (error) {
        console.error('Error during logout:', error);
    }
}

// Booking Modal
let currentFlightForBooking = null;
let currentPrices = { economy: 0, business: 0 };

function openBookingModal(flightId, economyPrice, businessPrice) {
    if (!currentUser) {
        showAlert('Please login to book flights', 'info');
        openLoginModal();
        return;
    }
    
    currentFlightForBooking = flightId;
    currentPrices = { economy: economyPrice, business: businessPrice };
    
    document.getElementById('bookingFlightId').value = flightId;
    document.getElementById('numPassengers').value = 1;
    document.getElementById('seatClass').value = 'ECONOMY';
    
    updateBookingPrice();
    
    document.getElementById('bookingModal').classList.add('active');
}

function updateBookingPrice() {
    const numPassengers = parseInt(document.getElementById('numPassengers').value) || 1;
    const seatClass = document.getElementById('seatClass').value;
    
    const unitPrice = seatClass === 'BUSINESS' ? currentPrices.business : currentPrices.economy;
    const totalPrice = unitPrice * numPassengers;
    
    document.getElementById('totalPrice').value = '₹' + totalPrice.toFixed(2);
}

async function handleBookingSubmit(e) {
    e.preventDefault();
    
    const bookingData = {
        flightId: parseInt(document.getElementById('bookingFlightId').value),
        numPassengers: parseInt(document.getElementById('numPassengers').value),
        seatClass: document.getElementById('seatClass').value
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookingData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Booking confirmed! Booking Reference: ' + data.booking.bookingReference, 'success');
            closeAllModals();
            document.getElementById('bookingForm').reset();
            
            // Refresh flight search results
            const searchForm = document.getElementById('searchForm');
            if (searchForm) {
                handleSearchFlights({ preventDefault: () => {} });
            }
        } else {
            showAlert(data.message || 'Booking failed', 'error');
        }
        
    } catch (error) {
        console.error('Error creating booking:', error);
        showAlert('Booking failed. Please try again.', 'error');
    }
}

// Alert System
function showAlert(message, type = 'info') {
    // Remove existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert--${type}`;
    alert.textContent = message;
    
    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(alert, container.firstChild);
        
        setTimeout(() => {
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 300);
        }, 5000);
    }
}
