// Professional Flight Search App with Crypto Payments

// Flight data generator
const generateFlightResults = (from, to, month) => {
    const airlines = [
        { name: 'Turkish Airlines', code: 'TK', logo: '🇹🇷' },
        { name: 'Pegasus Airlines', code: 'PC', logo: '✈️' },
        { name: 'Qatar Airways', code: 'QR', logo: '🇶🇦' },
        { name: 'Emirates', code: 'EK', logo: '🇦🇪' },
        { name: 'Etihad Airways', code: 'EY', logo: '🇦🇪' }
    ];
    
    const flights = [];
    const numFlights = Math.floor(Math.random() * 4) + 4; // 4-7 flights
    
    for (let i = 0; i < numFlights; i++) {
        const airline = airlines[Math.floor(Math.random() * airlines.length)];
        const basePrice = Math.floor(Math.random() * 400) + 200; // $200-$600
        const duration = Math.floor(Math.random() * 8) + 3; // 3-11 hours
        const stops = Math.random() > 0.5 ? 0 : 1; // 50% direct
        
        // Calculate crypto prices
        const btcPrice = (basePrice / 67500).toFixed(5);
        const ethPrice = (basePrice / 3550).toFixed(4);
        const usdtPrice = basePrice.toFixed(2);
        
        flights.push({
            id: `FL${Date.now()}${i}`,
            airline: airline,
            from: from.toUpperCase(),
            to: to.toUpperCase(),
            fromCode: from.substring(0, 3).toUpperCase(),
            toCode: to.substring(0, 3).toUpperCase(),
            priceUSD: basePrice,
            prices: {
                BTC: btcPrice,
                ETH: ethPrice,
                USDT: usdtPrice
            },
            duration: duration,
            stops: stops,
            departure: generateTime(),
            arrival: generateTime(),
            month: month
        });
    }
    
    // Sort by price (cheapest first)
    return flights.sort((a, b) => a.priceUSD - b.priceUSD);
};

// Generate random time
function generateTime() {
    const hours = Math.floor(Math.random() * 24);
    const mins = Math.floor(Math.random() * 60);
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

// Swap locations
function swapLocations() {
    const from = document.getElementById('from');
    const to = document.getElementById('to');
    const temp = from.value;
    from.value = to.value;
    to.value = temp;
}

// Search flights
function searchFlights() {
    const from = document.getElementById('from').value;
    const to = document.getElementById('to').value;
    const month = document.getElementById('month').value;
    
    // Validation
    if (!from || !to || !month) {
        showNotification('Please fill in all search fields', 'error');
        return;
    }
    
    // Show loading
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('results').classList.add('hidden');
    
    // Simulate API call
    setTimeout(() => {
        const flights = generateFlightResults(from, to, month);
        displayFlights(flights, from, to);
        
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
        
        // Scroll to results
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
    }, 2500);
}

// Display flights
function displayFlights(flights, from, to) {
    const container = document.getElementById('flights-container');
    document.getElementById('route-display').textContent = 
        `${from} → ${to} (${flights.length} flights found)`;
    
    container.innerHTML = '';
    
    flights.forEach((flight, index) => {
        const isCheapest = index === 0;
        const durationText = flight.duration > 10 ? 
            `${Math.floor(flight.duration / 10)}h ${flight.duration % 10}0m` : 
            `${flight.duration}h 00m`;
        
        const card = document.createElement('div');
        card.className = `flight-card ${isCheapest ? 'best-deal' : ''}`;
        card.innerHTML = `
            <div class="flight-main">
                <div class="airline-logo">${flight.airline.logo}</div>
                <div class="flight-route">
                    <h3>${flight.airline.name}</h3>
                    <p>${flight.fromCode} → ${flight.toCode} • ${flight.stops === 0 ? 'Direct' : '1 Stop'}</p>
                </div>
                <div class="flight-time">
                    <div class="time">${flight.departure}</div>
                    <div class="duration">${durationText}</div>
                </div>
            </div>
            <div class="flight-price-section">
                ${isCheapest ? '<div class="best-badge">BEST PRICE</div>' : ''}
                <div class="price-usd">$${flight.priceUSD}</div>
                <div class="price-crypto">₿ ${flight.prices.BTC} BTC</div>
                <button class="book-now-btn" onclick="openBooking('${flight.id}')">
                    Book Now
                </button>
            </div>
        `;
        container.appendChild(card);
    });
    
    // Store flights for booking
    window.currentFlights = flights;
}

// Open booking modal
function openBooking(flightId) {
    const flight = window.currentFlights.find(f => f.id === flightId);
    if (!flight) return;
    
    window.selectedFlight = flight;
    
    const modal = document.getElementById('bookingModal');
    const details = document.getElementById('selected-flight-details');
    
    // Update crypto prices
    document.getElementById('btc-price').textContent = `${flight.prices.BTC} BTC`;
    document.getElementById('eth-price').textContent = `${flight.prices.ETH} ETH`;
    document.getElementById('usdt-price').textContent = `${flight.prices.USDT} USDT`;
    
    details.innerHTML = `
        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
            <div style="font-size: 2rem;">${flight.airline.logo}</div>
            <div>
                <h3>${flight.airline.name}</h3>
                <p style="color: #64748b;">${flight.fromCode} → ${flight.toCode} • ${flight.departure}</p>
            </div>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 1rem; background: white; border-radius: 8px;">
            <span>Flight Price:</span>
            <strong style="font-size: 1.25rem; color: #1e1b4b;">$${flight.priceUSD}</strong>
        </div>
    `;
    
    // Reset selection
    document.querySelectorAll('.crypto-card').forEach(c => c.classList.remove('selected'));
    document.getElementById('payment-status').innerHTML = '';
    
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal() {
    document.getElementById('bookingModal').classList.add('hidden');
    document.body.style.overflow = '';
}

// Select crypto
function selectCrypto(crypto) {
    window.selectedCrypto = crypto;
    
    document.querySelectorAll('.crypto-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    event.currentTarget.classList.add('selected');
}

// Process payment
function processPayment() {
    if (!window.selectedCrypto) {
        showNotification('Please select a cryptocurrency', 'error');
        return;
    }
    
    const flight = window.selectedFlight;
    const crypto = window.selectedCrypto;
    const amount = flight.prices[crypto];
    const statusDiv = document.getElementById('payment-status');
    
    // Show processing
    statusDiv.className = 'payment-status processing';
    statusDiv.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        <p>Processing ${crypto} payment...</p>
        <p style="font-size: 0.9rem; margin-top: 0.5rem;">Amount: ${amount} ${crypto}</p>
    `;
    
    // Simulate payment steps
    setTimeout(() => {
        statusDiv.innerHTML = `
            <p><i class="fas fa-check"></i> Payment detected on blockchain</p>
            <p style="font-size: 0.85rem; color: #64748b; margin-top: 0.5rem;">Waiting for confirmations...</p>
        `;
        
        setTimeout(() => {
            statusDiv.className = 'payment-status success';
            statusDiv.innerHTML = `
                <i class="fas fa-check-circle" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
                <h4>Payment Successful!</h4>
                <p>Booking Reference: <strong>SKY-${Math.random().toString(36).substr(2, 9).toUpperCase()}</strong></p>
                <p style="font-size: 0.85rem; margin-top: 0.5rem;">E-ticket sent to your email</p>
            `;
            
            setTimeout(() => {
                closeModal();
                showNotification('Booking confirmed! Check your email.', 'success');
            }, 3000);
        }, 3000);
    }, 2000);
}

// Notification system
function showNotification(message, type) {
    const notif = document.createElement('div');
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    notif.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check' : 'exclamation'}-circle"></i>
        ${message}
    `;
    
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.remove();
    }, 4000);
}

// Trip type selector
document.querySelectorAll('.trip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.trip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// Close modal on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// Initialize
console.log('🛫 SkyCrypto App Loaded');
console.log('✈️ Professional Flight Search with Crypto Payments');

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);
