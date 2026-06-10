const API_KEY = "d64a001442b00d13200715ed7459ddb0";

// Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const themeBtn = document.getElementById("themeBtn");
const loader = document.getElementById("loader");

// Current Weather
const cityName = document.getElementById("cityName");
const country = document.getElementById("country");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");
const currentDate = document.getElementById("currentDate");
const feelsLike = document.getElementById("feelsLike");
const weatherIcon = document.getElementById("weatherIcon");

// Stats
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");
const maxTemp = document.getElementById("maxTemp");
const minTemp = document.getElementById("minTemp");

// Forecast Containers
const hourlyForecast = document.getElementById("hourlyForecast");
const forecastContainer = document.getElementById("forecastContainer");

// Loader
function showLoader() {
    loader.classList.remove("hidden");
}

function hideLoader() {
    loader.classList.add("hidden");
}

// Date Format
function formatDate() {
    const date = new Date();

    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}

// Time Format
function formatTime(unixTime) {
    const date = new Date(unixTime * 1000);

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

// Weather Background
function changeBackground(weather) {

    document.body.classList.remove(
        "sunny",
        "cloudy",
        "rainy",
        "snowy"
    );

    const condition = weather.toLowerCase();

    if (condition.includes("clear")) {
        document.body.classList.add("sunny");
    }

    else if (condition.includes("cloud")) {
        document.body.classList.add("cloudy");
    }

    else if (
        condition.includes("rain") ||
        condition.includes("drizzle")
    ) {
        document.body.classList.add("rainy");
    }

    else if (condition.includes("snow")) {
        document.body.classList.add("snowy");
    }
}

// Current Weather
async function getWeather(city) {

    try {

        showLoader();

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
        );

        if (!response.ok) {
            throw new Error("City not found");
        }

        const data = await response.json();

        updateWeatherUI(data);

        await getForecast(city);

    }

    catch (error) {
        alert(error.message);
    }

    finally {
        hideLoader();
    }
}

// Update Weather UI
function updateWeatherUI(data) {

    cityName.textContent = data.name;
    country.textContent = data.sys.country;

    temperature.textContent =
        `${Math.round(data.main.temp)}°C`;

    weatherCondition.textContent =
        data.weather[0].description;

    currentDate.textContent = formatDate();

    feelsLike.textContent =
        `Feels Like ${Math.round(data.main.feels_like)}°C`;

    humidity.textContent =
        `${data.main.humidity}%`;

    wind.textContent =
        `${data.wind.speed} km/h`;

    pressure.textContent =
        `${data.main.pressure} hPa`;

    visibility.textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;

    sunrise.textContent =
        formatTime(data.sys.sunrise);

    sunset.textContent =
        formatTime(data.sys.sunset);

    maxTemp.textContent =
        `${Math.round(data.main.temp_max)}°C`;

    minTemp.textContent =
        `${Math.round(data.main.temp_min)}°C`;

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    changeBackground(data.weather[0].main);
}

// Forecast
async function getForecast(city) {

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
        );

        const data = await response.json();

        displayHourlyForecast(data.list.slice(0, 8));

        displayFiveDayForecast(data.list);

    }

    catch (error) {
        console.log(error);
    }
}

// Hourly Forecast
function displayHourlyForecast(data) {

    hourlyForecast.innerHTML = "";

    data.forEach(item => {

        const card = document.createElement("div");

        card.className = "hour-card";

        card.innerHTML = `
            <h4>
                ${new Date(item.dt_txt)
                    .toLocaleTimeString([],{
                        hour:'2-digit',
                        minute:'2-digit'
                    })}
            </h4>

            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">

            <h4>${Math.round(item.main.temp)}°C</h4>

            <p>${item.weather[0].main}</p>
        `;

        hourlyForecast.appendChild(card);
    });
}

// 5 Day Forecast
function displayFiveDayForecast(data) {

    forecastContainer.innerHTML = "";

    const dailyData = data.filter(
        item => item.dt_txt.includes("12:00:00")
    );

    dailyData.forEach(day => {

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>
                ${new Date(day.dt_txt)
                .toLocaleDateString("en-US",{
                    weekday:"short"
                })}
            </h3>

            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">

            <h2 class="text-2xl font-bold mt-2">
                ${Math.round(day.main.temp)}°C
            </h2>

            <p>
                ${day.weather[0].main}
            </p>

            <p>
                H: ${Math.round(day.main.temp_max)}° /
                L: ${Math.round(day.main.temp_min)}°
            </p>
        `;

        forecastContainer.appendChild(card);
    });
}

// Search Button
searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city) {
        getWeather(city);
    }
});

// Enter Key Search
cityInput.addEventListener("keydown", e => {

    if (e.key === "Enter") {

        const city = cityInput.value.trim();

        if (city) {
            getWeather(city);
        }
    }
});

// Current Location
locationBtn.addEventListener("click", () => {

    navigator.geolocation.getCurrentPosition(
        async position => {

            try {

                showLoader();

                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                const response = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
                );

                const data = await response.json();

                updateWeatherUI(data);

                const forecastResponse = await fetch(
                    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
                );

                const forecastData =
                    await forecastResponse.json();

                displayHourlyForecast(
                    forecastData.list.slice(0, 8)
                );

                displayFiveDayForecast(
                    forecastData.list
                );

            }

            catch (error) {
                console.log(error);
            }

            finally {
                hideLoader();
            }

        },

        () => {
            alert("Location access denied");
        }
    );
});

// Theme Toggle
themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("light");

    if (
        document.body.classList.contains("light")
    ) {
        themeBtn.innerHTML = "☀️ Light";
    }

    else {
        themeBtn.innerHTML = "🌙 Dark";
    }
});

// Default City
getWeather("Bengaluru");