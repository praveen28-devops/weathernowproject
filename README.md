🌤 Weather Now

Weather Now is a simple web application that allows users to check the current weather conditions for any city using the Open-Meteo API.

This project was built as part of a take-home coding challenge to demonstrate skills in React, Tailwind CSS, API data fetching, and state management.

📌 Features

🌍 Search weather conditions by city name

🌡 Displays temperature, weather description, wind speed, and humidity

📱 Fully responsive design (mobile & desktop)

⚠️ Error handling for invalid city names or network issues

🎨 Clean, user-friendly UI with Tailwind CSS

🛠 Tech Stack

Framework: React

Styling: Tailwind CSS

API: Open-Meteo API

State Management: React’s built-in state (useState, useEffect)

Deployment: CodeSandbox / StackBlitz

🚀 Getting Started
1️⃣ Clone the Repository
git clone https://github.com/your-username/weather-now.git
cd weather-now

2️⃣ Install Dependencies
npm install

3️⃣ Start Development Server
npm run dev

4️⃣ Open in Browser

Visit:

http://localhost:3000

🔑 API Usage

This project uses Open-Meteo API which does not require authentication.
Example endpoint:

https://api.open-meteo.com/v1/forecast?latitude=35&longitude=139&current_weather=true


The application converts the city name into coordinates using Geocoding API (Open-Meteo provides free geocoding).