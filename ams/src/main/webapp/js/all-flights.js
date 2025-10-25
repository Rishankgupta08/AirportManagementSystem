// All Flights Page Logic
let allFlights = [];
let filteredFlights = [];

document.addEventListener('DOMContentLoaded', function() {
    checkSession();
    loadAllFlights();
    initializeFilters();
});

function checkSession() {
    const userData = sessionStorage.getItem('user');
    if (!userData) {
        window.location.href = 'index.html';
        return;
    }
    
    // Show bookings and logout links for logged-in users
    const myBookingsLink = document.getElementById('myBookingsLink');
    const logoutLink = document.getElementById('logoutLink');
    
    if (myBookingsLink) {
        myBookingsLink.style.display = 'inline-block';
    }
    if (logoutLink) {
        logoutLink.style.display = 'inline-block';
    }
}


async function loadAllFlights() {
    const container = document.getElementById('allFlightsContainer');
    
    try {
        const response = await fetch('/api/flights/all');
        
        if (!response.ok) {
            throw new Error('Failed to load flights');
        }
        
        const data = await response.json();
        
        if (data.success && data.flights && data.flights.length > 0) {
            allFlights = data.flights;
            filteredFlights = [...allFlights];
            
            // Populate airline filter
            populateAirlineFilter();
            
            // Display flights
            displayFlights(filteredFlights);
            
            // Update count
            updateFlightsCount(filteredFlights.length);
        } else {
            showNoFlights();
        }
        
    } catch (error) {
        console.error('Error loading flights:', error);
        container.innerHTML = `
            <div class="alert alert--error">
                Failed to load flights. Please try again later.
            </div>
        `;
    }
}

function populateAirlineFilter() {
    const airlineFilter = document.getElementById('airlineFilter');
    const airlines = [...new Set(allFlights.map(f => f.airlineName))];
    
    airlines.forEach(airline => {
        const option = document.createElement('option');
        option.value = airline;
        option.textContent = airline;
        airlineFilter.appendChild(option);
    });
}

function initializeFilters() {
    document.getElementById('airlineFilter').addEventListener('change', applyFilters);
    document.getElementById('sortBy').addEventListener('change', applyFilters);
    document.getElementById('dateFilter').addEventListener('change', applyFilters);
}

function applyFilters() {
    let filtered = [...allFlights];
    
    // Filter by airline
    const airline = document.getElementById('airlineFilter').value;
    if (airline) {
        filtered = filtered.filter(f => f.airlineName === airline);
    }
    
    // Filter by date
    const date = document.getElementById('dateFilter').value;
    if (date) {
        filtered = filtered.filter(f => {
            const flightDate = new Date(f.departureTime).toISOString().split('T')[0];
            return flightDate === date;
        });
    }
    
    // Sort
    const sortBy = document.getElementById('sortBy').value;
    switch(sortBy) {
        case 'price-low':
            filtered.sort((a, b) => a.economyPrice - b.economyPrice);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.economyPrice - a.economyPrice);
            break;
        case 'departure':
            filtered.sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
            break;
        case 'duration':
            filtered.sort((a, b) => a.durationMinutes - b.durationMinutes);
            break;
    }
    
    filteredFlights = filtered;
    displayFlights(filteredFlights);
    updateFlightsCount(filteredFlights.length);
}

function displayFlights(flights) {
    const container = document.getElementById('allFlightsContainer');
    container.innerHTML = '';
    
    flights.forEach(flight => {
        const card = createFlightCard(flight);
        container.appendChild(card);
    });
}

// THIS IS THE MISSING FUNCTION - ADD IT HERE!
function createFlightCard(flight) {
    const card = document.createElement('div');
    card.className = 'flight-card';
    
    const departureTime = new Date(flight.departureTime);
    const arrivalTime = new Date(flight.arrivalTime);
    
    const depTime = departureTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    
    const arrTime = arrivalTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    
    const duration = Math.floor(flight.durationMinutes / 60) + 'h ' + (flight.durationMinutes % 60) + 'm';
    
    const availabilityPercent = (flight.availableSeats / flight.totalSeats) * 100;
    const availabilityClass = availabilityPercent > 50 ? 'high' : availabilityPercent > 20 ? 'medium' : 'low';
    
    card.innerHTML = `
        <div class="flight-card__header">
            <div class="flight-card__airline">
                <div class="airline-logo">${flight.airlineName.substring(0, 2)}</div>
                <div class="airline-details">
                    <div class="airline-name">${flight.airlineName}</div>
                    <div class="flight-number">${flight.flightNumber}</div>
                </div>
            </div>
            <div class="flight-badge flight-badge--${availabilityClass}">
                ${flight.availableSeats} seats left
            </div>
        </div>
        
        <div class="flight-card__route">
            <div class="route-point">
                <div class="route-time">${depTime}</div>
                <div class="route-code">${flight.sourceAirportCode}</div>
                <div class="route-city">${flight.sourceCity}</div>
            </div>
            
            <div class="route-indicator">
                <div class="route-duration">✈️ ${duration}</div>
                <div class="route-line"></div>
            </div>
            
            <div class="route-point">
                <div class="route-time">${arrTime}</div>
                <div class="route-code">${flight.destinationAirportCode}</div>
                <div class="route-city">${flight.destinationCity}</div>
            </div>
        </div>
        
        <div class="flight-card__pricing">
            <div class="price-option">
                <span class="price-label">Economy</span>
                <span class="price-amount">₹${flight.economyPrice.toLocaleString('en-IN')}</span>
            </div>
            <div class="price-option price-option--business">
                <span class="price-label">Business</span>
                <span class="price-amount">₹${flight.businessPrice.toLocaleString('en-IN')}</span>
            </div>
        </div>
        
        <button class="btn btn--primary btn--full-width" onclick="openBookingModal(${flight.flightId}, ${flight.economyPrice}, ${flight.businessPrice})">
            Book Now
        </button>
    `;
    
    return card;
}

function updateFlightsCount(count) {
    const countElement = document.getElementById('flightsCount');
    countElement.textContent = `Showing ${count} flight${count !== 1 ? 's' : ''}`;
}

function showNoFlights() {
    const container = document.getElementById('allFlightsContainer');
    container.innerHTML = `
        <div class="card">
            <div class="card__body text-center">
                <h3>No Flights Available</h3>
                <p>There are currently no flights scheduled.</p>
            </div>
        </div>
    `;
    updateFlightsCount(0);
}

// Logout handler
document.getElementById('logoutLink').addEventListener('click', async function(e) {
    e.preventDefault();
    
    try {
        await fetch('/api/auth/logout', {
            method: 'POST'
        });
        
        sessionStorage.removeItem('user');
        window.location.href = 'index.html';
        
    } catch (error) {
        console.error('Error during logout:', error);
        window.location.href = 'index.html';
    }
});
