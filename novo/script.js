// =========================================================
// CONFIGURAÇÃO DA API
// Cole aqui a URL da sua API (ex: "https://sua-api.com/clima")
// =========================================================
const API_URL = "https://estacaoka.onrender.com/api/v1";
const LOGIN_API_URL = ""; // Opcional: se vazio, usa `${API_URL}/login` quando API_URL estiver preenchida

// Dados de exemplo (exibidos enquanto API_URL estiver vazia)
const DADOS_EXEMPLO = {
  dayName: "MONDAY",
  date: "April 22",
  time: "10:57 AM",
  city: "ESTAÇÃO KA",
  temp: 26,
  condition: "Partly Cloudy",
  icon: "partly-cloudy",
  tempMin: 22,
  tempMax: 30,
  sunrise: "7:22 AM",
  sunset: "7:17 PM",
  humidity: 76,
  uvIndex: 7,
  windSpeed: "14-19 km/h",
  windDir: "FROM SW",
  windDeg: 225,
  forecast: [
    { day: "TUESDAY", icon: "rain", temp: 27 },
    { day: "WEDNESDAY", icon: "partly-rain", temp: 28 },
    { day: "THURSDAY", icon: "sunny", temp: 30 },
    { day: "FRIDAY", icon: "cloudy", temp: 29 },
    { day: "SATURDAY", icon: "heavy-rain", temp: 25 },
    { day: "SUNDAY", icon: "storm", temp: 23 }
  ]
};

// Ícones SVG simples que seguem automaticamente a cor do tema
const ICONS = {
  "partly-cloudy": `
    <svg viewBox="0 0 120 90">
      <circle cx="44" cy="40" r="20"/>
      <g fill="currentColor">
        <polygon points="44,8 40,16 48,16"/>
        <polygon points="20,18 26,23 22,28"/>
        <polygon points="10,40 18,36 18,44"/>
        <polygon points="20,62 22,52 28,57"/>
        <polygon points="68,18 60,22 65,28"/>
      </g>
      <path d="M48 76h46c10 0 18-8 18-18 0-9-7-17-16-18-3-12-14-21-27-21-15 0-27 12-27 27-8 2-14 9-14 17 0 10 8 13 20 13z"/>
    </svg>`,
  sunny: `
    <svg viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="14"/>
      <g fill="currentColor">
        <rect x="30" y="6" width="4" height="8" rx="2"/>
        <rect x="30" y="50" width="4" height="8" rx="2"/>
        <rect x="6" y="30" width="8" height="4" rx="2"/>
        <rect x="50" y="30" width="8" height="4" rx="2"/>
        <rect x="13" y="13" width="4" height="8" rx="2" transform="rotate(-45 15 17)"/>
        <rect x="47" y="43" width="4" height="8" rx="2" transform="rotate(-45 49 47)"/>
        <rect x="45" y="13" width="4" height="8" rx="2" transform="rotate(45 47 17)"/>
        <rect x="11" y="43" width="4" height="8" rx="2" transform="rotate(45 13 47)"/>
      </g>
    </svg>`,
  cloudy: `
    <svg viewBox="0 0 64 48">
      <path d="M16 38h32c6 0 11-5 11-11s-4-10-10-11c-2-7-8-12-16-12-9 0-16 7-16 16-5 1-9 5-9 10 0 5 4 8 8 8z"/>
    </svg>`,
  rain: `
    <svg viewBox="0 0 64 56">
      <path d="M16 34h32c6 0 11-5 11-11s-4-10-10-11c-2-7-8-12-16-12-9 0-16 7-16 16-5 1-9 5-9 10 0 5 4 8 8 8z"/>
      <circle cx="24" cy="42" r="2.2"/><circle cx="32" cy="42" r="2.2"/><circle cx="40" cy="42" r="2.2"/>
      <circle cx="28" cy="49" r="2.2"/><circle cx="36" cy="49" r="2.2"/>
    </svg>`,
  "partly-rain": `
    <svg viewBox="0 0 64 56">
      <circle cx="22" cy="20" r="10"/>
      <path d="M22 36h26c6 0 10-4 10-10s-4-9-9-10c-2-6-7-10-14-10-7 0-13 6-13 13-4 1-8 4-8 9 0 5 4 8 8 8z"/>
      <circle cx="28" cy="44" r="2.2"/><circle cx="36" cy="44" r="2.2"/><circle cx="44" cy="44" r="2.2"/>
    </svg>`,
  "heavy-rain": `
    <svg viewBox="0 0 64 56">
      <path d="M16 34h32c6 0 11-5 11-11s-4-10-10-11c-2-7-8-12-16-12-9 0-16 7-16 16-5 1-9 5-9 10 0 5 4 8 8 8z"/>
      <path d="M22 40l-4 10M30 40l-4 10M38 40l-4 10M46 40l-4 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
  storm: `
    <svg viewBox="0 0 64 56">
      <path d="M16 34h32c6 0 11-5 11-11s-4-10-10-11c-2-7-8-12-16-12-9 0-16 7-16 16-5 1-9 5-9 10 0 5 4 8 8 8z"/>
      <polygon points="34,34 25,46 31,46 28,56 41,42 34,42"/>
    </svg>`
};

// Adapte esta função caso os nomes dos campos da sua API sejam diferentes
function mapearDadosDaAPI(json) {
  return {
    dayName: json.dayName ?? DADOS_EXEMPLO.dayName,
    date: json.date ?? DADOS_EXEMPLO.date,
    time: json.time ?? DADOS_EXEMPLO.time,
    city: json.city ?? DADOS_EXEMPLO.city,
    temp: json.temp ?? DADOS_EXEMPLO.temp,
    condition: json.condition ?? DADOS_EXEMPLO.condition,
    icon: json.icon ?? "partly-cloudy",
    tempMin: json.tempMin ?? DADOS_EXEMPLO.tempMin,
    tempMax: json.tempMax ?? DADOS_EXEMPLO.tempMax,
    sunrise: json.sunrise ?? DADOS_EXEMPLO.sunrise,
    sunset: json.sunset ?? DADOS_EXEMPLO.sunset,
    humidity: json.humidity ?? DADOS_EXEMPLO.humidity,
    uvIndex: json.uvIndex ?? DADOS_EXEMPLO.uvIndex,
    windSpeed: json.windSpeed ?? DADOS_EXEMPLO.windSpeed,
    windDir: json.windDir ?? DADOS_EXEMPLO.windDir,
    windDeg: json.windDeg ?? 225,
    forecast: Array.isArray(json.forecast) ? json.forecast : DADOS_EXEMPLO.forecast
  };
}

function renderizar(dados) {
  document.getElementById("day-name").textContent = dados.dayName;
  document.getElementById("date-text").textContent = dados.date;
  document.getElementById("time-text").textContent = dados.time;
  document.getElementById("city-name").textContent = dados.city;
  document.getElementById("temperature").textContent = `${dados.temp}°C`;
  document.getElementById("condition").textContent = dados.condition;
  document.getElementById("hero-icon").innerHTML = ICONS[dados.icon] || ICONS["partly-cloudy"];

  document.getElementById("temp-min").textContent = `${dados.tempMin}°`;
  document.getElementById("temp-max").textContent = `${dados.tempMax}°`;
  document.getElementById("sunrise").textContent = dados.sunrise;
  document.getElementById("sunset").textContent = dados.sunset;
  document.getElementById("humidity").textContent = `${dados.humidity}%`;
  document.getElementById("uv-index").textContent = dados.uvIndex;

  document.getElementById("wind-speed").textContent = dados.windSpeed;
  document.getElementById("wind-dir").textContent = dados.windDir;
  document.getElementById("wind-needle").style.transform = `rotate(${dados.windDeg}deg)`;

  const list = document.getElementById("forecast-list");
  list.innerHTML = dados.forecast
    .map(
      (item) => `
      <article class="card forecast-row">
        <div class="forecast-day">${item.day}</div>
        <div class="forecast-icon">${ICONS[item.icon] || ICONS["cloudy"]}</div>
        <div class="forecast-temp">${item.temp}°</div>
      </article>`
    )
    .join("");
}

async function carregarClima() {
  if (!API_URL.trim()) {
    renderizar(DADOS_EXEMPLO);
    return;
  }

  try {
    const token = localStorage.getItem("auth_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await fetch(API_URL, { headers });
    if (!response.ok) throw new Error(`Erro HTTP: ${response.status}`);
    const json = await response.json();
    renderizar(mapearDadosDaAPI(json));
  } catch (err) {
    console.error("Falha ao conectar na API:", err);
    renderizar(DADOS_EXEMPLO);
  }
}

// Alternância entre tema escuro e claro ao clicar no botão do topo
document.getElementById("theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("theme-dark");
  document.body.classList.toggle("theme-light");
});

// Menu suspenso recolhível
const menuToggle = document.getElementById("menu-toggle");
const menuList = document.getElementById("menu-list");

if (menuToggle && menuList) {
  menuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = menuList.hasAttribute("hidden");
    if (isHidden) {
      menuList.removeAttribute("hidden");
      menuToggle.setAttribute("aria-expanded", "true");
    } else {
      menuList.setAttribute("hidden", "");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("click", () => {
    menuList.setAttribute("hidden", "");
    menuToggle.setAttribute("aria-expanded", "false");
  });

  menuList.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      menuList.setAttribute("hidden", "");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// Envio do login e senha (pronto para conectar na API)
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const usuario = document.getElementById("login-user").value.trim();
    const senha = document.getElementById("login-pass").value;
    const endpoint = LOGIN_API_URL.trim() || (API_URL.trim() ? `${API_URL.trim().replace(/\/$/, "")}/login` : "");

    if (!endpoint) {
      console.log("Login local (configure API_URL ou LOGIN_API_URL):", { usuario });
      return;
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, senha })
      });
      if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
      const data = await res.json();
      if (data.token) localStorage.setItem("auth_token", data.token);
      carregarClima();
    } catch (err) {
      console.error("Falha no login:", err);
    }
  });
}

carregarClima();