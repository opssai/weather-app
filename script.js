const WMO_WEATHER_CODES = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow fall",
  73: "Moderate snow fall",
  75: "Heavy snow fall",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};

function setStatus(container, message) {
  container.textContent = message;
}

function appendLine(container, tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  container.appendChild(el);
}

async function getWeather() {
  const cityInput = document.getElementById("cityInput");
  const resultDiv = document.getElementById("weatherResult");
  const city = cityInput.value.trim();

  if (!city) {
    setStatus(resultDiv, "Please enter a city name.");
    return;
  }

  setStatus(resultDiv, "Loading weather...");

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) {
      throw new Error("Geocoding request failed");
    }
    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      setStatus(resultDiv, "City not found. Try again!");
      return;
    }

    const location = geoData.results[0];
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(location.latitude)}&longitude=${encodeURIComponent(location.longitude)}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=ms`;
    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) {
      throw new Error("Weather request failed");
    }
    const weatherData = await weatherResponse.json();
    const current = weatherData.current;

    const place = [location.name, location.country_code || location.country]
      .filter(Boolean)
      .join(", ");
    const condition = WMO_WEATHER_CODES[current.weather_code] || "Current conditions";

    resultDiv.textContent = "";
    appendLine(resultDiv, "h2", place);
    appendLine(resultDiv, "h3", condition);
    appendLine(resultDiv, "p", `🌡️ Temperature: ${current.temperature_2m}°C`);
    appendLine(resultDiv, "p", `💧 Humidity: ${current.relative_humidity_2m}%`);
    appendLine(resultDiv, "p", `🌬️ Wind Speed: ${current.wind_speed_10m} m/s`);
  } catch (error) {
    setStatus(resultDiv, "Error fetching weather data. Please try again.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const cityInput = document.getElementById("cityInput");
  if (cityInput) {
    cityInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        getWeather();
      }
    });
  }
});