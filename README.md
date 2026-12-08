# TXON Task 04 — Atmos Weather App

A responsive weather dashboard built with HTML, CSS, vanilla JavaScript, and a Node.js + Express backend. Atmos displays current conditions from OpenWeatherMap, supports city search and browser geolocation, and keeps your API key secure on the server.

## Features

- Search current weather by city name or press **Enter** to submit.
- View temperature, feels-like temperature, humidity, wind speed, and daily high/low in metric units.
- See the city, country, local date, weather description, and condition icon.
- Use the browser's current location with the Geolocation API.
- Secure backend proxy (`GET /api/weather`) so the OpenWeatherMap API key is never exposed in browser JavaScript.
- Loading feedback and clear messages for invalid cities, network errors, and configuration issues.
- Responsive layouts, keyboard focus states, and reduced-motion support.

## Project structure

```text
TXON_Task_4/
├── public/
│   ├── index.html   # Accessible page structure and dashboard elements
│   ├── style.css    # Responsive visual design, glass effects, and animations
│   └── script.js    # Frontend requests to /api/weather, geolocation, and DOM updates
├── server.js        # Express server serving static files and /api/weather proxy
├── package.json     # Node dependencies and start script
├── .env             # Local environment variables (gitignored, never commit)
├── .env.example     # Template showing required environment variables
├── .gitignore       # Excludes .env, node_modules/, config.js, and system files
└── README.md        # Setup, API, and deployment instructions
```

## Setup and run locally

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- An [OpenWeatherMap](https://openweathermap.org/) API key

### Installation

1. Clone the repository and enter the project folder:

   ```bash
   git clone <your-repo-url>
   cd TXON_Task_4
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your `.env` file from `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Open `.env` and replace `your_api_key_here` with your real OpenWeatherMap API key:

   ```env
   OPENWEATHER_API_KEY=your_real_api_key
   ```

4. Start the server:

   ```bash
   npm start
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Backend API

### `GET /api/weather`

Fetches current weather in metric units from OpenWeatherMap using `process.env.OPENWEATHER_API_KEY` on the server.

- **By city:** `GET /api/weather?city=Meerut`
- **By coordinates:** `GET /api/weather?lat=28.98&lon=77.71`

Returns `200 OK` with weather JSON, or appropriate `4xx`/`5xx` JSON error responses for invalid inputs, unknown cities, missing API keys, and upstream or network failures.

## Security notes

- `.env`, `node_modules/`, and `config.js` are listed in `.gitignore` and must never be committed to GitHub.
- `.env.example` is committed so collaborators and deployment setups know which environment variables are required.
- All OpenWeatherMap requests run through `server.js`; no API key is present in `public/` or returned in API responses.

## Deployment

You can deploy this Node.js + Express app to platforms such as **Render**, **Railway**, **Fly.io**, or a VPS:

1. Push your repository to GitHub (verify `git status` does not include `.env` or `node_modules/`).
2. Connect the repository to your hosting provider.
3. Set the build command to `npm install` and start command to `npm start`.
4. Add `OPENWEATHER_API_KEY` in the platform's **Environment Variables** settings.
5. Open your deployed HTTPS URL and test both city search and current location.
