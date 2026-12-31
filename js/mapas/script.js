// =========================================================
// CONFIGURAÇÕES E CONSTANTES DE MAPA
// =========================================================
const ESTADOS_POR_REGIAO = {
  "centro-oeste": ["DF", "GO", "MT", "MS"],
  sudeste: ["ES", "MG", "RJ", "SP"],
  sul: ["PR", "RS", "SC"],
  nordeste: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"],
  norte: ["AC", "AP", "AM", "PA", "RO", "RR", "TO"]
};

const TODOS_ESTADOS = Array.from(new Set(Object.values(ESTADOS_POR_REGIAO).flat())).sort();

const NOMES_REGIAO = {
  "centro-oeste": "Centro-Oeste",
  sudeste: "Sudeste",
  sul: "Sul",
  nordeste: "Nordeste",
  norte: "Norte"
};

const BOUNDS_REGIAO = {
  "": [[-33.8, -73.9], [5.3, -34.7]],
  "centro-oeste": [[-24.2, -61.6], [-7.3, -45.9]],
  sudeste: [[-25.4, -53.2], [-14.2, -39.6]],
  sul: [[-33.8, -57.7], [-22.5, -48.0]],
  nordeste: [[-18.4, -48.8], [-1.0, -34.7]],
  norte: [[-13.7, -73.9], [5.3, -46.0]]
};

const COORD_UF_FALLBACK = {
  AC: [-9.97, -67.81],
  AL: [-9.66, -35.74],
  AP: [0.03, -51.07],
  AM: [-3.11, -60.02],
  BA: [-12.97, -38.50],
  CE: [-3.73, -38.52],
  DF: [-15.79, -47.93],
  ES: [-20.31, -40.31],
  GO: [-16.68, -49.26],
  MA: [-2.53, -44.30],
  MT: [-15.60, -56.09],
  MS: [-20.46, -54.62],
  MG: [-19.91, -43.93],
  PA: [-1.45, -48.49],
  PB: [-7.11, -34.86],
  PR: [-25.42, -49.27],
  PE: [-8.04, -34.87],
  PI: [-5.09, -42.80],
  RJ: [-22.90, -43.17],
  RN: [-5.79, -35.20],
  RS: [-30.03, -51.22],
  RO: [-8.76, -63.90],
  RR: [2.82, -60.67],
  SC: [-27.59, -48.54],
  SP: [-23.55, -46.63],
  SE: [-10.94, -37.07],
  TO: [-10.25, -48.32]
};

const ESTACOES_FALLBACK = [
  { codigo_wmo: "A001", estacao: "BRASILIA", uf: "DF", regiao: "CO", latitude: -15.789, longitude: -47.925 },
  { codigo_wmo: "A002", estacao: "GOIANIA", uf: "GO", regiao: "CO", latitude: -16.642, longitude: -49.220 },
  { codigo_wmo: "A901", estacao: "CUIABA", uf: "MT", regiao: "CO", latitude: -15.559, longitude: -56.062 },
  { codigo_wmo: "A702", estacao: "CAMPO GRANDE", uf: "MS", regiao: "CO", latitude: -20.447, longitude: -54.723 },
  { codigo_wmo: "A501", estacao: "BELO HORIZONTE", uf: "MG", regiao: "SE", latitude: -19.883, longitude: -43.969 },
  { codigo_wmo: "A701", estacao: "SAO PAULO", uf: "SP", regiao: "SE", latitude: -23.496, longitude: -46.620 }
];

// =========================================================
// ESTADO GLOBAL
// =========================================================
let mapa = null;
let camadaMarcadores = null;
let camadaCalor = null;
let estacoesCache = [];
let registrosPorData = new Map(); // "DD/MM/AAAA" -> Map<codigo, resumo>
let registrosPorHora = new Map(); // "DD/MM/AAAA HH:MM" -> Map<codigo, resumo>
let framesTimeline = [];          // chaves ativas (por horário ou por dia)
let indiceAtual = 0;
let timerAnimacao = null;
let requisicaoAtualId = 0;

// =========================================================
// HELPERS
// =========================================================
function setCarregando(ativo, texto = "Carregando mapa") {
  const overlay = document.getElementById("loading-overlay");
  if (!overlay) return;
  const label = overlay.querySelector(".loading-text");
  if (label) {
    label.innerHTML = `${texto}<span class="loading-dots"></span>`;
  }
  if (ativo) overlay.removeAttribute("hidden");
  else overlay.setAttribute("hidden", "");
}

function resolverUrl(chave, caminhoPadrao) {
  return typeof window.imetResolverUrl === "function"
    ? window.imetResolverUrl(chave, caminhoPadrao)
    : "";
}

function normalizarRegiaoApi(regiao) {
  const mapaReg = {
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
  return mapaReg[chave] || "";
}

function num(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function fmt(valor, casas = 1, sufixo = "") {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return "---";
  return `${Number(valor).toFixed(casas).replace(".", ",")}${sufixo}`;
}

function isoParaBrt(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

function obterHojeIso() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function somarDiasIso(iso, delta) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d + delta);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function normalizarHora(r) {
  const raw = String(r.hora_brt || r.hora_utc || "").trim();
  const m = raw.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return "00:00";
  return `${String(m[1]).padStart(2, "0")}:${m[2]}`;
}

function chaveParaTimestamp(chave) {
  const [data, hora = "00:00"] = String(chave).split(" ");
  const [dd = "01", mm = "01", yyyy = "1970"] = data.split("/");
  const [HH = "00", MM = "00"] = hora.split(":");
  return new Date(Number(yyyy), Number(mm) - 1, Number(dd), Number(HH), Number(MM)).getTime();
}

function gerarIntervaloDatasBrt(isoInicio, isoFim) {
  if (!isoInicio && !isoFim) return [isoParaBrt(obterHojeIso())];
  const ini = isoInicio || isoFim;
  const fim = isoFim || isoInicio;
  const [y1, m1, d1] = ini.split("-").map(Number);
  const [y2, m2, d2] = fim.split("-").map(Number);
  const dtIni = new Date(y1, m1 - 1, d1);
  const dtFim = new Date(y2, m2 - 1, d2);

  if (dtIni > dtFim) return gerarIntervaloDatasBrt(fim, ini);

  const lista = [];
  const cursor = new Date(dtIni);
  while (cursor <= dtFim && lista.length < 180) {
    const dd = String(cursor.getDate()).padStart(2, "0");
    const mm = String(cursor.getMonth() + 1).padStart(2, "0");
    const yyyy = cursor.getFullYear();
    lista.push(`${dd}/${mm}/${yyyy}`);
    cursor.setDate(cursor.getDate() + 1);
  }
  return lista;
}

function corPorValor(valor, variavel) {
  if (valor === null || valor === undefined) return "#94a3b8";
  if (variavel === "chuva") {
    if (valor <= 0) return "#94a3b8";
    if (valor < 2) return "#38bdf8";
    if (valor < 10) return "#22c55e";
    if (valor < 25) return "#f59e0b";
    return "#ef4444";
  }
  if (variavel === "umid") {
    if (valor < 30) return "#ef4444";
    if (valor < 50) return "#f59e0b";
    if (valor < 75) return "#22c55e";
    return "#38bdf8";
  }
  if (valor < 18) return "#38bdf8";
  if (valor < 25) return "#22c55e";
  if (valor < 31) return "#f59e0b";
  return "#ef4444";
}

function normalizarIntensidade(valor, variavel) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return null;

  if (variavel === "chuva") {
    if (valor <= 0) return null;
    return Math.min(1, Math.max(0.15, valor / 25));
  }
  if (variavel === "umid") {
    return Math.min(1, Math.max(0.05, valor / 100));
  }
  return Math.min(1, Math.max(0.05, (valor - 10) / 30));
}

function gradientePorVariavel(variavel) {
  if (variavel === "chuva") {
    return { 0.2: "#38bdf8", 0.5: "#2563eb", 0.8: "#1d4ed8", 1.0: "#312e81" };
  }
  if (variavel === "umid") {
    return { 0.2: "#f59e0b", 0.5: "#22c55e", 0.8: "#06b6d4", 1.0: "#0284c7" };
  }
  return { 0.2: "#38bdf8", 0.45: "#22c55e", 0.7: "#f59e0b", 1.0: "#ef4444" };
}

function obterFiltros() {
  return {
    regiao: document.getElementById("mapa-regiao")?.value ?? "",
    estado: (document.getElementById("mapa-estado")?.value ?? "").trim().toUpperCase(),
    estacao: (document.getElementById("mapa-estacao")?.value ?? "").trim().toUpperCase(),
    dataInicio: document.getElementById("mapa-data-inicio")?.value ?? "",
    dataFim: document.getElementById("mapa-data-fim")?.value ?? "",
    variavel: document.getElementById("mapa-variavel")?.value ?? "temp",
    modo: document.getElementById("mapa-modo")?.value ?? "heatmap",
    granularidade: document.getElementById("mapa-granularidade")?.value ?? "hora"
  };
}

// =========================================================
// INICIALIZAÇÃO DO MAPA LEAFLET
// =========================================================
function iniciarMapa() {
  mapa = L.map("mapa-canvas", {
    center: [-15.79, -47.93],
    zoom: 5,
    scrollWheelZoom: true
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap",
    maxZoom: 18
  }).addTo(mapa);

  camadaMarcadores = L.layerGroup().addTo(mapa);

  if (typeof L.heatLayer === "function") {
    camadaCalor = L.heatLayer([], {
      radius: 42,
      blur: 30,
      maxZoom: 10,
      minOpacity: 0.35
    }).addTo(mapa);
  }
}

// =========================================================
// FILTROS EM CASCATA (REGIÃO -> ESTADO -> ESTAÇÃO)
// =========================================================
function atualizarSelectEstados(regiao) {
  const selectEstado = document.getElementById("mapa-estado");
  if (!selectEstado) return;

  const baseUfs = regiao ? (ESTADOS_POR_REGIAO[regiao] || []) : TODOS_ESTADOS;
  const ufsCache = Array.from(
    new Set(estacoesCache.map((e) => String(e.uf || "").toUpperCase()).filter((uf) => baseUfs.includes(uf)))
  ).sort();

  const ufs = ufsCache.length ? ufsCache : baseUfs;
  const atual = selectEstado.value;

  selectEstado.innerHTML =
    `<option value="">Todos os estados</option>` +
    ufs.map((uf) => `<option value="${uf}">${uf}</option>`).join("");

  selectEstado.value = ufs.includes(atual) ? atual : "";
}

function atualizarSelectEstacoes(uf) {
  const selectEstacao = document.getElementById("mapa-estacao");
  if (!selectEstacao) return;

  const filtradas = uf
    ? estacoesCache.filter((e) => String(e.uf || "").toUpperCase() === uf)
    : estacoesCache;

  const atual = selectEstacao.value;

  selectEstacao.innerHTML =
    `<option value="">Todas as estações</option>` +
    filtradas
      .map((e) => {
        const cod = String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase();
        const nome = String(e.estacao ?? e.nome ?? cod).trim();
        return `<option value="${cod}">${cod} - ${nome}</option>`;
      })
      .join("");

  const existe = filtradas.some(
    (e) => String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase() === atual
  );
  selectEstacao.value = existe ? atual : "";
}

function obterEstacoesFiltradas(filtros) {
  return estacoesCache.filter((e) => {
    const cod = String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase();
    const uf = String(e.uf ?? "").trim().toUpperCase();
    if (filtros.estacao && cod !== filtros.estacao) return false;
    if (filtros.estado && uf !== filtros.estado) return false;
    return true;
  });
}

function coordenadasEstacao(est) {
  const lat = num(est.latitude ?? est.lat ?? est.VL_LATITUDE);
  const lon = num(est.longitude ?? est.lon ?? est.VL_LONGITUDE);
  if (lat !== null && lon !== null) return [lat, lon];

  const uf = String(est.uf || "").toUpperCase();
  if (COORD_UF_FALLBACK[uf]) return COORD_UF_FALLBACK[uf];
  return [-15.79, -47.93];
}

// =========================================================
// BUSCA NA API + AGRUPAMENTO POR DATA E POR HORÁRIO
// =========================================================
async function carregarListaEstacoes(regiao) {
  const urlBase = resolverUrl("ESTACOES_URL", "/meteo/go/estacoes/");
  let lista = [];

  if (urlBase) {
    try {
      const url = new URL(urlBase);
      const regApi = normalizarRegiaoApi(regiao);
      if (regApi) url.searchParams.set("regiao", regApi);

      const res = await fetch(url.toString());
      if (res.ok) {
        const json = await res.json();
        lista = Array.isArray(json?.estacoes) ? json.estacoes : [];
      }
    } catch (err) {
      console.warn("Falha ao buscar estações:", err);
    }
  }

  if (!lista.length) {
    const regApi = normalizarRegiaoApi(regiao);
    lista = regApi
      ? ESTACOES_FALLBACK.filter((e) => e.regiao === regApi)
      : [...ESTACOES_FALLBACK];
  }

  estacoesCache = lista;
  atualizarSelectEstados(regiao);
  atualizarSelectEstacoes(document.getElementById("mapa-estado")?.value || "");
}

function agruparRegistros(registros) {
  const porDataRaw = new Map();
  const porHoraRaw = new Map();

  const acumular = (mapaDestino, chave, r) => {
    const cod = String(r.codigo || r.codigo_wmo || "").trim().toUpperCase();
    if (!cod) return;

    if (!mapaDestino.has(chave)) mapaDestino.set(chave, new Map());
    const porEst = mapaDestino.get(chave);
    if (!porEst.has(cod)) {
      porEst.set(cod, { temps: [], umids: [], chuvas: [], lat: null, lon: null, nome: r.estacao || cod });
    }
    const item = porEst.get(cod);
    const t = num(r.temp_inst_c);
    const u = num(r.umid_inst_pct);
    const c = num(r.chuva_mm);
    if (t !== null) item.temps.push(t);
    if (u !== null) item.umids.push(u);
    if (c !== null) item.chuvas.push(c);
    if (item.lat === null) item.lat = num(r.latitude ?? r.lat);
    if (item.lon === null) item.lon = num(r.longitude ?? r.lon);
  };

  for (const r of registros) {
    const data = String(r.data_brt || "").trim();
    if (!data) continue;
    const hora = normalizarHora(r);
    acumular(porDataRaw, data, r);
    acumular(porHoraRaw, `${data} ${hora}`, r);
  }

  const consolidar = (mapaOrigem, somarChuva) => {
    const saida = new Map();
    for (const [chave, estMap] of mapaOrigem.entries()) {
      const resumoFrame = new Map();
      for (const [cod, info] of estMap.entries()) {
        const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
        const aggChuva = somarChuva
          ? (info.chuvas.length ? info.chuvas.reduce((a, b) => a + b, 0) : null)
          : avg(info.chuvas);
        resumoFrame.set(cod, {
          nome: info.nome,
          temp: avg(info.temps),
          umid: avg(info.umids),
          chuva: aggChuva,
          lat: info.lat,
          lon: info.lon
        });
      }
      saida.set(chave, resumoFrame);
    }
    return saida;
  };

  return {
    porData: consolidar(porDataRaw, true),
    porHora: consolidar(porHoraRaw, false)
  };
}

function reconstruirTimeline(filtros) {
  if (filtros.granularidade === "hora") {
    framesTimeline = Array.from(registrosPorHora.keys()).sort(
      (a, b) => chaveParaTimestamp(a) - chaveParaTimestamp(b)
    );
    if (!framesTimeline.length) {
      framesTimeline = gerarIntervaloDatasBrt(filtros.dataInicio, filtros.dataFim);
    }
  } else {
    framesTimeline = gerarIntervaloDatasBrt(filtros.dataInicio, filtros.dataFim);
  }

  const slider = document.getElementById("mapa-timeline");
  if (slider) {
    slider.min = "0";
    slider.max = String(Math.max(0, framesTimeline.length - 1));
    slider.value = "0";
  }
  indiceAtual = 0;
}

async function carregarDadosMapa(ajustarZoom = true) {
  pararAnimacao();
  const idReq = ++requisicaoAtualId;
  const filtros = obterFiltros();

  atualizarSubtitulo(filtros);

  const apiUrl = resolverUrl("CLIMA_URL", "/meteo/go/");
  registrosPorData = new Map();
  registrosPorHora = new Map();

  if (apiUrl) {
    setCarregando(true, "Carregando dados do mapa");
    try {
      const url = new URL(apiUrl);
      const regApi = normalizarRegiaoApi(filtros.regiao);
      if (regApi) url.searchParams.set("regiao", regApi);
      if (filtros.estado) url.searchParams.set("uf", filtros.estado);
      if (filtros.estacao) url.searchParams.set("codigo", filtros.estacao);
      if (filtros.dataInicio) url.searchParams.set("data_inicio", isoParaBrt(filtros.dataInicio));
      if (filtros.dataFim) url.searchParams.set("data_fim", isoParaBrt(filtros.dataFim));
      url.searchParams.set("limite", "1000");

      const token = localStorage.getItem("auth_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(url.toString(), { headers });
      if (res.ok && idReq === requisicaoAtualId) {
        const json = await res.json();
        const regs = Array.isArray(json?.registros) ? json.registros : [];
        const agrupado = agruparRegistros(regs);
        registrosPorData = agrupado.porData;
        registrosPorHora = agrupado.porHora;
      }
    } catch (err) {
      console.warn("Erro ao consultar API para o mapa:", err);
    } finally {
      if (idReq === requisicaoAtualId) setCarregando(false);
    }
  }

  if (idReq !== requisicaoAtualId) return;
  reconstruirTimeline(filtros);
  desenharFrame(0, ajustarZoom);
}

function atualizarSubtitulo(filtros) {
  const el = document.getElementById("mapa-subtitulo");
  if (!el) return;
  const partes = [];
  partes.push(filtros.regiao ? `Região: ${NOMES_REGIAO[filtros.regiao] || filtros.regiao}` : "Todo o Brasil");
  if (filtros.estado) partes.push(`UF: ${filtros.estado}`);
  if (filtros.estacao) partes.push(`Estação: ${filtros.estacao}`);
  el.textContent = partes.join(" · ");
}

// =========================================================
// RENDERIZAÇÃO DE UM FRAME (HORÁRIO OU DATA) NO MAPA
// =========================================================
function desenharFrame(indice, ajustarZoom = false) {
  if (!mapa || !camadaMarcadores) return;
  camadaMarcadores.clearLayers();

  const filtros = obterFiltros();
  const chaveFrame = framesTimeline[indice] || "--/--/----";
  const labelData = document.getElementById("mapa-data-atual");
  if (labelData) labelData.textContent = chaveFrame;

  const dadosFrame =
    filtros.granularidade === "hora"
      ? (registrosPorHora.get(chaveFrame) || new Map())
      : (registrosPorData.get(chaveFrame) || new Map());

  const estacoes = obterEstacoesFiltradas(filtros);
  const pontos = [];
  const pontosCalor = [];
  const mostrarMarcadores = filtros.modo === "markers" || filtros.modo === "hybrid" || !camadaCalor;

  for (const est of estacoes) {
    const cod = String(est.codigo_wmo ?? est.codigo ?? "").trim().toUpperCase();
    const nome = String(est.estacao ?? est.nome ?? cod).trim();
    const uf = String(est.uf ?? "").trim().toUpperCase();
    const resumo = dadosFrame.get(cod) || null;

    const coords =
      resumo && resumo.lat !== null && resumo.lon !== null
        ? [resumo.lat, resumo.lon]
        : coordenadasEstacao(est);

    pontos.push(coords);

    const valorVar = resumo ? resumo[filtros.variavel] : null;
    const intensidade = normalizarIntensidade(valorVar, filtros.variavel);
    if (intensidade !== null) {
      pontosCalor.push([coords[0], coords[1], intensidade]);
    }

    if (mostrarMarcadores) {
      const cor = corPorValor(valorVar, filtros.variavel);
      const marcador = L.circleMarker(coords, {
        radius: filtros.estacao ? 12 : 8,
        color: "#ffffff",
        weight: 1.5,
        fillColor: cor,
        fillOpacity: 0.9
      });

      marcador.bindPopup(`
        <strong>${cod} - ${nome} (${uf})</strong><br/>
        <small>Ref.: ${chaveFrame}</small><br/>
        Temp.: <b>${fmt(resumo?.temp, 1, "°C")}</b><br/>
        Umidade: <b>${fmt(resumo?.umid, 0, "%")}</b><br/>
        Chuva: <b>${fmt(resumo?.chuva, 1, " mm")}</b>
      `);

      marcador.addTo(camadaMarcadores);
    }
  }

  if (camadaCalor) {
    camadaCalor.setOptions({
      gradient: gradientePorVariavel(filtros.variavel),
      radius: filtros.estacao ? 58 : 42,
      blur: filtros.estacao ? 38 : 30
    });
    camadaCalor.setLatLngs(filtros.modo === "markers" ? [] : pontosCalor);
  }

  if (ajustarZoom) {
    if (pontos.length === 1) {
      mapa.setView(pontos[0], 10);
    } else if (pontos.length > 1) {
      mapa.fitBounds(pontos, { padding: [32, 32], maxZoom: 9 });
    } else {
      const bounds = BOUNDS_REGIAO[filtros.regiao] || BOUNDS_REGIAO[""];
      mapa.fitBounds(bounds, { padding: [20, 20] });
    }
  }
}

// =========================================================
// ANIMAÇÃO (PLAY / PAUSE)
// =========================================================
function iniciarAnimacao() {
  if (framesTimeline.length <= 1) return;
  const btn = document.getElementById("btn-play-mapa");
  const vel = Number(document.getElementById("mapa-velocidade")?.value || 1000);
  if (btn) btn.textContent = "⏸ Pausar";

  timerAnimacao = setInterval(() => {
    indiceAtual = (indiceAtual + 1) % framesTimeline.length;
    const slider = document.getElementById("mapa-timeline");
    if (slider) slider.value = String(indiceAtual);
    desenharFrame(indiceAtual, false);
  }, vel);
}

function pararAnimacao() {
  if (timerAnimacao) {
    clearInterval(timerAnimacao);
    timerAnimacao = null;
  }
  const btn = document.getElementById("btn-play-mapa");
  if (btn) btn.textContent = "▶ Animar";
}

// =========================================================
// EVENTOS E INIT
// =========================================================
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  document.body.classList.toggle("theme-dark");
  document.body.classList.toggle("theme-light");
  if (window.parent && window.parent !== window) {
    window.parent.document.body.classList.toggle("theme-dark");
    window.parent.document.body.classList.toggle("theme-light");
  }
});

document.getElementById("mapa-regiao")?.addEventListener("change", async (e) => {
  await carregarListaEstacoes(e.target.value);
  carregarDadosMapa(true);
});

document.getElementById("mapa-estado")?.addEventListener("change", (e) => {
  atualizarSelectEstacoes(e.target.value);
  carregarDadosMapa(true);
});

document.getElementById("mapa-estacao")?.addEventListener("change", () => {
  carregarDadosMapa(true);
});

document.getElementById("mapa-data-inicio")?.addEventListener("change", () => carregarDadosMapa(false));
document.getElementById("mapa-data-fim")?.addEventListener("change", () => carregarDadosMapa(false));
document.getElementById("mapa-variavel")?.addEventListener("change", () => desenharFrame(indiceAtual, false));
document.getElementById("mapa-modo")?.addEventListener("change", () => desenharFrame(indiceAtual, false));

document.getElementById("mapa-granularidade")?.addEventListener("change", () => {
  pararAnimacao();
  reconstruirTimeline(obterFiltros());
  desenharFrame(0, false);
});

document.getElementById("mapa-timeline")?.addEventListener("input", (e) => {
  pararAnimacao();
  indiceAtual = Number(e.target.value || 0);
  desenharFrame(indiceAtual, false);
});

document.getElementById("btn-play-mapa")?.addEventListener("click", () => {
  if (timerAnimacao) pararAnimacao();
  else iniciarAnimacao();
});

document.getElementById("mapa-velocidade")?.addEventListener("change", () => {
  if (timerAnimacao) {
    pararAnimacao();
    iniciarAnimacao();
  }
});

(async function init() {
  const hoje = obterHojeIso();
  const ini = document.getElementById("mapa-data-inicio");
  const fim = document.getElementById("mapa-data-fim");
  if (ini) ini.value = somarDiasIso(hoje, -6);
  if (fim) fim.value = hoje;

  iniciarMapa();
  await carregarListaEstacoes("centro-oeste");
  await carregarDadosMapa(true);
})();