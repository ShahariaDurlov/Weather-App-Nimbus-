// Update Date & Time in Real-Time
function updateDateTime() {
    const now = new Date();
    
    // Format date: "Wednesday, 24 Apr 2026"
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    const formattedDate = now.toLocaleDateString('en-US', options);
    document.getElementById("date").textContent = formattedDate;
    
    // Format time: "14:25:37"
    const formattedTime = now.toLocaleTimeString('en-US', { 
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById("time").textContent = formattedTime;
}

// Update time every second
setInterval(updateDateTime, 1000);
updateDateTime();

// Weather API Functions
async function getWeather() {
    const cityInput = document.getElementById("city");
    const city = cityInput.value.trim();
    
    if (!city) {
        showMessage("Please enter a city name", "warning");
        return;
    }
    
    showLoading();
    
    const apiKey = "e43c1a7e44731332fba558ae77e6cb3b";
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.cod === 200) {
            displayWeather(data);
        } else {
            showMessage("City not found", "error");
            resetDisplay();
        }
    } catch (error) {
        console.error(error);
        showMessage("Network error. Check your connection.", "error");
        resetDisplay();
    }
}

function displayWeather(data) {
    document.getElementById("cityName").textContent = data.name;
    document.getElementById("countryCode").textContent = data.sys.country;
    document.getElementById("temperature").textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById("description").textContent = data.weather[0].description;
    document.getElementById("humidity").textContent = `${data.main.humidity}%`;
    document.getElementById("wind").textContent = `${data.wind.speed} m/s`;
    document.getElementById("pressure").textContent = `${data.main.pressure} hPa`;
    
    // Visibility (convert from meters to km)
    const visibilityKm = (data.visibility / 1000).toFixed(1);
    document.getElementById("visibility").textContent = `${visibilityKm} km`;
    
    const iconCode = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    document.getElementById("icon").src = iconUrl;
    
    document.getElementById("weatherMain").style.display = "block";
    document.getElementById("emptyState").style.display = "none";
    
    const weatherMain = document.getElementById("weatherMain");
    weatherMain.style.animation = "none";
    setTimeout(() => {
        weatherMain.style.animation = "fadeInUp 0.4s ease";
    }, 10);
}

function showLoading() {
    const weatherMain = document.getElementById("weatherMain");
    const emptyState = document.getElementById("emptyState");
    
    weatherMain.style.display = "none";
    emptyState.style.display = "block";
    emptyState.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <p style="color: rgba(255,255,255,0.5);">Fetching weather...</p>
        </div>
    `;
}

function resetDisplay() {
    document.getElementById("weatherMain").style.display = "none";
    document.getElementById("emptyState").style.display = "block";
    document.getElementById("emptyState").innerHTML = `
        <div class="empty-icon">🌤️</div>
        <p>Search for a city to see weather</p>
    `;
}

function showMessage(msg, type) {
    const toast = document.createElement("div");
    toast.textContent = msg;
    toast.style.cssText = `
        position: fixed;
        bottom: 2rem;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === "error" ? "rgba(220, 50, 70, 0.95)" : type === "warning" ? "rgba(220, 160, 50, 0.95)" : "rgba(50, 100, 200, 0.95)"};
        backdrop-filter: blur(8px);
        color: white;
        padding: 0.75rem 1.5rem;
        border-radius: 2rem;
        font-size: 0.85rem;
        font-weight: 500;
        z-index: 1000;
        animation: slideUp 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(-50%) translateY(20px)";
        toast.style.transition = "all 0.3s ease";
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// Add animations to document
const style = document.createElement("style");
style.textContent = `
    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateX(-50%) translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }
`;
document.head.appendChild(style);

// Enter key support
document.getElementById("city").addEventListener("keypress", (e) => {
    if (e.key === "Enter") getWeather();
});
