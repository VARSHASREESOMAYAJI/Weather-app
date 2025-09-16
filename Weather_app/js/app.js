// Weatherstack API configuration
const API_KEY = '4138a304320e8fa6139294469015bc47'; // Replace with your Weatherstack API key
const BASE_URL = 'http://api.weatherstack.com/current';

// DOM Elements
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const unitToggleBtn = document.getElementById('unit-toggle');
const weatherIcon = document.getElementById('weather-icon');
const temperatureElement = document.querySelector('.temperature');
const cityElement = document.querySelector('.city');
const descriptionElement = document.querySelector('.description');
const humidityElement = document.getElementById('humidity');
const windSpeedElement = document.getElementById('wind-speed');
const quoteElement = document.getElementById('quote');

// State
let units = 'metric'; // 'metric' for Celsius, 'imperial' for Fahrenheit

// Weather quotes based on conditions
const weatherQuotes = {
    Clear: [
        "Perfect day for a walk!",
        "Sunshine is the best medicine.",
        "Blue skies smiling at me!"
    ],
    Clouds: [
        "Cloudy with a chance of daydreams.",
        "Nature's sunshade is out today.",
        "Head in the clouds kind of day."
    ],
    Rain: [
        "Perfect weather for a cozy day in!",
        "Listen to the rhythm of falling rain.",
        "Nature's music is playing today."
    ],
    Snow: [
        "Winter wonderland in full effect!",
        "Time to build a snowman!",
        "Everything is prettier with a snow filter."
    ],
    Thunderstorm: [
        "Nature's light show is on display!",
        "Time to get cozy and watch the storm.",
        "Thunder is just clouds having a concert."
    ],
    Default: [
        "Every weather is beautiful in its own way!",
        "Nature's mood swings are beautiful.",
        "Weather is nature's way of painting the sky."
    ]
};

// Event Listeners
searchBtn.addEventListener('click', () => {
    const city = searchInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = searchInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    }
});

locationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                getWeatherDataByCoords(latitude, longitude);
            },
            error => {
                alert('Unable to retrieve your location');
            }
        );
    } else {
        alert('Geolocation is not supported by your browser');
    }
});

unitToggleBtn.addEventListener('click', () => {
    units = units === 'metric' ? 'imperial' : 'metric';
    const lastCity = cityElement.textContent;
    if (lastCity !== 'City') {
        getWeatherData(lastCity);
    }
});

// Functions
async function getWeatherData(city) {
    try {
        const response = await fetch(
            `${BASE_URL}?access_key=${API_KEY}&query=${city}&units=${units === 'metric' ? 'm' : 'f'}`
        );
        const data = await response.json();
        
        if (data.success === false) {
            alert(`Error: ${data.error.info}`);
            return;
        }
        updateUI(data);
    } catch (error) {
        console.error('Error fetching weather data:', error);
        alert('Failed to fetch weather data');
    }
}

async function getWeatherDataByCoords(lat, lon) {
    try {
        const response = await fetch(
            `${BASE_URL}?access_key=${API_KEY}&query=${lat},${lon}&units=${units === 'metric' ? 'm' : 'f'}`
        );
        const data = await response.json();
        
        if (data.success === false) {
            alert(`Error: ${data.error.info}`);
            return;
        }
        updateUI(data);
    } catch (error) {
        console.error('Error fetching weather data:', error);
        alert('Failed to fetch weather data');
    }
}

function updateUI(data) {
    // Update weather icon
    weatherIcon.src = data.current.weather_icons[0];
    
    // Update temperature
    const temp = Math.round(data.current.temperature);
    const unit = units === 'metric' ? 'C' : 'F';
    temperatureElement.innerHTML = `${temp}°<span class="unit">${unit}</span>`;
    
    // Update city and description
    cityElement.textContent = data.location.name;
    descriptionElement.textContent = capitalizeFirstLetter(data.current.weather_descriptions[0]);
    
    // Update details
    humidityElement.textContent = `${data.current.humidity}%`;
    const windSpeed = units === 'metric' 
        ? `${Math.round(data.current.wind_speed)} km/h`
        : `${Math.round(data.current.wind_speed)} mph`;
    windSpeedElement.textContent = windSpeed;
    
    // Update quote and theme based on weather description
    const weatherCondition = getWeatherCondition(data.current.weather_descriptions[0]);
    updateWeatherQuote(weatherCondition);
    updateTheme(weatherCondition);
    
    // Animate the card
    const weatherCard = document.querySelector('.weather-card');
    weatherCard.style.animation = 'none';
    weatherCard.offsetHeight; // Trigger reflow
    weatherCard.style.animation = 'fadeIn 0.5s ease';
}

// Helper function to map Weatherstack descriptions to our condition categories
function getWeatherCondition(description) {
    description = description.toLowerCase();
    if (description.includes('clear') || description.includes('sunny')) {
        return 'Clear';
    } else if (description.includes('cloud') || description.includes('overcast')) {
        return 'Clouds';
    } else if (description.includes('rain') || description.includes('drizzle')) {
        return 'Rain';
    } else if (description.includes('snow') || description.includes('sleet')) {
        return 'Snow';
    } else if (description.includes('thunder') || description.includes('lightning')) {
        return 'Thunderstorm';
    }
    return 'Default';
}

function updateWeatherQuote(weatherCondition) {
    const quotes = weatherQuotes[weatherCondition] || weatherQuotes.Default;
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    quoteElement.textContent = `"${randomQuote}"`;
}

function updateTheme(weatherCondition) {
    document.body.className = ''; // Reset theme
    document.body.classList.add(`theme-${weatherCondition.toLowerCase()}`);
}

function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

// Initialize with user's location if possible
document.addEventListener('DOMContentLoaded', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                getWeatherDataByCoords(latitude, longitude);
            },
            error => {
                // Fallback to default city if location access is denied
                getWeatherData('London');
            }
        );
    } else {
        // Fallback for browsers without geolocation
        getWeatherData('London');
    }
});
