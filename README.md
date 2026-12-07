# TXON Task 04 — Atmos Weather App

A responsive weather dashboard built with HTML, CSS, and vanilla JavaScript. Atmos displays current conditions from OpenWeatherMap, supports city search and browser location, and presents the forecast in a glass-inspired dark interface.

## Features

- Search current weather by city name or press **Enter** to submit.
- View temperature, feels-like temperature, humidity, wind speed, and daily high/low in metric units.
- See the city, country, local date, weather description, and condition icon.
- Use the browser's current location with the Geolocation API.
- Get loading feedback and clear messages for invalid cities, network errors, and API-key issues.
- Responsive layouts, keyboard focus states, and reduced-motion support.

## Project files

- `index.html` — accessible page structure and dashboard elements.
- `style.css` — responsive visual design, glass effects, and loading animation.
- `script.js` — API requests, geolocation, error handling, and dashboard updates.
- `README.md` — setup, API configuration, and deployment instructions.

## Get and configure an API key

1. Create a free account at [OpenWeatherMap](https://openweathermap.org/) and create an API key from your account's API keys page.
2. Open `script.js` and replace `YOUR_OPENWEATHERMAP_API_KEY` with your key:

   ```js
   const API_KEY = "paste-your-key-here";
   ```

3. Save the file and reload the app. A newly issued key may take a little time to become active.

The placeholder is intentional; this project does not include a real key. **Do not commit a real API key to a public GitHub repository.** A key placed in browser JavaScript is visible to visitors, so for a production deployment use a small server-side proxy or serverless function and keep the key in that service's environment variables. You can also restrict the key in your OpenWeatherMap account where available.

## Run locally

Geolocation is restricted by browsers to secure contexts (HTTPS or localhost). Run a local static web server rather than opening the page directly as a `file://` URL. For example, with Python installed:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser. Alternatively, use the VS Code **Live Server** extension.

## How it works

### OpenWeatherMap API

The app calls the Current Weather endpoint:

```text
https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}&units=metric
```

For browser location it uses latitude and longitude instead of a city query:

```text
https://api.openweathermap.org/data/2.5/weather?lat={latitude}&lon={longitude}&appid={API_KEY}&units=metric
```

The `units=metric` parameter returns temperatures in Celsius and wind speed in meters per second. The API response contains the location, country code, conditions, and measurements that the dashboard displays.

### Fetch API and async/await

`getWeather()` uses `fetch()` to send an HTTP request to OpenWeatherMap. Since the request takes time, the function is marked `async` and uses `await` to wait for the response and its JSON body without blocking the page. A `try/catch/finally` block reports request errors and always hides the loading indicator when the request finishes. The returned data is passed to `updateWeather()` to update the page with DOM manipulation.

The location button first asks the browser for permission using `navigator.geolocation.getCurrentPosition()`. Once coordinates are available, it calls the same weather-loading function with latitude and longitude.

## Deploy

This is a static site and can be deployed to GitHub Pages, Netlify, or Vercel:

1. Push `index.html`, `style.css`, `script.js`, and `README.md` to your repository.
2. Configure hosting to serve the project folder (for GitHub Pages, select the branch and folder in **Settings → Pages**).
3. For a portfolio/public site, keep the API key out of client-side source. Create a serverless endpoint that stores the key as an environment variable, then have the browser request weather data through that endpoint. Configure allowed origins and API usage limits as appropriate.
4. Open the deployed HTTPS URL and test both city search and location permission.

For a private local demo, you can use the JavaScript placeholder configuration described above. Do not push your personal key to GitHub.
