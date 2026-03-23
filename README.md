# SMT Production Dashboard (L&T ESDM)

A production-grade, vertical (portrait) SMT (Surface Mount Technology) Production Dashboard optimized for display on a 1080x1920 TV screen at an L&T ESDM manufacturing facility.

## Features

- **Vertical 1080x1920 Layout**: Specifically designed for portrait orientation factory floor TVs.
- **Top Section (30%)**: 
  - Real-time live ticking clock and shift info.
  - **Production Graph**: Chart.js bar graph tracking real-time hourly UPH against a daily target of 900 units. Bars are dynamically colored based on performance (Green = Target met, Orange = Slightly below, Red = Far below).
  - **Work Order Summary**: Displays Target, Produced, Remaining quantity, and an animated overall progress bar.
- **Bottom Section (70%)**: 
  - **Component Status Table**: High-performance, scrollable data table summarizing component usage per feeder.
  - **Dynamic Remarks**: Badges update automatically based on remaining component percentage:
    - `Component Available` (Green)
    - `Material Required` (Amber)
    - `Splicing Required` (Red)
- **Automatic Data Refresh**: The dashboard simulates a live data feed by auto-refreshing mock data every 10 seconds.
- **Theme & Fullscreen Support**: Defaults to a high-contrast Light Theme with a toggle for Dark Theme. Includes a prompt and button to easily enter Fullscreen mode.

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Charting**: [Chart.js](https://www.chartjs.org/) (via CDN)
- **Backend/Hosting**: Simple built-in Node.js HTTP Server (`server.js`) - No external npm dependencies required.

## How to Run Locally

You can run this project simply by opening `index.html` in your browser. For the best experience, host it locally using the provided server script:

1. Ensure [Node.js](https://nodejs.org/) is installed on your machine.
2. Clone this repository.
3. Open a terminal in the project directory.
4. Run the server:
   ```bash
   node server.js
   ```
5. Open your browser and navigate to `http://localhost:3010`.
6. For the best visual experience, simulate a 1080x1920 vertical display using your browser's Developer Tools (Device Toggle) or cast it to a portrait-oriented TV screen.

## Authors

Developed as an industrial use-case dashboard for SMT Production monitoring.
