import { useState } from "react";
import axios from "axios";
import SearchBar from "./components/SearchBar";
import WeatherCard from "./components/WeatherCard";
import video from "./video.mp4";

function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_KEY = import.meta.env.VITE_API_KEY;
  const API_URL = `https://api.openweathermap.org/data/2.5/weather`;

  const fetchWeather = async (city) => {
    setLoading(true);
    setError("");
    try {
      const url = `${API_URL}?q=${city}&units=metric&appid=${API_KEY}`;
      const response = await axios.get(url);
      console.log(response.data);
      setWeather(response.data);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setError("City not found. Please try again.");
      } else {
        setError("An error occurred. Please try again later.");
      }
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Use My Location
  const fetchWeatherByLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      setError("");
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const url = `${API_URL}?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`;
            const response = await axios.get(url);
            console.log(response.data);
            setWeather(response.data);
          } catch (err) {
            setError("Failed to fetch weather for your location.");
          } finally {
            setLoading(false);
          }
        },
        () => {
          setError("Location access denied. Please enable location services.");
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  };

  const getBackgroundVideo = () => {
    if (!weather) return video; // default video (already working)

    const condition = weather.weather[0].main.toLowerCase();

    if (condition.includes("cloud")) return "/videos/cloudy.mp4";
    if (condition.includes("rain") || condition.includes("drizzle"))
      return "/videos/rain.mp4";
    if (condition.includes("clear")) return "/videos/sunny.mp4";
    if (
      condition.includes("snow") ||
      condition.includes("mist") ||
      condition.includes("fog") ||
      condition.includes("haze") ||
      condition.includes("ice")
    )
      return "/videos/snow.mp4";
    if (condition.includes("storm") || condition.includes("thunder"))
      return "/videos/storm.mp4";

    return video;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-blue-100 relative overflow-hidden">
      <video
        key={getBackgroundVideo()}
        className="absolute top-0 left-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out"
        autoPlay
        loop
        muted
      >
        <source src={getBackgroundVideo()} type="video/mp4" />
      </video>

      <div className="absolute top-0 left-0 w-full h-full bg-black/20 z-1"></div>
      <div className="bg-black/70 text-white rounded-lg shadow-lg p-8 max-w-md w-full z-10">
        <h1 className="text-3xl font-bold text-center mb-6">Weather App</h1>

        <SearchBar fetchWeather={fetchWeather} />

        {/* ✅ Simple blue "Use My Location" button */}
        <div className="flex justify-center mt-3">
          <button
            onClick={fetchWeatherByLocation}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Use My Location
          </button>
        </div>

        {loading && <p className="text-center mt-4">Loading...</p>}
        {error && <p className="text-red-500 text-center mt-4">{error}</p>}
        {weather && <WeatherCard weather={weather} />}
      </div>
    </div>
  );
}

export default App;
