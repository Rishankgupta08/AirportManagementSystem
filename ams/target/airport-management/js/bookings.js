// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    checkSessionForBookings();
    initializeBookingsEventListeners();
    loadBookings();
});

function checkSessionForBookings() {
    const userData = sessionStorage.getItem('user');
    if (!userData) {
        // Redirect to home if not logged in
        window.location.href = 'index.html';
        return;
    }
}

function initializeBookingsEventListeners() {
    const logoutBtn = document.getElementById('logoutLink');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleBookingsLogout);
    }
}

async function loadBookings() {
    const container = document.getElementById('bookingsContainer');
    
    try {
        const response = await fetch('/api/bookings');
        
        if (response.status === 401) {
            window.location.href = 'index.html';
            return;
        }
        
        if (!response.ok) {
            throw new Error('Failed to load bookings');
        }
        
        const data = await response.json();
        
        if (data.success && data.bookings && data.bookings.length > 0) {
            displayBookings(data.bookings);
        } else {
            showNoBookingsMessage();
        }
        
    } catch (error) {
        console.error('Error loading bookings:', error);
        container.innerHTML = `
            <div class="alert alert--error">
                Failed to load bookings. Please try again later.
            </div>
        `;
    }
}

function displayBookings(bookings) {
    const container = document.getElementById('bookingsContainer');
    container.innerHTML = '';
    
    bookings.forEach(booking => {
        const bookingCard = createBookingCard(booking);
        container.appendChild(bookingCard);
    });
}

function createBookingCard(booking) {
    const card = document.createElement('div');
    card.className = 'booking-card';
    
    const departureDate = new Date(booking.departureTime).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const departureTime = new Date(booking.departureTime).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const bookingDate = new Date(booking.bookingDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    const statusClass = booking.status.toLowerCase();
    
    card.innerHTML = `
        <div class="booking-header">
            <div>
                <div class="booking-reference">Booking: ${booking.bookingReference}</div>
                <div style="font-size: 14px; color: #757575; margin-top: 4px;">
                    Booked on ${bookingDate}
                </div>
            </div>
            <span class="status status--${statusClass}">${booking.status}</span>
        </div>
        <div class="booking-details">
            <div class="detail-item">
                <span class="detail-label">Flight</span>
                <span class="detail-value">${booking.flightNumber}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Route</span>
                <span class="detail-value">${booking.sourceCity} → ${booking.destinationCity}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Departure</span>
                <span class="detail-value">${departureDate}<br>${departureTime}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Passengers</span>
                <span class="detail-value">${booking.numPassengers}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Class</span>
                <span class="detail-value">${booking.seatClass}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Total Price</span>
                <span class="detail-value" style="color: #2196F3; font-size: 18px; font-weight: 600;">₹${booking.totalPrice}</span>
            </div>
        </div>
    `;
    
    return card;
}

function showNoBookingsMessage() {
    const container = document.getElementById('bookingsContainer');
    container.innerHTML = `
        <div class="card">
            <div class="card__body text-center">
                <h3>No Bookings Yet</h3>
                <p>You haven't made any bookings yet. Start by searching for flights!</p>
                <a href="index.html" class="btn btn--primary" style="margin-top: 16px;">Search Flights</a>
            </div>
        </div>
    `;
}

async function handleBookingsLogout() {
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
}
