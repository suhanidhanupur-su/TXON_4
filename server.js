require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const REQUEST_TIMEOUT_MS = 10000;

const PLACEHOLDER_KEYS = new Set([
  "",
  "your_api_key_here",
  "YOUR_OPENWEATHERMAP_API_KEY",
]);

app.disable("x-powered-by");
app.use(express.static(path.join(__dirname, "public")));

/**
 * Validate query parameters and build the OpenWeatherMap API URL.
 * Supports ?city=<name> and ?lat=<number>&lon=<number>.
 */
function buildWeatherUrl(query, apiKey) {
  const params = new URLSearchParams({
    appid: apiKey,
    units: "metric",
  });

  if (typeof query.city === "string") {
    const city = query.city.trim();
    if (!city || city.length > 120) {
      return { error: "Please provide a valid city name." };
    }
    params.set("q", city);
    return { url: `${OPENWEATHER_BASE_URL}?${params.toString()}` };
  }

  if (query.lat !== undefined || query.lon !== undefined) {
    const lat = Number(query.lat);
    const lon = Number(query.lon);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return { error: "Please provide valid latitude and longitude values." };
    }

    params.set("lat", String(lat));
    params.set("lon", String(lon));
    return { url: `${OPENWEATHER_BASE_URL}?${params.toString()}` };
  }

  return { error: "Please provide a city query parameter, e.g. /api/weather?city=Meerut." };
}

/**
 * Map non-OK OpenWeatherMap status codes to safe client-facing responses
 * without ever exposing the server API key.
 */
function mapUpstreamError(status) {
  if (status === 404) {
    return {
      status: 404,
      message: "We couldn't find that place. Check the spelling and try again.",
    };
  }
  if (status === 400) {
    return {
      status: 400,
      message: "Invalid location query. Please check the city name and try again.",
    };
  }
  if (status === 401) {
    return {
      status: 502,
      message: "Weather service authentication failed. Check the server API key configuration.",
    };
  }
  if (status === 429) {
    return {
      status: 429,
      message: "Weather service rate limit reached. Please wait a moment and try again.",
    };
  }
  return {
    status: 502,
    message: "Weather data is temporarily unavailable. Please try again.",
  };
}

app.get("/api/weather", async (req, res) => {
  const apiKey = (process.env.OPENWEATHER_API_KEY || "").trim();

  if (PLACEHOLDER_KEYS.has(apiKey)) {
    return res.status(500).json({
      error: "Server configuration error: OPENWEATHER_API_KEY is missing.",
    });
  }

  const target = buildWeatherUrl(req.query, apiKey);
  if (target.error) {
    return res.status(400).json({ error: target.error });
  }

  try {
    const upstreamResponse = await fetch(target.url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!upstreamResponse.ok) {
      const mapped = mapUpstreamError(upstreamResponse.status);
      return res.status(mapped.status).json({ error: mapped.message });
    }

    const data = await upstreamResponse.json();

    if (!data || !data.main || !Array.isArray(data.weather) || data.weather.length === 0) {
      return res.status(502).json({
        error: "Received an incomplete response from the weather service.",
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    if (error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      return res.status(504).json({
        error: "The weather service took too long to respond. Please try again.",
      });
    }

    console.error("Weather API request failed:", error ? error.name || "NetworkError" : "Unknown");
    return res.status(503).json({
      error: "Unable to reach the weather service right now. Please check your connection and try again.",
    });
  }
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Atmos server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
