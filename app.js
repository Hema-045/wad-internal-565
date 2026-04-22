const apiKey = "c4b0fe4c3aafee19372eb4e49d1d91d2";

let chartInstance = null;

const getWeather = async (city) => {
  try {
    setStatus("Loading...");

    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.cod !== "200") {
      throw new Error(data.message);
    }

    setStatus("");
    processWeatherData(data, displayWeather); // Callback

  } catch (error) {
    setStatus(error.message);
  }
};

const processWeatherData = (data, callback) => {
  const temps = data.list.slice(0, 8).map(item => item.main.temp);
  const labels = data.list.slice(0, 8).map(item => item.dt_txt);

  callback(temps, labels);
};

const displayWeather = (temps, labels) => {
  document.getElementById("result").innerText = "Temperature Forecast (Next Hours)";

  const ctx = document.getElementById("weatherChart").getContext("2d");

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
  type: "line",
  data: {
    labels: labels,
    datasets: [{
      label: "Temperature (°C)",
      data: temps,
      borderWidth: 2,
      tension: 0.3
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        ticks: {
          callback: function(value) {
            return value + "°C";
          }
        }
      }
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: function(context) {
            return context.raw + "°C";
          }
        }
      }
    }
  }
});
};
const fetchWeatherWithPromise = (city) => {
  return new Promise((resolve, reject) => {
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`)
      .then(res => res.json())
      .then(data => resolve(data))
      .catch(err => reject(err));
  });
};
const setStatus = (msg) => {
  document.getElementById("status").innerText = msg;
};
document.getElementById("btn").addEventListener("click", () => {
  const city = document.getElementById("city").value.trim();

  if (!city) {
    setStatus("Please enter a city name");
    return;
  }
  getWeather(city);

  fetchWeatherWithPromise(city)
    .then(data => console.log("Promise Example:", data))
    .catch(err => console.log(err));
});