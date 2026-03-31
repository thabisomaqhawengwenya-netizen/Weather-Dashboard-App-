const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const loading = document.getElementById('loading');
const currentCard = document.getElementById('current-card');
const cityName = document.getElementById('city-name');
const weatherIcon = document.getElementById('weather-icon');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');
const forecastContainer = document.getElementById('forecast-container');
const errorMessage = document.getElementById('error-message');

// Font Awesome icon mapping for OpenWeatherMap icons
const iconMap = {
    '01d': 'fas fa-sun',          // clear sky day
    '01n': 'fas fa-moon',         // clear sky night
    '02d': 'fas fa-cloud-sun',    // few clouds day
    '02n': 'fas fa-cloud-moon',   // few clouds night
    '03d': 'fas fa-cloud',        // scattered clouds
    '03n': 'fas fa-cloud',
    '04d': 'fas fa-cloud',        // broken clouds
    '04n': 'fas fa-cloud',
    '09d': 'fas fa-cloud-rain',   // shower rain
    '09n': 'fas fa-cloud-rain',
    '10d': 'fas fa-cloud-sun-rain', // rain day
    '10n': 'fas fa-cloud-moon-rain', // rain night
    '11d': 'fas fa-bolt',         // thunderstorm
    '11n': 'fas fa-bolt',
    '13d': 'fas fa-snowflake',    // snow
    '13n': 'fas fa-snowflake',
    '50d': 'fas fa-smog',         // mist
    '50n': 'fas fa-smog'
};

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (!city) {
        errorMessage.textContent = 'Please enter a city name.';
        errorMessage.classList.remove('hidden');
        currentCard.classList.add('hidden');
        forecastContainer.innerHTML = '';
        loading.classList.add('hidden');
        return;
    }

    // Show loading, hide others
    loading.classList.remove('hidden');
    currentCard.classList.add('hidden');
    forecastContainer.innerHTML = '';
    errorMessage.classList.add('hidden');

    fetch(`http://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=fc1779b39faa1871197ac4cdf113790b&units=metric`)
        .then(response => response.json())
        .then(data => {
            loading.classList.add('hidden');
            if (data.cod === '200') {
                // Current weather
                const current = data.list[0];
                cityName.textContent = data.city.name;
                weatherIcon.className = iconMap[current.weather[0].icon] || 'fas fa-question-circle';
                temperature.textContent = `${Math.round(current.main.temp)}°C`;
                description.textContent = current.weather[0].description;
                humidity.textContent = current.main.humidity;
                windSpeed.textContent = current.wind.speed;
                currentCard.classList.remove('hidden');

                // Forecast
                const forecastData = {};
                data.list.forEach(item => {
                    const date = item.dt_txt.split(' ')[0];
                    if (!forecastData[date]) forecastData[date] = [];
                    forecastData[date].push(item);
                });

                const dates = Object.keys(forecastData).slice(0, 5);
                forecastContainer.innerHTML = '';
                dates.forEach(date => {
                    const dayData = forecastData[date];
                    const temps = dayData.map(d => d.main.temp);
                    const minTemp = Math.min(...temps);
                    const maxTemp = Math.max(...temps);
                    const icon = dayData[0].weather[0].icon;
                    const desc = dayData[0].weather[0].description;
                    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });

                    const card = document.createElement('div');
                    card.className = 'forecast-card';
                    card.innerHTML = `
                        <div class="day">${dayName}</div>
                        <i class="${iconMap[icon] || 'fas fa-question-circle'}"></i>
                        <div class="temp-range">${Math.round(minTemp)}° / ${Math.round(maxTemp)}°</div>
                        <div class="desc">${desc}</div>
                    `;
                    forecastContainer.appendChild(card);
                });
            } else {
                errorMessage.textContent = 'City not found. Please try again.';
                errorMessage.classList.remove('hidden');
            }
        })
        .catch(error => {
            console.error('Error fetching weather data:', error);
            loading.classList.add('hidden');
            errorMessage.textContent = 'An error occurred. Please try again.';
            errorMessage.classList.remove('hidden');
        });
});