const cityInput = document.querySelector("#cityInput");
const searchButton = document.querySelector("#searchButton");
const errorMessage = document.querySelector("#errorMessage");

const temperatureElement = document.querySelector("#temperature");
const humidityElement = document.querySelector("#humidity");
const windSpeedElement = document.querySelector("#windSpeed");
const descriptionElement = document.querySelector("#description");
const cityNameElement = document.querySelector("#cityName");
const weatherIconElement = document.querySelector("#weatherIcon");
const forecastContainerElement = document.querySelector("#forecastContainer");
const forecastTitleElement = document.querySelector("#forecastTitle");
const feelsLikeElement = document.querySelector("#feelsLike");


searchButton.addEventListener("click", function () {
    const city = cityInput.value.trim();

    if (city === "") {
        errorMessage.textContent = "Please enter a city name.";
        return;
    }

    errorMessage.style.color = "#2878d0";
    errorMessage.textContent = "⏳ Loading Weather.....";

    
    //New: Disable the button and change it's text
    searchButton.disabled = true;
    searchButton.textContent = "Loading...";

    cityInput.value = "";

    getweather(city);
});

cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        searchButton.click();
    }
});

function resetWeatherDetails() {
    cityNameElement.textContent = "City Name";
    temperatureElement.textContent = "-- °C";
    humidityElement.textContent = "-- %";
    windSpeedElement.textContent = "--km/h";
    descriptionElement.textContent = "weather Condition";
    weatherIconElement.textContent = "";
    forecastTitleElement.textContent = "7-Day Forecast";
}

async function getweather(city) {
    try {
        const cityUrl = 
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json&countryCode=NG`;

        const cityResponse = await fetch(cityUrl);

        if (!cityResponse.ok) {
            throw new Error("Could not search for that city.");
        }

        const cityData = await cityResponse.json();

        if (!cityData.results || cityData.results.length === 0) {
            errorMessage.textContent = "City not found. Try another city.";
            resetWeatherDetails();
            return
        }

        const location = cityData.results[0];
        cityNameElement.textContent = location.name;
        forecastTitleElement.textContent = `7-Day Forecast - ${location.name}`;

        const latitude = location.latitude
        const longitude = location.longitude

        const weatherUrl = 
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,apparent_temperature,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Could not retrieve weather data");
        }

        const weatherData = await weatherResponse.json();

        const currentWeather = weatherData.current;

        const daily = weatherData.daily;

        const feelsLike = currentWeather.apparent_temperature;
        feelsLikeElement.textContent = `${feelsLike} °C`;

        forecastContainerElement.innerHTML = "";

        for (let i = 0; i < daily.time.length; i++) {
            const forecastCard = document.createElement("div");
            forecastCard.classList.add("forecast-card");

            if (i === 0) {
                forecastCard.classList.add("today");
            }

            const date = new Date(`${daily.time[i]}T12:00:00`);

            const formattedDate = date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric"
            });
            
            const dayName = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

            const maxTemp = daily.temperature_2m_max[i];
            const minTemp = daily.temperature_2m_min[i];
            const code = daily.weather_code[i];

            let condition = "Unknown";

            if (code === 0) {
                condition = "Sunny";
            } else if (code === 1) {
                condition = "Mainly clear";
            } else if (code === 2) {
                condition = "Partly cloudy";
            } else if (code === 3) {
                condition = "Cloudy";
            } else if (code === 45 || code === 48) {
                condition = "Foggy";
            } else if (code >= 51 && code <= 57) {
                condition = "Drizzle";
            } else if (code >= 61 && code <= 67) {
                condition = "Rainy";
            } else if (code >= 71 && code <= 77) {
                condition = "Snow";
            } else if (code >= 80 && code <= 82) {
                condition = "Rain showers";
            } else if (code >= 85 && code <= 86) {
                condition = "Snow showers";
            } else if (code >= 95 && code <= 99) {
                condition = "Thunderstorm";
            }

            let icon = "🌡️";

            if (code === 0) {
                icon = "☀️";
            } else if (code === 1) {
                icon = "🌤️";
            } else if (code === 2) {
                icon = "⛅";
            } else if (code === 3) {
                icon = "☁️";
            }else if (code === 45 || code === 48) {
                icon = "🌫️";
            } else if (code >= 51 && code <= 67) {
                icon = "🌧️"
            } else if (code >= 71 && code <= 77) {
                icon = "❄️"
            } else if (code >= 80 && code <= 82) {
                icon = "🌦️"
            } else if (code >= 85 && code <= 86) {
                icon = "❄️"
            } else if (code >= 95 && code <= 99) {
                icon = "🌧️"
            }

            forecastCard.innerHTML = `
                <h3>${dayName}</h3>
                <p class="forecast-date">${formattedDate}</p>
                <p class="forecast-icon">${icon}</p>
                <p class="forecast-condition">${condition}</p>
                <p class="forecast-temperature">
                    ${Math.round(maxTemp)}° / ${Math.round(minTemp)}°
                </p>
            `;

            forecastContainerElement.appendChild(forecastCard);
        }

        const temperature = currentWeather.temperature_2m;
        temperatureElement.textContent = `${temperature} °C`;

        const humidity = currentWeather.relative_humidity_2m;
        humidityElement.textContent = `${humidity} %`;

        const windSpeed = currentWeather.wind_speed_10m;
        windSpeedElement.textContent = `${windSpeed} km/h`;

        const weatherCode = currentWeather.weather_code;

        
        if (weatherCode === 0) {
            weatherIconElement.textContent = "☀️";
        } else if (weatherCode === 1) {
            weatherIconElement.textContent = "🌤️";
        } else if (weatherCode === 2) {
            weatherIconElement.textContent = "⛅";
        } else if (weatherCode === 3) {
            weatherIconElement.textContent = "☁️";
        } else if (weatherCode === 45 || weatherCode === 48) {
            weatherIconElement.textContent = "🌫️";
        } else if (weatherCode === 51 || weatherCode === 53 || weatherCode === 55 ||weatherCode === 56 || weatherCode === 57) {
            weatherIconElement.textContent = "🌦️";
        } else if (weatherCode === 61 || weatherCode === 63 || weatherCode === 65 || weatherCode === 66 || weatherCode === 67) {
            weatherIconElement.textContent = "🌧️";
        } else if (weatherCode === 71 || weatherCode === 73 || weatherCode === 75 || weatherCode === 77 || weatherCode === 85 || weatherCode === 86) {
            weatherIconElement.textContent = "❄️";
        } else if (weatherCode === 80 || weatherCode === 81 || weatherCode === 82) {
            weatherIconElement.textContent = "🌧️";
        } else if (weatherCode === 95 || weatherCode === 96 || weatherCode === 99) {
            weatherIconElement.textContent = "⛈️";
        } else {
            weatherIconElement.textContent = "🌡️";
        }


        let weatherDescription;

        if (weatherCode === 0) {
            weatherDescription = "Clear sky";
        } else if (weatherCode === 1) {
            weatherDescription = "Mainly clear";
        } else if (weatherCode === 2){
            weatherDescription = "Partly cloudy";
        } else if (weatherCode === 3){
            weatherDescription = "Overcast"; 
        } else if (weatherCode === 45 || weatherCode === 48) {
            weatherDescription = "Fog";
        } else if (weatherCode === 51 || weatherCode === 53 || weatherCode === 55) {
            weatherDescription = "Drizzle";
        } else if (weatherCode === 61 || weatherCode === 63 || weatherCode === 65) {
            weatherDescription = "Rain";
        } else if (weatherCode === 80 || weatherCode === 81 || weatherCode === 82) {
            weatherDescription = "Rain showers";
        } else if (weatherCode === 95) {
            weatherDescription = "Thunderstorm";
        } else {
            weatherDescription = "Other weather conditions";
        }

        descriptionElement.textContent = weatherDescription;

        localStorage.setItem("lastCity", city);

        errorMessage.textContent = "";

    } catch (error) {

        errorMessage.style.color = "#d93025";
        errorMessage.textContent =
            "Unable to get weather data. Check connection and try again.";

            resetWeatherDetails();
    } finally {
        //Always restore the search button
        searchButton.disabled = false;
        searchButton.textContent = "Search"; 
    }
}

const savedCity = localStorage.getItem("lastCity");

if (savedCity) {
    cityInput.value = savedCity;
    getweather(savedCity);
}