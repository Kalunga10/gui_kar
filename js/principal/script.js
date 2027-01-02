// =========================================================
// DADOS LOCAIS DE FALLBACK (OFFLINE / SEM API CONFIGURADA)
// =========================================================
const CATALOGO_LOCAL = {
  "centro-oeste": {
    "ESTAÇÃO KA": {
      "2026-12-30": {
        dayName: "QUARTA-FEIRA",
        date: "30/12/2026",
        time: "14:15",
        city: "ESTAÇÃO KA",
        tempMedia: 26.0,
        condition: "Parcialmente nublado",
        icon: "partly-cloudy",
        tempMin: 22.0,
        tempMax: 30.0,
        umidInst: 76,
        umidMax: 88,
        umidMin: 55,
        chuvaMm: 0.0,
        chuvaHoraMm: 0.0,
        windSpeed: "14 km/h",
        windDir: "DE SO",
        windDeg: 225,
        raw: {
          codigo: "A001",
          estacao: "ESTAÇÃO KA",
          data_brt: "30/12/2026",
          hora_brt: "14:15",
          temp_inst_c: "26.0",
          temp_max_c: "30.0",
          temp_min_c: "22.0",
          umid_inst_pct: "76",
          umid_max_pct: "88",
          umid_min_pct: "55",
          pto_orvalho_inst_c: "21.0",
          pto_orvalho_max_c: "22.5",
          pto_orvalho_min_c: "19.0",
          pressao_inst_hpa: "1012.4",
          pressao_max_hpa: "1014.0",
          pressao_min_hpa: "1010.8",
          vento_vel_ms: "3.9",
          vento_dir_graus: "225",
          vento_raj_ms: "6.2",
          radiacao_kj_m2: "1840.5",
          chuva_mm: "0.0"
        },
        forecast: [
          { day: "QUINTA (31/12)", icon: "sunny", tempMedia: 28.4, urMedia: 68, chuvaMedia: 0.0 },
          { day: "SEXTA (01/01)", icon: "cloudy", tempMedia: 26.1, urMedia: 74, chuvaMedia: 1.2 },
          { day: "SÁBADO (02/01)", icon: "heavy-rain", tempMedia: 23.5, urMedia: 86, chuvaMedia: 8.5 },
          { day: "DOMINGO (03/01)", icon: "storm", tempMedia: 22.8, urMedia: 90, chuvaMedia: 12.0 },
          { day: "SEGUNDA (04/01)", icon: "rain", tempMedia: 24.2, urMedia: 82, chuvaMedia: 3.4 },
          { day: "TERÇA (05/01)", icon: "partly-rain", tempMedia: 25.6, urMedia: 78, chuvaMedia: 1.8 }
        ]
      }
    },
    "ESTAÇÃO KB": {
      "2026-12-30": {
        dayName: "QUARTA-FEIRA",
        date: "30/12/2026",
        time: "14:15",
        city: "ESTAÇÃO KB",
        tempMedia: 24.2,
        condition: "Chuva leve",
        icon: "rain",
        tempMin: 19.5,
        tempMax: 27.1,
        umidInst: 85,
        umidMax: 94,
        umidMin: 71,
        chuvaMm: 2.4,
        chuvaHoraMm: 2.4,
        windSpeed: "19 km/h",
        windDir: "DE SE",
        windDeg: 135,
        raw: {
          codigo: "A002",
          estacao: "ESTAÇÃO KB",
          data_brt: "30/12/2026",
          hora_brt: "14:15",
          temp_inst_c: "24.2",
          temp_max_c: "27.1",
          temp_min_c: "19.5",
          umid_inst_pct: "85",
          umid_max_pct: "94",
          umid_min_pct: "71",
          pto_orvalho_inst_c: "21.4",
          pto_orvalho_max_c: "22.8",
          pto_orvalho_min_c: "19.8",
          pressao_inst_hpa: "1010.2",
          pressao_max_hpa: "1011.8",
          pressao_min_hpa: "1009.0",
          vento_vel_ms: "5.3",
          vento_dir_graus: "135",
          vento_raj_ms: "8.9",
          radiacao_kj_m2: "920.0",
          chuva_mm: "2.4"
        },
        forecast: [
          { day: "QUINTA (31/12)", icon: "partly-rain", tempMedia: 25.0, urMedia: 80, chuvaMedia: 1.5 },
          { day: "SEXTA (01/01)", icon: "cloudy", tempMedia: 26.4, urMedia: 72, chuvaMedia: 0.4 },
          { day: "SÁBADO (02/01)", icon: "sunny", tempMedia: 28.9, urMedia: 63, chuvaMedia: 0.0 },
          { day: "DOMINGO (03/01)", icon: "partly-cloudy", tempMedia: 27.7, urMedia: 67, chuvaMedia: 0.2 },
          { day: "SEGUNDA (04/01)", icon: "rain", tempMedia: 24.8, urMedia: 83, chuvaMedia: 4.1 },
          { day: "TERÇA (05/01)", icon: "storm", tempMedia: 23.1, urMedia: 89, chuvaMedia: 9.6 }
        ]
      }
    }
  },
  sudeste: {
    "ESTAÇÃO KC": {
      "2026-12-30": {
        dayName: "QUARTA-FEIRA",
        date: "30/12/2026",
        time: "14:15",
        city: "ESTAÇÃO KC",
        tempMedia: 29.3,
        condition: "Parcialmente nublado",
        icon: "sunny",
        tempMin: 23.0,
        tempMax: 33.4,
        umidInst: 62,
        umidMax: 79,
        umidMin: 44,
        chuvaMm: 0.0,
        chuvaHoraMm: 0.0,
        windSpeed: "15 km/h",
        windDir: "DE NO",
        windDeg: 315,
        raw: {
          codigo: "A501",
          estacao: "ESTAÇÃO KC",
          data_brt: "30/12/2026",
          hora_brt: "14:15",
          temp_inst_c: "29.3",
          temp_max_c: "33.4",
          temp_min_c: "23.0",
          umid_inst_pct: "62",
          umid_max_pct: "79",
          umid_min_pct: "44",
          pto_orvalho_inst_c: "20.2",
          pto_orvalho_max_c: "21.9",
          pto_orvalho_min_c: "17.8",
          pressao_inst_hpa: "1014.1",
          pressao_max_hpa: "1015.5",
          pressao_min_hpa: "1012.7",
          vento_vel_ms: "4.2",
          vento_dir_graus: "315",
          vento_raj_ms: "7.1",
          radiacao_kj_m2: "2410.8",
          chuva_mm: "0.0"
        },
        forecast: [
          { day: "QUINTA (31/12)", icon: "cloudy", tempMedia: 27.8, urMedia: 70, chuvaMedia: 0.5 },
          { day: "SEXTA (01/01)", icon: "rain", tempMedia: 25.2, urMedia: 81, chuvaMedia: 3.8 },
          { day: "SÁBADO (02/01)", icon: "storm", tempMedia: 24.0, urMedia: 87, chuvaMedia: 10.2 },
          { day: "DOMINGO (03/01)", icon: "partly-rain", tempMedia: 26.5, urMedia: 75, chuvaMedia: 1.1 },
          { day: "SEGUNDA (04/01)", icon: "sunny", tempMedia: 29.8, urMedia: 60, chuvaMedia: 0.0 },
          { day: "TERÇA (05/01)", icon: "sunny", tempMedia: 30.6, urMedia: 58, chuvaMedia: 0.0 }
        ]
      }
    }
  }
};

const ESTADOS_POR_REGIAO = {
  "centro-oeste": ["DF", "GO", "MT", "MS"],
  sudeste: ["ES", "MG", "RJ", "SP"],
  sul: ["PR", "RS", "SC"],
  nordeste: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"],
  norte: ["AC", "AP", "AM", "PA", "RO", "RR", "TO"]
};

const TODOS_ESTADOS = Array.from(new Set(Object.values(ESTADOS_POR_REGIAO).flat())).sort();

const ESTACAO_BRASILIA = {
  codigo_wmo: "A001",
  codigo: "A001",
  estacao: "BRASILIA",
  uf: "DF",
  regiao: "CO"
};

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

let requisicaoAtualId = 0;
let registrosModalDia = [];
let ultimaChaveCarregada = "";
let estacoesRegiaoCache = [];
let metaModalAtual = { cidade: "---", data: "---" };
let ultimoEstadoRenderizado = null;

function setCarregando(ativo, texto = "Consultando estação") {
  const overlay = document.getElementById("loading-overlay");
  if (!overlay) return;
  const label = overlay.querySelector(".loading-text");
  if (label) {
    label.innerHTML = `${texto}<span class="loading-dots"></span>`;
  }
  if (ativo) {
    overlay.removeAttribute("hidden");
  } else {
    overlay.setAttribute("hidden", "");
  }
}

function resolverUrl(chave, caminhoPadrao) {
  return typeof window.imetResolverUrl === "function"
    ? window.imetResolverUrl(chave, caminhoPadrao)
    : "";
}

function normalizarRegiaoApi(regiao) {
  const mapa = {
    "centro-oeste": "CO",
    co: "CO",
    sudeste: "SE",
    se: "SE",
    sul: "S",
    s: "S",
    nordeste: "NE",
    ne: "NE",
    norte: "N",
    n: "N"
  };
  const chave = (regiao || "").trim().toLowerCase();
  return mapa[chave] || (regiao || "").trim().toUpperCase();
}

function isoParaDataBrt(isoDate) {
  if (!isoDate) return "";
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(isoDate)) return isoDate;
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : isoDate;
}

function num(valor) {
  if (valor === null || valor === undefined || valor === "") return null;
  const n = Number(String(valor).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function valorValido(v) {
  if (v === null || v === undefined) return false;
  const s = String(v).trim().toLowerCase();
  if (!s || s === "-" || s === "null" || s === "undefined") return false;
  const n = num(s);
  return n === null || n !== 0;
}

function registroTemMedicaoValida(r) {
  if (!r) return false;
  const camposChave = [
    r.temp_inst_c,
    r.temp_max_c,
    r.temp_min_c,
    r.umid_inst_pct,
    r.chuva_mm,
    r.pressao_inst_hpa,
    r.vento_vel_ms,
    r.radiacao_kj_m2
  ];
  return camposChave.some(valorValido);
}

function media(valores) {
  const validos = valores.filter((v) => v !== null);
  if (!validos.length) return null;
  return validos.reduce((acc, v) => acc + v, 0) / validos.length;
}

function mediaDirecaoVentoGraus(registros, ponderarPorVelocidade = true) {
  let sumSin = 0;
  let sumCos = 0;
  let count = 0;

  for (const r of registros || []) {
    const deg = num(r.vento_dir_graus);
    if (deg === null) continue;

    const vel = ponderarPorVelocidade ? num(r.vento_vel_ms) : null;
    const peso = vel !== null && vel > 0 ? vel : 1;
    const rad = (deg * Math.PI) / 180;

    sumSin += Math.sin(rad) * peso;
    sumCos += Math.cos(rad) * peso;
    count++;
  }

  if (!count) return null;
  if (Math.hypot(sumSin, sumCos) < 1e-6) return null;

  const angDeg = (Math.atan2(sumSin, sumCos) * 180) / Math.PI;
  return ((angDeg % 360) + 360) % 360;
}

function fmt(valor, casas = 1, sufixo = "") {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return "---";
  return `${Number(valor).toFixed(casas).replace(".", ",")}${sufixo}`;
}

function grausParaDirecaoPt(deg) {
  if (deg === null) return "---";
  const dirs = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return `DE ${dirs[idx]}`;
}

function diaSemanaPt(dataBrt) {
  const m = (dataBrt || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return "---";
  const data = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  const nomes = [
    "DOMINGO",
    "SEGUNDA-FEIRA",
    "TERÇA-FEIRA",
    "QUARTA-FEIRA",
    "QUINTA-FEIRA",
    "SEXTA-FEIRA",
    "SÁBADO"
  ];
  return nomes[data.getDay()] || "---";
}

function extrairHoraNumero(reg) {
  const raw = String(reg?.hora_brt || reg?.hora_utc || "").trim();
  const m = raw.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return null;
  return Number(m[1]) + Number(m[2]) / 60;
}

function ehHoraDiurna(horaNum) {
  if (horaNum === null) return null;
  return horaNum >= 6 && horaNum < 18;
}

function classificarCeuPorDados({
  chuva = 0,
  rajada = 0,
  temp = null,
  radiacao = null,
  radiacaoPicoDia = null,
  umidade = null,
  horaNum = null
}) {
  const chuvaNum = chuva ?? 0;
  const rajNum = rajada ?? 0;
  const radNum = radiacao !== null && radiacao >= 0 ? radiacao : null;
  const picoNum = radiacaoPicoDia !== null && radiacaoPicoDia > 0 ? radiacaoPicoDia : null;
  const urNum = umidade !== null && umidade >= 0 ? umidade : null;

  if (chuvaNum >= 5 && rajNum >= 12) {
    return { icon: "storm", condition: "Tempestade / Chuva forte" };
  }
  if (chuvaNum >= 2) {
    return { icon: "heavy-rain", condition: "Chuva moderada a forte" };
  }
  if (chuvaNum > 0) {
    if (radNum !== null && radNum >= 900) {
      return { icon: "partly-rain", condition: "Pancadas isoladas com sol" };
    }
    return { icon: "rain", condition: "Chuva leve" };
  }

  const diurno = horaNum !== null ? ehHoraDiurna(horaNum) : (radNum !== null ? radNum > 150 : null);

  if (diurno !== false && radNum !== null) {
    const razaoPico = picoNum ? radNum / picoNum : null;

    if (razaoPico !== null) {
      if (razaoPico >= 0.78 && (urNum === null || urNum <= 72)) {
        return { icon: "sunny", condition: "Ensolarado / Céu limpo" };
      }
      if (razaoPico >= 0.42 && (urNum === null || urNum <= 86)) {
        return { icon: "partly-cloudy", condition: "Sol entre nuvens" };
      }
      if (urNum !== null && urNum >= 90 && razaoPico < 0.35) {
        return { icon: "cloudy", condition: "Encoberto" };
      }
      return { icon: "cloudy", condition: "Nublado" };
    }

    if (radNum >= 1800 && (urNum === null || urNum <= 70)) {
      return { icon: "sunny", condition: "Ensolarado / Céu limpo" };
    }
    if (radNum >= 600 && (urNum === null || urNum <= 86)) {
      return { icon: "partly-cloudy", condition: "Sol entre nuvens" };
    }
    return { icon: "cloudy", condition: "Nublado" };
  }

  if (urNum !== null && urNum >= 90) {
    return { icon: "cloudy", condition: "Nublado / Alta umidade" };
  }
  if (urNum !== null && urNum <= 65 && (temp === null || temp >= 18)) {
    return { icon: "sunny", condition: "Céu limpo" };
  }
  return { icon: "partly-cloudy", condition: "Parcialmente nublado" };
}

function escolherIcone(chuva, rajada, temp) {
  return classificarCeuPorDados({ chuva, rajada, temp }).icon;
}

function condicaoPt(chuva) {
  if (chuva >= 5) return "Chuva forte";
  if (chuva >= 2) return "Chuva moderada";
  if (chuva > 0) return "Chuva leve";
  return "Parcialmente nublado";
}

function obterHojeIso() {
  const agora = new Date();
  const yyyy = agora.getFullYear();
  const mm = String(agora.getMonth() + 1).padStart(2, "0");
  const dd = String(agora.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function obterHojeBrt() {
  return isoParaDataBrt(obterHojeIso());
}

function ehPeriodoNoturno(data = new Date()) {
  const hora = data.getHours();
  return hora >= 18 || hora < 6;
}

function calcularFaseLua(data = new Date()) {
  const cicloSinodico = 29.530588853;
  const luaNovaRefUtc = Date.UTC(2000, 0, 6, 18, 14, 0);
  const diasDesdeRef = (data.getTime() - luaNovaRefUtc) / 86400000;
  const fase = ((diasDesdeRef % cicloSinodico) + cicloSinodico) % cicloSinodico / cicloSinodico;

  if (fase < 0.03 || fase >= 0.97) return { codigo: "nova", nome: "Lua Nova", fase };
  if (fase < 0.22) return { codigo: "crescente_concava", nome: "Lua Crescente", fase };
  if (fase < 0.28) return { codigo: "quarto_crescente", nome: "Quarto Crescente", fase };
  if (fase < 0.47) return { codigo: "crescente_gibosa", nome: "Crescente Gibosa", fase };
  if (fase < 0.53) return { codigo: "cheia", nome: "Lua Cheia", fase };
  if (fase < 0.72) return { codigo: "minguante_gibosa", nome: "Minguante Gibosa", fase };
  if (fase < 0.78) return { codigo: "quarto_minguante", nome: "Quarto Minguante", fase };
  return { codigo: "minguante_concava", nome: "Lua Minguante", fase };
}

function montarSvgLuaFase(codigoFase, uid = "lua-fase") {
  const sombraCfg = {
    nova: { cx: 32, r: 15.5 },
    crescente_concava: { cx: 23, r: 15 },
    quarto_crescente: { cx: 18, r: 15 },
    crescente_gibosa: { cx: 11, r: 14.5 },
    cheia: { cx: 90, r: 0 },
    minguante_gibosa: { cx: 53, r: 14.5 },
    quarto_minguante: { cx: 46, r: 15 },
    minguante_concava: { cx: 41, r: 15 }
  }[codigoFase] || { cx: 90, r: 0 };

  const maskId = `mask-${uid}`;
  const sombraEl = sombraCfg.r > 0
    ? `<circle cx="${sombraCfg.cx}" cy="32" r="${sombraCfg.r}" fill="black" />`
    : "";

  const aroLuaNova = codigoFase === "nova"
    ? `<circle cx="32" cy="32" r="14.5" fill="none" stroke="currentColor" stroke-width="2" opacity="0.7" />`
    : "";

  return `
    <defs>
      <mask id="${maskId}">
        <rect width="64" height="64" fill="white" />
        ${sombraEl}
      </mask>
    </defs>
    <circle cx="32" cy="32" r="15" fill="currentColor" mask="url(#${maskId})" />
    ${aroLuaNova}
  `;
}

function montarIconeNoturno(iconKey, data = new Date()) {
  const lua = calcularFaseLua(data);
  const uid = `moon-${lua.codigo}-${iconKey}-${Math.floor(data.getTime() / 60000)}`;
  const faseSvg = montarSvgLuaFase(lua.codigo, uid);

  if (iconKey === "sunny") {
    return {
      faseLua: lua,
      condicaoNoite: `Céu limpo · ${lua.nome}`,
      svg: `<svg viewBox="0 0 64 64" aria-label="${lua.nome}">${faseSvg}</svg>`
    };
  }

  if (iconKey === "partly-cloudy" || iconKey === "partly-rain") {
    const chuvaSvg = iconKey === "partly-rain"
      ? `<circle cx="28" cy="55" r="2.2" fill="currentColor"/><circle cx="37" cy="55" r="2.2" fill="currentColor"/><circle cx="46" cy="55" r="2.2" fill="currentColor"/>`
      : "";
    return {
      faseLua: lua,
      condicaoNoite: `Parcialmente nublado · ${lua.nome}`,
      svg: `
        <svg viewBox="0 0 64 64" aria-label="${lua.nome}">
          <g transform="translate(8,-10) scale(0.72)">${faseSvg}</g>
          <path d="M16 48h34c6 0 10-4 10-9.5 0-5-3.8-9-8.8-9.8-2-6.2-7.5-10.7-14.7-10.7-7.2 0-13.2 5.2-14.4 12.1-5.2.8-9.1 5-9.1 10 0 4.5 3 8 7 8z" fill="currentColor" opacity="0.94"/>
          ${chuvaSvg}
        </svg>`
    };
  }

  const chuvaSvg = iconKey === "rain"
    ? `<circle cx="24" cy="55" r="2.2" fill="currentColor"/><circle cx="32" cy="55" r="2.2" fill="currentColor"/><circle cx="40" cy="55" r="2.2" fill="currentColor"/>`
    : iconKey === "heavy-rain"
      ? `<path d="M22 52l-3 9M30 52l-3 9M38 52l-3 9M46 52l-3 9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`
      : iconKey === "storm"
        ? `<polygon points="35,46 27,56 33,56 30,63 42,52 35,52" fill="currentColor"/>`
        : "";

  return {
    faseLua: lua,
    condicaoNoite: `${condicaoPt(iconKey === "heavy-rain" ? 3 : iconKey === "rain" ? 1 : 0)} · ${lua.nome}`,
    svg: `
      <svg viewBox="0 0 64 64" aria-label="${lua.nome}">
        <g transform="translate(18,-14) scale(0.58)" opacity="0.88">${faseSvg}</g>
        <path d="M15 47h34c6 0 10-4 10-9.5 0-5-3.8-9-8.8-9.8-2-6.2-7.5-10.7-14.7-10.7-7.2 0-13.2 5.2-14.4 12.1-5.2.8-9.1 5-9.1 10 0 4.5 3 8 7 8z" fill="currentColor"/>
        ${chuvaSvg}
      </svg>`
  };
}

function aplicarIconeClimaNoHero(dados, agora = new Date()) {
  const heroIcon = document.getElementById("hero-icon");
  const condEl = document.getElementById("condition");
  if (!heroIcon || !dados) return;

  const ehHoje = dados.date === obterHojeBrt();
  const noite = ehHoje && ehPeriodoNoturno(agora);

  if (noite) {
    const baseNoturna = dados.iconNoturno || dados.icon || "cloudy";
    const noturno = montarIconeNoturno(baseNoturna, agora);
    heroIcon.innerHTML = noturno.svg;
    heroIcon.title = `${noturno.faseLua.nome} (${Math.round(noturno.faseLua.fase * 100)}% do ciclo)`;
    if (condEl) {
      condEl.textContent = baseNoturna === "sunny"
        ? noturno.condicaoNoite
        : `${dados.condition || "Nublado"} · ${noturno.faseLua.nome}`;
    }
  } else {
    heroIcon.innerHTML = ICONS[dados.icon] || ICONS["cloudy"];
    heroIcon.title = dados.condition || "";
    if (condEl) {
      condEl.textContent = dados.condition || "---";
    }
  }
}

function atualizarDataHojeFixa() {
  const hojeBrt = obterHojeBrt();
  const dayEl = document.getElementById("day-name");
  const dateEl = document.getElementById("date-text");
  if (dayEl) dayEl.textContent = diaSemanaPt(hojeBrt);
  if (dateEl) dateEl.textContent = hojeBrt;
}

function atualizarRelogioAgora() {
  const el = document.getElementById("time-text");
  const agora = new Date();
  if (el) {
    el.textContent = agora.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }
  if (ultimoEstadoRenderizado) {
    aplicarIconeClimaNoHero(ultimoEstadoRenderizado, agora);
  }
}

function obterFiltrosSelecionados() {
  const selectEstacao = document.getElementById("select-estacao");
  const codigo = selectEstacao?.value ?? "";
  const textoOpcao = selectEstacao?.selectedOptions?.[0]?.textContent?.trim() || codigo;
  return {
    regiao: document.getElementById("select-regiao")?.value ?? "",
    estado: (document.getElementById("select-estado")?.value ?? "").trim().toUpperCase(),
    estacao: codigo,
    estacaoLabel: textoOpcao,
    data: document.getElementById("select-data")?.value ?? ""
  };
}

function chaveFiltros(filtros) {
  return `${filtros.regiao}|${filtros.estado}|${filtros.estacao}|${filtros.data}`;
}

function deslocarDataBrt(dataBrt, dias) {
  const m = (dataBrt || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return dataBrt;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]) + dias);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function garantirEstacaoBrasilia(lista, regiao) {
  const base = Array.isArray(lista) ? [...lista] : [];
  const jaExiste = base.some((e) => {
    const cod = String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase();
    return cod === "A001";
  });

  if (!jaExiste && normalizarRegiaoApi(regiao) === "CO") {
    base.unshift(ESTACAO_BRASILIA);
  }
  return base;
}

function atualizarEstadosPorRegiao(regiao, ufPreferida = "") {
  const selectEstado = document.getElementById("select-estado");
  if (!selectEstado) return;

  const chave = (regiao || "").trim().toLowerCase();
  const baseUfs = chave ? (ESTADOS_POR_REGIAO[chave] || []) : TODOS_ESTADOS;

  const ufsComEstacao = Array.from(
    new Set(
      estacoesRegiaoCache
        .map((e) => String(e.uf || "").trim().toUpperCase())
        .filter((uf) => baseUfs.includes(uf))
    )
  ).sort();

  const ufsExibidas = ufsComEstacao.length ? ufsComEstacao : baseUfs;
  const atual = (ufPreferida || selectEstado.value || "").trim().toUpperCase();

  selectEstado.innerHTML =
    `<option value="">Todos os estados</option>` +
    ufsExibidas.map((uf) => `<option value="${uf}">${uf}</option>`).join("");

  if (ufsExibidas.includes(atual)) {
    selectEstado.value = atual;
  } else if (chave === "centro-oeste" && ufsExibidas.includes("DF")) {
    selectEstado.value = "DF";
  } else {
    selectEstado.value = "";
  }
}

function preencherEstacoesPorEstado(ufFiltro = "", estacaoPreferida = "") {
  const selectEstacao = document.getElementById("select-estacao");
  if (!selectEstacao) return;

  const ufLimpa = (ufFiltro || "").trim().toUpperCase();
  const anterior = (selectEstacao.value || "").trim().toUpperCase();
  const preferida = (estacaoPreferida || "").trim().toUpperCase();

  const filtradas = ufLimpa
    ? estacoesRegiaoCache.filter((e) => String(e.uf || "").trim().toUpperCase() === ufLimpa)
    : estacoesRegiaoCache;

  if (!filtradas.length) {
    selectEstacao.innerHTML = `<option value="">${
      ufLimpa ? `Nenhuma estação em ${ufLimpa}` : "Nenhuma estação encontrada"
    }</option>`;
    return;
  }

  selectEstacao.innerHTML = filtradas
    .map((e) => {
      const codigo = String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase();
      const nome = String(e.estacao ?? e.nome ?? codigo).trim();
      return `<option value="${codigo}">${codigo} - ${nome}</option>`;
    })
    .join("");

  const codigos = filtradas.map((e) =>
    String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase()
  );

  const estacaoBrasilia = filtradas.find((e) => {
    const cod = String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase();
    const nome = String(e.estacao ?? e.nome ?? "").toUpperCase();
    return cod === "A001" || nome.includes("BRASILIA") || nome.includes("BRASÍLIA");
  });

  if (preferida && codigos.includes(preferida)) {
    selectEstacao.value = preferida;
  } else if (estacaoBrasilia && ufLimpa === "DF") {
    selectEstacao.value = String(estacaoBrasilia.codigo_wmo ?? estacaoBrasilia.codigo ?? "")
      .trim()
      .toUpperCase();
  } else {
    selectEstacao.value = codigos.includes(anterior) ? anterior : codigos[0];
  }
}

function criarEstadoSemRegistos(filtros, mensagem = "") {
  const dataBrt = isoParaDataBrt(filtros.data) || "---";
  return {
    dayName: diaSemanaPt(dataBrt),
    date: dataBrt,
    time: "---",
    city: filtros.estacaoLabel || filtros.estacao || "---",
    tempMedia: null,
    condition: mensagem || `Sem registos na API para ${filtros.estacao || "seleção"}`,
    icon: "cloudy",
    iconNoturno: "cloudy",
    tempMin: null,
    tempMax: null,
    umidInst: null,
    umidMax: null,
    umidMin: null,
    chuvaMm: null,
    chuvaHoraMm: null,
    windSpeed: "---",
    windDir: "---",
    windDeg: 0,
    raw: null,
    registrosDia: [],
    forecast: []
  };
}

function buscarDadoLocal(filtros) {
  const dataBrt = isoParaDataBrt(filtros.data) || "30/12/2026";
  const base =
    CATALOGO_LOCAL[filtros.regiao]?.[filtros.estacao]?.[filtros.data] ||
    CATALOGO_LOCAL["centro-oeste"][filtros.estacao]?.["2026-12-30"] ||
    CATALOGO_LOCAL["centro-oeste"]["ESTAÇÃO KA"]["2026-12-30"];

  const deltaEstacao =
    filtros.estacao === "ESTAÇÃO KB" ? -1.8 :
    filtros.estacao === "ESTAÇÃO KC" ? 3.2 : 0;

  const forecast = (base.forecast || []).map((item, idx) => {
    const dt = deslocarDataBrt(dataBrt, idx + 1);
    const nomeCurto = diaSemanaPt(dt).split("-")[0];
    return {
      ...item,
      day: `${nomeCurto} (${dt.slice(0, 5)})`,
      tempMedia: item.tempMedia !== null ? item.tempMedia + deltaEstacao : null
    };
  });

  const rawAjustado = {
    ...(base.raw || {}),
    codigo: filtros.estacao,
    estacao: filtros.estacaoLabel || filtros.estacao,
    data_brt: dataBrt
  };

  return {
    ...base,
    iconNoturno: base.icon === "sunny" ? "sunny" : "partly-cloudy",
    chuvaHoraMm: num(rawAjustado.chuva_mm) ?? base.chuvaHoraMm ?? base.chuvaMm ?? 0,
    city: filtros.estacaoLabel || filtros.estacao || base.city,
    date: dataBrt,
    dayName: diaSemanaPt(dataBrt),
    tempMedia: base.tempMedia + deltaEstacao,
    tempMin: base.tempMin + deltaEstacao,
    tempMax: base.tempMax + deltaEstacao,
    forecast,
    raw: rawAjustado,
    registrosDia: [rawAjustado]
  };
}

function mapearRegistrosBase(json, filtros) {
  const registros = Array.isArray(json?.registros) ? json.registros : [];
  if (!registros.length) return criarEstadoSemRegistos(filtros);

  const atual = registros[0];
  const dataBrt = atual.data_brt || isoParaDataBrt(filtros.data) || "---";
  const registrosDoDia = registros.filter((r) => (r.data_brt || dataBrt) === dataBrt);

  const ordenadosHora = [...registrosDoDia].sort((a, b) =>
    String(a.hora_brt || a.hora_utc || "").localeCompare(String(b.hora_brt || b.hora_utc || ""))
  );
  const ultimoComChuva = [...ordenadosHora].reverse().find((r) => num(r.chuva_mm) !== null) || atual;
  const chuvaHora = num(ultimoComChuva.chuva_mm) ?? num(atual.chuva_mm) ?? 0;

  const ultimoComUmidInst = [...ordenadosHora]
    .reverse()
    .find((r) => num(r.umid_inst_pct) !== null);

  const temps = registrosDoDia.map((r) => num(r.temp_inst_c));
  const tempMins = registrosDoDia.map((r) => num(r.temp_min_c)).filter((v) => v !== null);
  const tempMaxs = registrosDoDia.map((r) => num(r.temp_max_c)).filter((v) => v !== null);
  const umidsInstDia = registrosDoDia.map((r) => num(r.umid_inst_pct)).filter((v) => v !== null);
  const umidMins = registrosDoDia.map((r) => num(r.umid_min_pct)).filter((v) => v !== null);
  const umidMaxs = registrosDoDia.map((r) => num(r.umid_max_pct)).filter((v) => v !== null);
  const chuvas = registrosDoDia.map((r) => num(r.chuva_mm)).filter((v) => v !== null);
  const rajadas = registrosDoDia.map((r) => num(r.vento_raj_ms)).filter((v) => v !== null);
  const radiacoesDia = registrosDoDia
    .map((r) => num(r.radiacao_kj_m2))
    .filter((v) => v !== null && v > 0);
  const radiacaoPicoDia = radiacoesDia.length ? Math.max(...radiacoesDia) : null;

  const tempMediaDia = media(temps) ?? num(atual.temp_inst_c);
  const tempMin = tempMins.length ? Math.min(...tempMins) : num(atual.temp_min_c);
  const tempMax = tempMaxs.length ? Math.max(...tempMaxs) : num(atual.temp_max_c);
  const umidInst =
    num(atual.umid_inst_pct) ??
    num(ultimoComUmidInst?.umid_inst_pct) ??
    media(umidsInstDia);
  const umidMin = umidMins.length ? Math.min(...umidMins) : num(atual.umid_min_pct);
  const umidMax = umidMaxs.length ? Math.max(...umidMaxs) : num(atual.umid_max_pct);
  const chuvaDia = chuvas.length
    ? chuvas.reduce((a, b) => a + b, 0)
    : (num(atual.chuva_mm) ?? 0);
  const chuvaMaxHora = chuvas.length ? Math.max(...chuvas) : chuvaHora;
  const rajadaMaxHora = rajadas.length ? Math.max(...rajadas) : (num(atual.vento_raj_ms) ?? 0);

  const velMediaDia = media(registrosDoDia.map((r) => num(r.vento_vel_ms))) ?? num(atual.vento_vel_ms);
  const dirMediaDia = mediaDirecaoVentoGraus(registrosDoDia, true) ?? num(atual.vento_dir_graus);

  const ultimoDiurnoComRad = [...registrosDoDia]
    .filter((r) => {
      const h = extrairHoraNumero(r);
      const rad = num(r.radiacao_kj_m2);
      return (h === null || ehHoraDiurna(h)) && rad !== null && rad > 50;
    })
    .pop();

  const refClass = ultimoDiurnoComRad || atual;
  const chuvaParaIcone = Math.max(chuvaMaxHora, chuvaHora);

  const classDia = classificarCeuPorDados({
    chuva: chuvaParaIcone,
    rajada: rajadaMaxHora,
    temp: num(refClass.temp_inst_c) ?? tempMediaDia,
    radiacao: num(refClass.radiacao_kj_m2),
    radiacaoPicoDia,
    umidade: num(refClass.umid_inst_pct) ?? umidInst,
    horaNum: extrairHoraNumero(refClass)
  });

  const classNoturna = classificarCeuPorDados({
    chuva: chuvaParaIcone,
    rajada: rajadaMaxHora,
    temp: num(atual.temp_inst_c) ?? tempMediaDia,
    radiacao: ultimoDiurnoComRad ? num(ultimoDiurnoComRad.radiacao_kj_m2) : null,
    radiacaoPicoDia,
    umidade: umidInst,
    horaNum: 12
  });

  const porData = new Map();
  for (const r of registros) {
    const chave = r.data_brt || dataBrt;
    if (!porData.has(chave)) porData.set(chave, []);
    porData.get(chave).push(r);
  }

  const forecast = Array.from(porData.entries())
    .slice(0, 7)
    .map(([dt, itens]) => {
      const tMed = media(itens.map((x) => num(x.temp_inst_c)));
      const uMed = media(itens.map((x) => num(x.umid_inst_pct)));
      const cVals = itens.map((x) => num(x.chuva_mm)).filter((v) => v !== null);
      const cSoma = cVals.length ? cVals.reduce((a, b) => a + b, 0) : null;
      const cMed = cVals.length ? cSoma / cVals.length : null;
      const cMax = cVals.length ? Math.max(...cVals) : 0;
      const rVals = itens.map((x) => num(x.vento_raj_ms)).filter((v) => v !== null);
      const rMax = rVals.length ? Math.max(...rVals) : 0;
      const rads = itens.map((x) => num(x.radiacao_kj_m2)).filter((v) => v !== null && v > 0);
      const radMed = media(rads);
      const radMax = rads.length ? Math.max(...rads) : null;
      const infoDia = classificarCeuPorDados({
        chuva: Math.max(cMax, cMed ?? 0),
        rajada: rMax,
        temp: tMed,
        radiacao: radMed,
        radiacaoPicoDia: radMax,
        umidade: uMed,
        horaNum: radMed !== null ? 12 : null
      });
      return {
        day: `${diaSemanaPt(dt).split("-")[0]} (${dt.slice(0, 5)})`,
        icon: infoDia.icon,
        tempMedia: tMed,
        urMedia: uMed,
        chuvaMedia: cMed,
        chuvaAcumulada: cSoma
      };
    });

  return {
    dayName: diaSemanaPt(dataBrt),
    date: dataBrt,
    time: atual.hora_brt || "---",
    city: atual.estacao && atual.estacao !== "-"
      ? `${atual.codigo} - ${atual.estacao}`
      : (atual.codigo || filtros.estacaoLabel || filtros.estacao || "---"),
    tempMedia: tempMediaDia,
    condition: classDia.condition,
    icon: classDia.icon,
    iconNoturno: classNoturna.icon,
    tempMin,
    tempMax,
    umidInst,
    umidMax,
    umidMin,
    chuvaMm: chuvaDia,
    chuvaHoraMm: chuvaHora,
    windSpeed: velMediaDia !== null ? `${Math.round(velMediaDia * 3.6)} km/h` : "---",
    windDir: grausParaDirecaoPt(dirMediaDia),
    windDeg: dirMediaDia ?? 0,
    raw: atual,
    registrosDia: registrosDoDia,
    forecast
  };
}

function mapearDadosDaAPI(json, filtros, meta = {}) {
  const registros = Array.isArray(json?.registros) ? json.registros : [];
  if (!registros.length) {
    return criarEstadoSemRegistos(filtros, `Sem registos na API para ${filtros.estacao}`);
  }

  const dados = mapearRegistrosBase(json, filtros);
  const dataReal = registros[0]?.data_brt;

  if (meta.semDataNaSelecao && dataReal) {
    dados.date = dataReal;
    dados.dayName = diaSemanaPt(dataReal);
    dados.condition = meta.fallbackRegiao
      ? `Último registo (${dataReal} · outra região)`
      : `Último registo (${dataReal})`;
  }

  return dados;
}

async function buscarRegistrosComFallbackData(baseUrl, filtros, headers) {
  const regiaoApi = normalizarRegiaoApi(filtros.regiao);
  const dataBrt = isoParaDataBrt(filtros.data);

  const montarUrl = (incluirData, incluirRegiao, incluirUf) => {
    const url = new URL(baseUrl);
    if (incluirRegiao && regiaoApi) url.searchParams.set("regiao", regiaoApi);
    if (incluirUf && filtros.estado) url.searchParams.set("uf", filtros.estado);
    if (filtros.estacao) url.searchParams.set("codigo", filtros.estacao);
    if (incluirData && dataBrt) url.searchParams.set("data_brt", dataBrt);
    url.searchParams.set("limite", "200");
    return url.toString();
  };

  let res = await fetch(montarUrl(true, true, true), { headers });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  let json = await res.json();
  if (Array.isArray(json?.registros) && json.registros.length > 0) {
    return { json, semDataNaSelecao: false, fallbackRegiao: false };
  }

  res = await fetch(montarUrl(false, true, true), { headers });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  json = await res.json();
  if (Array.isArray(json?.registros) && json.registros.length > 0) {
    return { json, semDataNaSelecao: true, fallbackRegiao: false };
  }

  res = await fetch(montarUrl(false, false, false), { headers });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  json = await res.json();
  return {
    json,
    semDataNaSelecao: true,
    fallbackRegiao: Array.isArray(json?.registros) && json.registros.length > 0
  };
}

function renderizar(dados) {
  ultimoEstadoRenderizado = dados;

  registrosModalDia = Array.isArray(dados.registrosDia) && dados.registrosDia.length
    ? dados.registrosDia
    : (dados.raw ? [dados.raw] : []);

  metaModalAtual = {
    cidade: dados.city || "---",
    data: dados.date || "---"
  };

  const ordenadosPorHora = [...registrosModalDia].sort((a, b) =>
    String(a.hora_brt || a.hora_utc || "").localeCompare(String(b.hora_brt || b.hora_utc || ""))
  );

  const ultimoRegValido = [...ordenadosPorHora].reverse().find(registroTemMedicaoValida) || null;
  const ultimaHora = (ultimoRegValido?.hora_brt || ultimoRegValido?.hora_utc || "").trim();
  const ultimaData = (ultimoRegValido?.data_brt || dados.date || "").trim();

  atualizarDataHojeFixa();
  atualizarRelogioAgora();
  document.getElementById("city-name").textContent = dados.city || "---";
  document.getElementById("temperature").textContent = fmt(dados.tempMedia, 1, "°C");
  document.getElementById("condition").textContent = dados.condition || "---";

  const lastRecordEl = document.getElementById("last-record-label");
  if (lastRecordEl) {
    if (ultimaHora && ultimaData && ultimaData !== "---") {
      lastRecordEl.textContent = `Última Atualização: ${ultimaData} às ${ultimaHora}h`;
    } else if (ultimaData && ultimaData !== "---") {
      lastRecordEl.textContent = `Última Atualização: ${ultimaData}`;
    } else if (ultimaHora) {
      lastRecordEl.textContent = `Última Atualização às: ${ultimaHora}h`;
    } else {
      lastRecordEl.textContent = "Última Atualização: --/--/---- às --:--h";
    }
  }

  aplicarIconeClimaNoHero(dados, new Date());

  document.getElementById("temp-min").textContent = fmt(dados.tempMin, 1, "°C");
  document.getElementById("temp-max").textContent = fmt(dados.tempMax, 1, "°C");

  const umidInstEl = document.getElementById("umid-inst");
  if (umidInstEl) {
    umidInstEl.textContent = fmt(dados.umidInst, 0, "%");
  }
  document.getElementById("umid-max").textContent = fmt(dados.umidMax, 0, "%");
  document.getElementById("umid-min").textContent = fmt(dados.umidMin, 0, "%");

  const chuvaHoraEl = document.getElementById("chuva-hora-mm");
  if (chuvaHoraEl) {
    chuvaHoraEl.textContent = fmt(dados.chuvaHoraMm, 1, " mm");
  }
  document.getElementById("chuva-mm").textContent = fmt(dados.chuvaMm, 1, " mm");

  document.getElementById("wind-speed").textContent = dados.windSpeed || "---";
  document.getElementById("wind-dir").textContent = dados.windDir || "---";
  const needle = document.getElementById("wind-needle");
  if (needle) {
    const deg = dados.windDeg ?? 0;
    needle.style.transformBox = "fill-box";
    needle.style.transformOrigin = "50% 50%";
    needle.style.transition = "transform 0.6s ease-out";
    needle.style.transform = `rotate(${deg}deg)`;
    needle.title = `${Math.round(deg)}°`;
  }

  const btnModal = document.getElementById("btn-abrir-modal");
  if (btnModal) btnModal.disabled = registrosModalDia.length === 0;

  const list = document.getElementById("forecast-list");
  if (!Array.isArray(dados.forecast) || dados.forecast.length === 0) {
    list.innerHTML = `
      <article class="card forecast-row">
        <div class="forecast-day">---</div>
        <div class="forecast-icon">${ICONS["cloudy"]}</div>
        <div class="forecast-stats">
          <span>Média: <strong>---</strong></span>
          <span>UR méd.: <strong>---</strong></span>
          <span>Chuva méd.: <strong>---</strong></span>
        </div>
      </article>`;
    return;
  }

  list.innerHTML = dados.forecast
    .map(
      (item) => `
      <article class="card forecast-row">
        <div class="forecast-day">${item.day}</div>
        <div class="forecast-icon">${ICONS[item.icon] || ICONS["cloudy"]}</div>
        <div class="forecast-stats">
          <span>Média: <strong>${fmt(item.tempMedia, 1, "°C")}</strong></span>
          <span>UR méd.: <strong>${fmt(item.urMedia, 0, "%")}</strong></span>
          <span>Chuva méd.: <strong>${fmt(item.chuvaMedia, 1, " mm")}</strong></span>
        </div>
      </article>`
    )
    .join("");
}

function renderizarCamposHorario(r) {
  const tituloHora = document.getElementById("modal-hora-selecionada");
  const body = document.getElementById("modal-body");
  if (!body) return;

  if (!r) {
    if (tituloHora) tituloHora.textContent = "Nenhum horário selecionado";
    body.innerHTML = "";
    return;
  }

  const horaBrt = r.hora_brt || r.hora_utc || "--:--";
  if (tituloHora) {
    tituloHora.textContent = `Dados das ${horaBrt} (${r.hora_brt ? "BRT" : "UTC"})`;
  }

  const campos = [
    ["Código WMO", r.codigo],
    ["Estação", r.estacao],
    ["Data (BRT)", r.data_brt],
    ["Hora (BRT)", r.hora_brt],
    ["Data (UTC)", r.data_utc],
    ["Hora (UTC)", r.hora_utc],
    ["Temp. Inst. (°C)", r.temp_inst_c],
    ["Temp. Máx. (°C)", r.temp_max_c],
    ["Temp. Mín. (°C)", r.temp_min_c],
    ["Umid. Inst. (%)", r.umid_inst_pct],
    ["Umid. Máx. (%)", r.umid_max_pct],
    ["Umid. Mín. (%)", r.umid_min_pct],
    ["Pto. Orvalho Inst. (°C)", r.pto_orvalho_inst_c],
    ["Pto. Orvalho Máx. (°C)", r.pto_orvalho_max_c],
    ["Pto. Orvalho Mín. (°C)", r.pto_orvalho_min_c],
    ["Pressão Inst. (hPa)", r.pressao_inst_hpa],
    ["Pressão Máx. (hPa)", r.pressao_max_hpa],
    ["Pressão Mín. (hPa)", r.pressao_min_hpa],
    ["Vento Vel. (m/s)", r.vento_vel_ms],
    ["Vento Dir. (°)", r.vento_dir_graus],
    ["Vento Raj. (m/s)", r.vento_raj_ms],
    ["Radiação (kJ/m²)", r.radiacao_kj_m2],
    ["Chuva (mm)", r.chuva_mm]
  ];

  body.innerHTML = campos
    .map(
      ([label, valor]) => `
      <div class="modal-item">
        <span class="modal-label">${label}</span>
        <strong class="modal-value">${valor !== null && valor !== undefined && valor !== "" ? valor : "---"}</strong>
      </div>`
    )
    .join("");
}

function abrirModalDetalhes() {
  const modal = document.getElementById("modal-detalhes");
  const subtitulo = document.getElementById("modal-subtitulo");
  const totalHoras = document.getElementById("modal-total-horas");
  const listaHoras = document.getElementById("modal-horas-lista");
  if (!modal || !listaHoras) return;

  const ordenados = [...registrosModalDia].sort((a, b) =>
    String(a.hora_brt || a.hora_utc || "").localeCompare(String(b.hora_brt || b.hora_utc || ""))
  );

  if (subtitulo) {
    subtitulo.textContent = `${metaModalAtual.cidade} · ${metaModalAtual.data}`;
  }
  if (totalHoras) {
    totalHoras.textContent = `${ordenados.length} ${ordenados.length === 1 ? "registo" : "registos"}`;
  }

  listaHoras.innerHTML = "";

  if (!ordenados.length) {
    listaHoras.innerHTML = `<p class="empty-msg">Nenhum horário disponível para esta data.</p>`;
    renderizarCamposHorario(null);
  } else {
    ordenados.forEach((reg, idx) => {
      const hora = reg.hora_brt || reg.hora_utc || "--:--";
      const tempVal = num(reg.temp_inst_c);
      const tempTexto = tempVal !== null ? fmt(tempVal, 1, "°C") : "---";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hour-card-btn";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", "false");
      btn.innerHTML = `<span class="hour-time">${hora}</span><span class="hour-temp">${tempTexto}</span>`;

      btn.addEventListener("click", () => {
        listaHoras.querySelectorAll(".hour-card-btn").forEach((el) => {
          el.classList.remove("is-active");
          el.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        renderizarCamposHorario(reg);
      });

      listaHoras.appendChild(btn);
      if (idx === ordenados.length - 1) {
        btn.click();
      }
    });
  }

  modal.removeAttribute("hidden");
  modal.setAttribute("aria-hidden", "false");
}

function fecharModalDetalhes() {
  const modal = document.getElementById("modal-detalhes");
  if (!modal) return;
  modal.setAttribute("hidden", "");
  modal.setAttribute("aria-hidden", "true");
}

async function sincronizarEstacoesPorRegiao(regiao, ufPreferida = "", estacaoPreferida = "") {
  const estacoesUrl = resolverUrl("ESTACOES_URL", "/meteo/go/estacoes/");
  estacoesRegiaoCache = [];

  if (estacoesUrl) {
    try {
      const url = new URL(estacoesUrl);
      const regiaoApi = normalizarRegiaoApi(regiao);
      if (regiaoApi) url.searchParams.set("regiao", regiaoApi);

      const response = await fetch(url.toString());
      if (response.ok) {
        const json = await response.json();
        estacoesRegiaoCache = Array.isArray(json?.estacoes) ? json.estacoes : [];
      }
    } catch (err) {
      console.warn("Não foi possível carregar estações da API:", err);
    }
  }

  estacoesRegiaoCache = garantirEstacaoBrasilia(estacoesRegiaoCache, regiao);
  atualizarEstadosPorRegiao(regiao, ufPreferida);
  const ufSelecionada = document.getElementById("select-estado")?.value || "";
  preencherEstacoesPorEstado(ufSelecionada, estacaoPreferida);
}

async function carregarClima() {
  const idRequisicao = ++requisicaoAtualId;
  const filtros = obterFiltrosSelecionados();
  ultimaChaveCarregada = chaveFiltros(filtros);

  const apiUrl = resolverUrl("CLIMA_URL", "/meteo/go/");

  if (!apiUrl) {
    renderizar(buscarDadoLocal(filtros));
    return;
  }

  if (!filtros.estacao) {
    renderizar(criarEstadoSemRegistos(filtros, "Selecione uma estação válida"));
    return;
  }

  setCarregando(true, `Consultando ${filtros.estacao}`);
  try {
    const token = localStorage.getItem("auth_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const { json, semDataNaSelecao, fallbackRegiao } =
      await buscarRegistrosComFallbackData(apiUrl, filtros, headers);

    if (idRequisicao !== requisicaoAtualId) return;

    if (!Array.isArray(json?.registros) || json.registros.length === 0) {
      renderizar(criarEstadoSemRegistos(filtros, `Sem registos na API para ${filtros.estacao}`));
      return;
    }

    renderizar(mapearDadosDaAPI(json, filtros, { semDataNaSelecao, fallbackRegiao }));
  } catch (err) {
    console.error("Falha ao conectar na API:", err);
    if (idRequisicao !== requisicaoAtualId) return;
    renderizar(criarEstadoSemRegistos(filtros, "Falha ao conectar na API"));
  } finally {
    if (idRequisicao === requisicaoAtualId) {
      setCarregando(false);
    }
  }
}

const themeToggle = document.getElementById("theme-toggle");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("theme-dark");
    document.body.classList.toggle("theme-light");
    if (window.parent && window.parent !== window) {
      window.parent.document.body.classList.toggle("theme-dark");
      window.parent.document.body.classList.toggle("theme-light");
    }
  });
}

document.getElementById("btn-abrir-modal")?.addEventListener("click", abrirModalDetalhes);
document.getElementById("btn-fechar-modal")?.addEventListener("click", fecharModalDetalhes);
document.getElementById("modal-detalhes")?.addEventListener("click", (e) => {
  if (e.target.id === "modal-detalhes") fecharModalDetalhes();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharModalDetalhes();
});

const selectRegiao = document.getElementById("select-regiao");
if (selectRegiao) {
  selectRegiao.addEventListener("change", async () => {
    setCarregando(true, "Carregando estações");
    try {
      await sincronizarEstacoesPorRegiao(selectRegiao.value);
      await carregarClima();
    } finally {
      setCarregando(false);
    }
  });
}

document.getElementById("select-estado")?.addEventListener("change", (e) => {
  preencherEstacoesPorEstado(e.target.value);
  carregarClima();
});

document.getElementById("select-estacao")?.addEventListener("change", carregarClima);

const selectData = document.getElementById("select-data");
if (selectData) {
  const aoAlterarData = () => {
    const filtros = obterFiltrosSelecionados();
    if (!filtros.data) return;
    if (chaveFiltros(filtros) === ultimaChaveCarregada) return;
    carregarClima();
  };
  selectData.addEventListener("change", aoAlterarData);
  selectData.addEventListener("input", aoAlterarData);
}

atualizarDataHojeFixa();
atualizarRelogioAgora();
setInterval(atualizarRelogioAgora, 1000);

(async function init() {
  atualizarDataHojeFixa();
  const selectDataInit = document.getElementById("select-data");
  if (selectDataInit) {
    selectDataInit.value = obterHojeIso();
  }
  const selectRegiaoInit = document.getElementById("select-regiao");
  if (selectRegiaoInit) {
    selectRegiaoInit.value = "centro-oeste";
  }

  setCarregando(true, "Carregando Brasília (A001)");
  try {
    await sincronizarEstacoesPorRegiao("centro-oeste", "DF", "A001");
    await carregarClima();
  } finally {
    setCarregando(false);
  }
})();