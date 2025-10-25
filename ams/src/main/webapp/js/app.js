const API_BASE_URL = '/api';

// ========== Session/User State ==========
let currentUser = null;

// ========== Navbar State Logic ==========

function updateNavbarByLoginStatus() {
    const userDataStr = sessionStorage.getItem('user');
    let isLoggedIn = false;

    if (userDataStr) {
        try {
            const userData = JSON.parse(userDataStr);
            isLoggedIn = !!(userData && userData.username);
            if (isLoggedIn && document.getElementById('profileAvatar'))
                document.getElementById('profileAvatar').textContent = userData.username.charAt(0).toUpperCase();
        } catch (e) {
            sessionStorage.removeItem('user'); // Clear corrupt session
        }
    }

    // Handle all nav links
    const loginLink = document.getElementById('loginLink');
    const registerLink = document.getElementById('registerLink');
    const myBookingsLink = document.getElementById('myBookingsLink');
    const profileDropdown = document.getElementById('profileDropdown');

    if (loginLink) loginLink.style.display = isLoggedIn ? "none" : "inline-block";
    if (registerLink) registerLink.style.display = isLoggedIn ? "none" : "inline-block";
    if (myBookingsLink) myBookingsLink.style.display = isLoggedIn ? "inline-block" : "none";
    if (profileDropdown) profileDropdown.style.display = isLoggedIn ? "inline-block" : "none";
}
document.addEventListener('DOMContentLoaded', updateNavbarByLoginStatus);

if (document.getElementById('logoutBtn')) {
    document.getElementById('logoutBtn').onclick = function() {
        fetch('/api/auth/logout', { method: "POST" }).finally(() => {
            sessionStorage.removeItem('user');
            updateNavbarByLoginStatus(); // <-- This is important
            window.location.href = "index.html";
        });
    };
}


// ========== Profile Dropdown Logic ==========

function initializeProfileDropdown() {
    const profileDropdown = document.getElementById('profileDropdown');
    const profileAvatar = document.getElementById('profileAvatar');
    const profileDropdownMenu = document.getElementById('profileDropdownMenu');
    const viewProfileBtn = document.getElementById('viewProfileBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    if (profileAvatar) {
        profileAvatar.addEventListener('click', function(e) {
            e.stopPropagation();
            profileDropdown.classList.toggle('open');
        });
    }

    document.addEventListener('click', function() {
        if (profileDropdown) profileDropdown.classList.remove('open');
    });

    if (profileDropdownMenu) {
        profileDropdownMenu.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }

    if (logoutBtn) {
        logoutBtn.onclick = function() {
            fetch(`${API_BASE_URL}/auth/logout`, { method: "POST" }).finally(() => {
                sessionStorage.removeItem('user');
                updateNavbarByLoginStatus();
                window.location.href = "index.html";
            });
        };
    }

    if (viewProfileBtn) {
        viewProfileBtn.onclick = function() {
            window.location.href = "profile.html"; // if implemented
        };
    }
}

// ========== Utility ==========
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('departureDate');
    if (dateInput) dateInput.setAttribute('min', today);
}

// ========== Session Check ==========
function checkSession() {
    const userData = sessionStorage.getItem('user');
    if (userData) {
        currentUser = JSON.parse(userData);
    } else {
        currentUser = null;
    }
    updateNavbarByLoginStatus();
}


// ========== Initialize/Bind on Page Load ==========
document.addEventListener('DOMContentLoaded', function() {
    checkSession(); // sets currentUser and UI
    initializeProfileDropdown();
    initializeEventListeners();
    setMinDate();
});


// ========== Event Listeners For Other UI ==========
function initializeEventListeners() {
    // Search Form
    const searchForm = document.getElementById('searchForm');
    if (searchForm) searchForm.addEventListener('submit', handleSearchFlights);

    // Login/Register modal triggers
    const loginLink = document.getElementById('loginLink');
    if (loginLink) loginLink.addEventListener('click', function(e) {
        e.preventDefault();
        openLoginModal();
    });

    const registerLink = document.getElementById('registerLink');
    if (registerLink) registerLink.addEventListener('click', function(e) {
        e.preventDefault();
        openRegisterModal();
    });
    // Modal Controls
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });

    window.addEventListener('click', function(e) {
        document.querySelectorAll('.modal').forEach(modal => {
            if (e.target === modal) modal.classList.remove('active');
        });
    });

    // Login/Register/Booking events
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', handleRegister);

    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmit);
        const numPassengers = document.getElementById('numPassengers');
        const seatClass = document.getElementById('seatClass');
        if (numPassengers) numPassengers.addEventListener('input', updateBookingPrice);
        if (seatClass) seatClass.addEventListener('change', updateBookingPrice);
    }

    // Switch login/register
    const switchToRegister = document.getElementById('switchToRegister');
    if (switchToRegister) switchToRegister.addEventListener('click', function(e) {
        e.preventDefault();
        closeAllModals();
        openRegisterModal();
    });

    const switchToLogin = document.getElementById('switchToLogin');
    if (switchToLogin) switchToLogin.addEventListener('click', function(e) {
        e.preventDefault();
        closeAllModals();
        openLoginModal();
    });
}

// ========== Modal Functions ==========
function openLoginModal() {
    const loginModal = document.getElementById('loginModal');
    if (loginModal) loginModal.classList.add('active');
}
function openRegisterModal() {
    const registerModal = document.getElementById('registerModal');
    if (registerModal) registerModal.classList.add('active');
}
function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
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
            updateNavbarByLoginStatus(); // <-- Make sure this is here.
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
        updateNavbarByLoginStatus();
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
