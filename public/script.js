const API_BASE_URL = "/api/weather";

const searchForm = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const locationButton = document.querySelector("#location-button");
const weatherCard = document.querySelector("#weather-card");
const loadingOverlay = document.querySelector("#loading-overlay");
const feedback = document.querySelector("#feedback");

const ui = {
  city: document.querySelector("#city-name"),
  country: document.querySelector("#country-name"),
  condition: document.querySelector("#condition-text"),
  iconWrap: document.querySelector("#weather-icon-wrap"),
  temperature: document.querySelector("#temperature"),
  feelsLike: document.querySelector("#feels-like"),
  humidity: document.querySelector("#humidity"),
  windSpeed: document.querySelector("#wind-speed"),
  range: document.querySelector("#temperature-range"),
  today: document.querySelector("#today-label"),
};

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (city) {
    getWeather(`city=${encodeURIComponent(city)}`);
  }
});

locationButton.addEventListener("click", useCurrentLocation);

/**
 * Fetch current weather data from the backend /api/weather endpoint
 * using either a city name or latitude/longitude coordinates.
 */
async function getWeather(query) {
  setLoading(true);
  clearError();

  try {
    const response = await fetch(`${API_BASE_URL}?${query}`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      if (errorData && errorData.error) {
        throw new Error(errorData.error);
      }
      if (response.status === 404) {
        throw new Error("We couldn't find that place. Check the spelling and try again.");
      }
      if (response.status === 400) {
        throw new Error("Please enter a valid city name and try again.");
      }
      throw new Error("Weather data is temporarily unavailable. Please try again.");
    }

    const weather = await response.json();
    updateWeather(weather);
  } catch (error) {
    showError(
      error instanceof TypeError
        ? "Couldn't connect to the weather service. Check your internet connection and try again."
        : error.message
    );
  } finally {
    setLoading(false);
  }
}

function useCurrentLocation() {
  clearError();

  if (!navigator.geolocation) {
    showError("Location access isn't supported by this browser. Search for a city instead.");
    return;
  }

  setLoading(true);
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      getWeather(
        `lat=${encodeURIComponent(coords.latitude)}&lon=${encodeURIComponent(coords.longitude)}`
      );
    },
    (error) => {
      setLoading(false);
      if (error.code === error.PERMISSION_DENIED) {
        showError("Location permission was denied. Allow access or search for a city.");
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        showError("Your location couldn't be determined. Try searching for a city.");
      } else {
        showError("Location lookup took too long. Please try again.");
      }
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
}

function updateWeather(weather) {
  const current = weather.main;
  const condition = weather.weather[0];
  const countryName = getCountryName(weather.sys.country);

  ui.city.textContent = weather.name;
  ui.country.textContent = countryName
    ? `${countryName} · ${weather.coord.lat.toFixed(2)}°, ${weather.coord.lon.toFixed(2)}°`
    : `${weather.coord.lat.toFixed(2)}°, ${weather.coord.lon.toFixed(2)}°`;
  ui.condition.textContent = condition.description;
  ui.temperature.innerHTML = `${Math.round(current.temp)}<span>°C</span>`;
  ui.feelsLike.textContent = `${Math.round(current.feels_like)}°C`;
  ui.humidity.innerHTML = `${current.humidity}<small>%</small>`;
  ui.windSpeed.innerHTML = `${formatNumber(weather.wind.speed)}<small> m/s</small>`;
  ui.range.textContent = `${Math.round(current.temp_max)}° / ${Math.round(current.temp_min)}°`;
  ui.today.textContent = `CURRENT WEATHER · ${getLocalDate(weather.dt, weather.timezone)}`;

  const icon = document.createElement("img");
  icon.src = `https://openweathermap.org/img/wn/${condition.icon}@2x.png`;
  icon.alt = "";
  icon.width = 84;
  icon.height = 84;
  ui.iconWrap.replaceChildren(icon);
}

function getCountryName(countryCode) {
  if (!countryCode) {
    return "";
  }

  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(countryCode) || countryCode;
  } catch {
    return countryCode;
  }
}

function getLocalDate(timestamp, timezoneOffset) {
  const localTime = new Date((timestamp + timezoneOffset) * 1000);
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(localTime).toUpperCase();
}

function formatNumber(value) {
  return Number.isInteger(value) ? value : value.toFixed(1);
}

function setLoading(isLoading) {
  loadingOverlay.hidden = !isLoading;
  weatherCard.setAttribute("aria-busy", String(isLoading));
  locationButton.disabled = isLoading;
  searchForm.querySelector(".search-button").disabled = isLoading;
}

function showError(message) {
  feedback.textContent = message;
}

function clearError() {
  feedback.textContent = "";
}
