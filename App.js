import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Platform
} from "react-native";
import { useState, useRef, useEffect, useMemo } from "react";
import LottieView from "lottie-react-native";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [unit, setUnit] = useState("C");

  const lottieRef = useRef(null);

  const API_KEY = "e43392522cc4edb08e81c6f9373f98e2";

  // 🔁 FIXED: RELIABLE LOTTIE PLAYBACK
  useEffect(() => {
    if (lottieRef.current && weather) {
      // Reset and play with a small delay
      setTimeout(() => {
        lottieRef.current?.reset();
        lottieRef.current?.play();
      }, 50);
    }
  }, [weather]);

  // 🌡️ TEMP CONVERSION
  const convertTemp = (temp) =>
    unit === "C" ? Math.round(temp) : Math.round((temp * 9) / 5 + 32);

  // 🌦️ EMOJI FOR FORECAST
  const getEmoji = (condition) => {
    switch (condition) {
      case "Thunderstorm":
        return "⛈️";
      case "Rain":
      case "Drizzle":
        return "🌧️";
      case "Snow":
        return "❄️";
      case "Clouds":
        return "☁️";
      case "Clear":
        return "☀️";
      default:
        return "🌤️";
    }
  };

  // 🌦️ FETCH CURRENT WEATHER
  const getWeather = async () => {
    if (!city) {
      setError("Please enter a city name");
      return;
    }

    try {
      setError("");
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
      );
      const data = await res.json();

      if (data.cod !== 200) {
        setError("City not found");
        setWeather(null);
        setForecast([]);
      } else {
        setWeather(data);
        getForecast(data.coord.lat, data.coord.lon);
      }
    } catch {
      setError("Network error");
    }
  };

  // 🔮 FETCH NEXT 3 DAYS FORECAST
  const getForecast = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
      );
      const data = await res.json();

      const next3Days = [];
      for (let i = 1; i <= 3; i++) {
        const item = data.list[i * 8];
        if (item) next3Days.push(item);
      }

      setForecast(next3Days);
    } catch {
      setForecast([]);
    }
  };

  // 🌍 FIXED: CORRECT CLIMATE UI LOGIC WITH PROPER PRIORITY AND CORRECT FILE PATHS
  const climateUI = useMemo(() => {
    if (!weather) return null;

    const temp = weather.main.temp;
    const condition = weather.weather[0].main;

    // ✅ FIXED: Thunderstorm first (highest priority) with correct file name
    if (condition === "Thunderstorm") {
      return {
        label: "Thunderstorm ⛈️",
        animation: require("./assets/animations/thunder.json"), // Changed to thunder.json
        bg: darkMode ? "#020617" : "#9CA3AF"
      };
    }

    // ✅ FIXED: Snow second priority with correct file name
    if (temp <= 5 || condition === "Snow") {
      return {
        label: "Snowy ❄️",
        animation: require("./assets/animations/snow.json"), // Changed to snow.json
        bg: darkMode ? "#020617" : "#E0F2FE"
      };
    }

    // ✅ FIXED: Rain third priority (with condition check)
    if ((temp >= 10 && temp <= 28) || condition === "Rain" || condition === "Drizzle") {
      return {
        label: "Rainy 🌧️",
        animation: require("./assets/animations/rain.json"), // Changed to rain.json
        bg: darkMode ? "#020617" : "#CBD5E1"
      };
    }

    // ✅ FIXED: Clouds fourth priority with correct file name
    if ((temp >= 15 && temp <= 30) || condition === "Clouds") {
      return {
        label: "Cloudy ☁️",
        animation: require("./assets/animations/cloudy.json"), // Changed to cloudy.json
        bg: darkMode ? "#0F172A" : "#E5E7EB"
      };
    }

    // Default to Sunny with correct file name
    return {
      label: "Sunny ☀️",
      animation: require("./assets/animations/sunny.json"), // Changed to sunny.json
      bg: darkMode ? "#7C2D12" : "#FED7AA"
    };
  }, [weather, darkMode]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: climateUI
            ? climateUI.bg
            : darkMode
            ? "#020617"
            : "#E6F0FF"
        }
      ]}
    >
      {/* 🌙 DARK MODE */}
      <View style={styles.switchRow}>
        <Text style={{ color: darkMode ? "#FFF" : "#000" }}>
          {darkMode ? "Dark" : "Light"}
        </Text>
        <Switch value={darkMode} onValueChange={setDarkMode} />
      </View>

      {/* 🌡️ UNIT TOGGLE */}
      <TouchableOpacity
        style={styles.unitToggle}
        onPress={() => setUnit(unit === "C" ? "F" : "C")}
      >
        <Text style={{ color: "#FFF", fontWeight: "600" }}>
          °{unit === "C" ? "F" : "C"}
        </Text>
      </TouchableOpacity>

      {/* 🏙️ TITLE */}
      <Text style={[styles.title, { color: darkMode ? "#FFF" : "#1E3A8A" }]}>
        Weather App
      </Text>

      {/* 🔍 INPUT */}
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: darkMode ? "#1E293B" : "#FFF",
            color: darkMode ? "#FFF" : "#000"
          }
        ]}
        placeholder="Enter city name"
        placeholderTextColor="#64748B"
        value={city}
        onChangeText={setCity}
      />

      {/* 🔘 BUTTON */}
      <TouchableOpacity style={styles.button} onPress={getWeather}>
        <Text style={styles.buttonText}>Check Weather</Text>
      </TouchableOpacity>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* 🎴 CURRENT WEATHER CARD */}
      {weather && climateUI && (
        <View
          style={[
            styles.card,
            { backgroundColor: darkMode ? "#1E293B" : "#FFF" }
          ]}
        >
          <Text style={[styles.city, { color: darkMode ? "#FFF" : "#0F172A" }]}>
            {weather.name}
          </Text>

          <Text style={styles.temp}>
            {convertTemp(weather.main.temp)}°{unit}
          </Text>

          {/* ✅ FIXED: ANIMATED LOTTIE (NOW PLAYS PROPERLY) */}
          <LottieView
            ref={lottieRef}
            source={climateUI.animation}
            loop={true}
            autoPlay={false}
            speed={1}
            resizeMode="contain"
            style={{ width: 160, height: 160 }}
            hardwareAccelerationAndroid={true}
            onAnimationFinish={() => {
              // Restart animation when it finishes
              lottieRef.current?.reset();
              lottieRef.current?.play();
            }}
          />

          <Text
            style={[
              styles.condition,
              { color: darkMode ? "#CBD5E1" : "#475569" }
            ]}
          >
            {climateUI.label}
          </Text>
        </View>
      )}

      {/* 🔮 NEXT 3 DAYS FORECAST */}
      {forecast.length > 0 && (
        <View style={{ marginTop: 25 }}>
          <Text
            style={{
              textAlign: "center",
              fontSize: 18,
              fontWeight: "600",
              marginBottom: 10,
              color: darkMode ? "#FFF" : "#1E293B"
            }}
          >
            Next 3 Days Forecast
          </Text>

          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            {forecast.map((day, index) => {
              const date = new Date(day.dt * 1000);
              const dayName = date.toLocaleDateString("en-US", {
                weekday: "short"
              });

              return (
                <View
                  key={index}
                  style={{
                    backgroundColor: darkMode ? "#1E293B" : "#FFF",
                    padding: 12,
                    borderRadius: 15,
                    alignItems: "center",
                    width: "30%"
                  }}
                >
                  <Text style={{ color: darkMode ? "#FFF" : "#000" }}>
                    {dayName}
                  </Text>

                  <Text style={{ fontSize: 22 }}>
                    {getEmoji(day.weather[0].main)}
                  </Text>

                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "bold",
                      color: "#2563EB",
                      marginVertical: 6
                    }}
                  >
                    {convertTemp(day.main.temp)}°{unit}
                  </Text>

                  <Text style={{ color: darkMode ? "#CBD5E1" : "#475569" }}>
                    {day.weather[0].main}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center"
  },
  switchRow: {
    position: "absolute",
    top: 50,
    right: 20,
    flexDirection: "row",
    alignItems: "center"
  },
  unitToggle: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "#2563EB",
    padding: 10,
    borderRadius: 20
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20
  },
  input: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 15
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 12,
    alignItems: "center"
  },
  buttonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "600"
  },
  error: {
    color: "red",
    textAlign: "center",
    marginTop: 10
  },
  card: {
    marginTop: 30,
    padding: 25,
    borderRadius: 20,
    alignItems: "center"
  },
  city: {
    fontSize: 26,
    fontWeight: "bold"
  },
  temp: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#2563EB",
    marginBottom: 10
  },
  condition: {
    fontSize: 18,
    marginTop: 10
  }
});