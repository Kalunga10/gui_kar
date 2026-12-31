// =========================================================
// CONFIGURAÇÕES E CONSTANTES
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

const ESTACAO_BRASILIA = {
  codigo_wmo: "A001",
  codigo: "A001",
  estacao: "BRASILIA",
  uf: "DF",
  regiao: "CO"
};

// =========================================================
// ESTADO GLOBAL
// =========================================================
let estacoesCache = [];
let charts = {};
let ultimaSerie = null;
let requisicaoAtualId = 0;

// =========================================================
// HELPERS
// =========================================================
function setCarregando(ativo, texto = "Carregando gráficos") {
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

function media(arr) {
  const validos = arr.filter((v) => v !== null && !Number.isNaN(v));
  if (!validos.length) return null;
  return Number((validos.reduce((a, b) => a + b, 0) / validos.length).toFixed(2));
}

function soma(arr) {
  const validos = arr.filter((v) => v !== null && !Number.isNaN(v));
  if (!validos.length) return null;
  return Number(validos.reduce((a, b) => a + b, 0).toFixed(2));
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

function normalizarHora(r) {
  const raw = String(r.hora_brt || r.hora_utc || "").trim();
  const m = raw.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return "00:00";
  return `${String(m[1]).padStart(2, "0")}:${m[2]}`;
}

function obterFiltros() {
  return {
    regiao: document.getElementById("graf-regiao")?.value ?? "",
    estado: (document.getElementById("graf-estado")?.value ?? "").trim().toUpperCase(),
    estacao: (document.getElementById("graf-estacao")?.value ?? "").trim().toUpperCase(),
    data: document.getElementById("graf-data")?.value ?? ""
  };
}

function coresTema() {
  const claro = document.body.classList.contains("theme-light");
  return {
    claro,
    bg: claro ? "#fafcfd" : "#293d50",
    texto: claro ? "#067896" : "#f1f5f9",
    muted: claro ? "#0b7e9c" : "#cbd5e1",
    grade: claro ? "rgba(6, 120, 150, 0.14)" : "rgba(255, 255, 255, 0.12)"
  };
}

function atualizarSubtitulo(filtros, totalRegs = 0) {
  const el = document.getElementById("graf-subtitulo");
  if (!el) return;
  const partes = [];
  partes.push(filtros.regiao ? `Região: ${NOMES_REGIAO[filtros.regiao] || filtros.regiao}` : "Todas as regiões");
  if (filtros.estado) partes.push(`UF: ${filtros.estado}`);
  if (filtros.estacao) partes.push(`Estação: ${filtros.estacao}`);
  if (filtros.data) partes.push(`Data: ${isoParaBrt(filtros.data)}`);
  partes.push(`${totalRegs} ${totalRegs === 1 ? "registro" : "registros"}`);
  el.textContent = partes.join(" · ");
}

// =========================================================
// FILTROS EM CASCATA (REGIÃO -> ESTADO -> ESTAÇÃO)
// =========================================================
function atualizarSelectEstados(regiao, ufPreferida = "") {
  const selectEstado = document.getElementById("graf-estado");
  if (!selectEstado) return;

  const baseUfs = regiao ? (ESTADOS_POR_REGIAO[regiao] || []) : TODOS_ESTADOS;
  const ufsCache = Array.from(
    new Set(estacoesCache.map((e) => String(e.uf || "").toUpperCase()).filter((uf) => baseUfs.includes(uf)))
  ).sort();

  const ufs = ufsCache.length ? ufsCache : baseUfs;
  const atual = (ufPreferida || selectEstado.value || "").toUpperCase();

  selectEstado.innerHTML =
    `<option value="">Todos os estados</option>` +
    ufs.map((uf) => `<option value="${uf}">${uf}</option>`).join("");

  if (ufs.includes(atual)) selectEstado.value = atual;
  else if (regiao === "centro-oeste" && ufs.includes("DF")) selectEstado.value = "DF";
  else selectEstado.value = "";
}

function atualizarSelectEstacoes(uf, estacaoPreferida = "") {
  const selectEstacao = document.getElementById("graf-estacao");
  if (!selectEstacao) return;

  const filtradas = uf
    ? estacoesCache.filter((e) => String(e.uf || "").toUpperCase() === uf)
    : estacoesCache;

  const atual = (estacaoPreferida || selectEstacao.value || "").toUpperCase();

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

async function carregarListaEstacoes(regiao, ufPreferida = "", estacaoPreferida = "") {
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

  if (normalizarRegiaoApi(regiao) === "CO" && !lista.some((e) => String(e.codigo_wmo || "").toUpperCase() === "A001")) {
    lista.unshift(ESTACAO_BRASILIA);
  }

  estacoesCache = lista;
  atualizarSelectEstados(regiao, ufPreferida);
  const ufSelecionada = document.getElementById("graf-estado")?.value || "";
  atualizarSelectEstacoes(ufSelecionada, estacaoPreferida);
}

// =========================================================
// AGREGAÇÃO DOS DADOS POR HORÁRIO
// =========================================================
function montarSeriePorHora(registros) {
  const porHora = new Map();

  for (const r of registros) {
    const hora = normalizarHora(r);
    if (!porHora.has(hora)) {
      porHora.set(hora, {
        tempInst: [], tempMax: [], tempMin: [],
        umidInst: [], umidMax: [], umidMin: [],
        orvInst: [], orvMax: [], orvMin: [],
        presInst: [], presMax: [], presMin: [],
        chuva: [],
        ventoVel: [], ventoRaj: [], ventoDir: [],
        radiacao: []
      });
    }
    const b = porHora.get(hora);
    const push = (arr, val) => { const n = num(val); if (n !== null) arr.push(n); };

    push(b.tempInst, r.temp_inst_c);
    push(b.tempMax, r.temp_max_c);
    push(b.tempMin, r.temp_min_c);

    push(b.umidInst, r.umid_inst_pct);
    push(b.umidMax, r.umid_max_pct);
    push(b.umidMin, r.umid_min_pct);

    push(b.orvInst, r.pto_orvalho_inst_c);
    push(b.orvMax, r.pto_orvalho_max_c);
    push(b.orvMin, r.pto_orvalho_min_c);

    push(b.presInst, r.pressao_inst_hpa);
    push(b.presMax, r.pressao_max_hpa);
    push(b.presMin, r.pressao_min_hpa);

    push(b.chuva, r.chuva_mm);
    push(b.ventoVel, r.vento_vel_ms);
    push(b.ventoRaj, r.vento_raj_ms);
    push(b.ventoDir, r.vento_dir_graus);
    push(b.radiacao, r.radiacao_kj_m2);
  }

  const labels = Array.from(porHora.keys()).sort();
  const pick = (fn) => labels.map((h) => fn(porHora.get(h)));

  return {
    labels,
    tempMax: pick((b) => media(b.tempMax)),
    tempMedia: pick((b) => media(b.tempInst)),
    tempMin: pick((b) => media(b.tempMin)),

    umidMax: pick((b) => media(b.umidMax)),
    umidMedia: pick((b) => media(b.umidInst)),
    umidMin: pick((b) => media(b.umidMin)),

    orvMax: pick((b) => media(b.orvMax)),
    orvMedia: pick((b) => media(b.orvInst)),
    orvMin: pick((b) => media(b.orvMin)),

    presMax: pick((b) => media(b.presMax)),
    presMedia: pick((b) => media(b.presInst)),
    presMin: pick((b) => media(b.presMin)),

    chuva: pick((b) => soma(b.chuva)),
    ventoVel: pick((b) => media(b.ventoVel)),
    ventoRaj: pick((b) => media(b.ventoRaj)),
    ventoDir: pick((b) => media(b.ventoDir)),
    radiacao: pick((b) => media(b.radiacao))
  };
}

// =========================================================
// CRIAÇÃO / ATUALIZAÇÃO DOS GRÁFICOS (CHART.JS)
// =========================================================
function destruirGraficos() {
  Object.values(charts).forEach((c) => c?.destroy());
  charts = {};
}

function opcoesBase(unidadeY = "") {
  const t = coresTema();
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        labels: { color: t.texto, boxWidth: 12, font: { weight: "600" } }
      },
      tooltip: {
        callbacks: {
          label(ctx) {
            const v = ctx.parsed.y;
            if (v === null || v === undefined) return `${ctx.dataset.label}: ---`;
            return `${ctx.dataset.label}: ${v.toFixed(1).replace(".", ",")}${unidadeY}`;
          }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: t.muted },
        grid: { color: t.grade }
      },
      y: {
        ticks: { color: t.muted },
        grid: { color: t.grade }
      }
    }
  };
}

function dsLinha(label, data, color, dashed = false) {
  return {
    label,
    data,
    borderColor: color,
    backgroundColor: color + "22",
    borderWidth: 2,
    borderDash: dashed ? [5, 4] : [],
    pointRadius: 3,
    pointHoverRadius: 5,
    spanGaps: true,
    tension: 0.25,
    fill: false
  };
}

function renderizarTodosGraficos(serie) {
  ultimaSerie = serie;
  destruirGraficos();
  if (typeof Chart === "undefined") return;

  const criar = (chave, canvasId, config) => {
    const el = document.getElementById(canvasId);
    if (!el) return;
    charts[chave] = new Chart(el.getContext("2d"), config);
  };

  // 1. Temperatura
  criar("temp", "chart-temp", {
    type: "line",
    data: {
      labels: serie.labels,
      datasets: [
        dsLinha("Máxima (°C)", serie.tempMax, "#ef4444"),
        dsLinha("Média (°C)", serie.tempMedia, "#f59e0b"),
        dsLinha("Mínima (°C)", serie.tempMin, "#38bdf8")
      ]
    },
    options: opcoesBase(" °C")
  });

  // 2. Umidade Relativa
  criar("umid", "chart-umid", {
    type: "line",
    data: {
      labels: serie.labels,
      datasets: [
        dsLinha("Máxima (%)", serie.umidMax, "#0284c7"),
        dsLinha("Média (%)", serie.umidMedia, "#22c55e"),
        dsLinha("Mínima (%)", serie.umidMin, "#f97316")
      ]
    },
    options: opcoesBase(" %")
  });

  // 3. Ponto de Orvalho
  criar("orvalho", "chart-orvalho", {
    type: "line",
    data: {
      labels: serie.labels,
      datasets: [
        dsLinha("Máximo (°C)", serie.orvMax, "#8b5cf6"),
        dsLinha("Média (°C)", serie.orvMedia, "#06b6d4"),
        dsLinha("Mínimo (°C)", serie.orvMin, "#64748b", true)
      ]
    },
    options: opcoesBase(" °C")
  });

  // 4. Pressão Atmosférica
  criar("pressao", "chart-pressao", {
    type: "line",
    data: {
      labels: serie.labels,
      datasets: [
        dsLinha("Máxima (hPa)", serie.presMax, "#ec4899"),
        dsLinha("Média (hPa)", serie.presMedia, "#eab308"),
        dsLinha("Mínima (hPa)", serie.presMin, "#14b8a6")
      ]
    },
    options: opcoesBase(" hPa")
  });

  // 5. Chuva
  criar("chuva", "chart-chuva", {
    type: "bar",
    data: {
      labels: serie.labels,
      datasets: [
        {
          label: "Chuva (mm)",
          data: serie.chuva,
          backgroundColor: "#38bdf8bb",
          borderColor: "#0284c7",
          borderWidth: 1,
          borderRadius: 4
        }
      ]
    },
    options: opcoesBase(" mm")
  });

  // 6. Vento
  criar("vento", "chart-vento", {
    type: "line",
    data: {
      labels: serie.labels,
      datasets: [
        dsLinha("Velocidade (m/s)", serie.ventoVel, "#22c55e"),
        dsLinha("Rajada (m/s)", serie.ventoRaj, "#ef4444", true)
      ]
    },
    options: opcoesBase(" m/s")
  });

  // 7. Radiação Solar
  criar("radiacao", "chart-radiacao", {
    type: "line",
    data: {
      labels: serie.labels,
      datasets: [
        {
          ...dsLinha("Radiação (kJ/m²)", serie.radiacao, "#f59e0b"),
          fill: true
        }
      ]
    },
    options: opcoesBase(" kJ/m²")
  });

  // 8. Direção do Vento
  criar("ventoDir", "chart-vento-dir", {
    type: "line",
    data: {
      labels: serie.labels,
      datasets: [dsLinha("Direção (°)", serie.ventoDir, "#a855f7")]
    },
    options: opcoesBase("°")
  });
}

// =========================================================
// EXPORTAÇÃO PNG DE CADA GRÁFICO (COM CABEÇALHO DO FILTRO)
// =========================================================
function exportarGraficoPng(chaveChart) {
  const chart = charts[chaveChart];
  if (!chart) {
    alert("Gráfico ainda não carregado.");
    return;
  }

  const filtros = obterFiltros();
  const tema = coresTema();
  const src = chart.canvas;

  const headerH = 54;
  const out = document.createElement("canvas");
  out.width = src.width;
  out.height = src.height + headerH;

  const ctx = out.getContext("2d");
  ctx.fillStyle = tema.bg;
  ctx.fillRect(0, 0, out.width, out.height);

  ctx.fillStyle = tema.texto;
  ctx.font = "bold 20px Segoe UI, sans-serif";
  const titulos = {
    temp: "Temperatura (°C) — Máx, Média e Mín",
    umid: "Umidade Relativa (%) — Máx, Média e Mín",
    orvalho: "Ponto de Orvalho (°C)",
    pressao: "Pressão Atmosférica (hPa)",
    chuva: "Precipitação / Chuva (mm)",
    vento: "Vento (m/s) — Velocidade e Rajada",
    radiacao: "Radiação Solar (kJ/m²)",
    ventoDir: "Direção do Vento (°)"
  };
  ctx.fillText(titulos[chaveChart] || chaveChart, 18, 26);

  const info = [
    filtros.regiao ? (NOMES_REGIAO[filtros.regiao] || filtros.regiao) : "Brasil",
    filtros.estado || "Todas UFs",
    filtros.estacao || "Todas estações",
    isoParaBrt(filtros.data) || "Sem data"
  ].join(" · ");

  ctx.fillStyle = tema.muted;
  ctx.font = "600 13px Segoe UI, sans-serif";
  ctx.fillText(info, 18, 45);

  ctx.drawImage(src, 0, headerH);

  const nome = `grafico-${chaveChart}-${filtros.estacao || filtros.estado || filtros.regiao || "brasil"}-${filtros.data || "data"}.png`;
  const a = document.createElement("a");
  a.href = out.toDataURL("image/png");
  a.download = nome.toLowerCase();
  a.click();
}

// =========================================================
// MAXIMIZAR / REDUZIR CADA CARD DE GRÁFICO
// =========================================================
function configurarBotoesCard() {
  document.querySelectorAll('[data-action="png"]').forEach((btn) => {
    btn.addEventListener("click", () => exportarGraficoPng(btn.dataset.chart));
  });

  document.querySelectorAll('[data-action="expand"]').forEach((btn) => {
    btn.addEventListener("click", async () => {
      const card = document.getElementById(btn.dataset.card);
      if (!card) return;

      const ativo = document.fullscreenElement === card || card.classList.contains("is-fullscreen");

      const atualizarIcone = (expandido) => {
        btn.setAttribute("aria-pressed", String(expandido));
        btn.title = expandido ? "Reduzir gráfico" : "Maximizar gráfico";
        const icon = btn.querySelector(".expand-icon");
        const label = btn.querySelector(".expand-label");
        if (icon) icon.textContent = expandido ? "⤡" : "⤢";
        if (label) label.textContent = expandido ? "Reduzir" : "Maximizar";
        setTimeout(() => Object.values(charts).forEach((c) => c?.resize()), 120);
      };

      if (ativo) {
        if (document.fullscreenElement === card && document.exitFullscreen) {
          try { await document.exitFullscreen(); } catch (_) {}
        }
        card.classList.remove("is-fullscreen");
        atualizarIcone(false);
        return;
      }

      if (card.requestFullscreen) {
        try {
          await card.requestFullscreen();
          atualizarIcone(true);
          return;
        } catch (_) {
          // fallback CSS quando em iframe sem permissão de Fullscreen API
        }
      }
      card.classList.add("is-fullscreen");
      atualizarIcone(true);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    document.querySelectorAll(".chart-card.is-fullscreen").forEach((card) => {
      card.classList.remove("is-fullscreen");
      const btn = card.querySelector('[data-action="expand"]');
      if (btn) {
        btn.setAttribute("aria-pressed", "false");
        const icon = btn.querySelector(".expand-icon");
        const label = btn.querySelector(".expand-label");
        if (icon) icon.textContent = "⤢";
        if (label) label.textContent = "Maximizar";
      }
    });
    setTimeout(() => Object.values(charts).forEach((c) => c?.resize()), 120);
  });
}

// =========================================================
// BUSCA NA API
// =========================================================
async function carregarDadosGraficos() {
  const idReq = ++requisicaoAtualId;
  const filtros = obterFiltros();
  const apiUrl = resolverUrl("CLIMA_URL", "/meteo/go/");

  if (!apiUrl) {
    atualizarSubtitulo(filtros, 0);
    renderizarTodosGraficos(montarSeriePorHora([]));
    return;
  }

  setCarregando(true, "Carregando gráficos");
  try {
    const url = new URL(apiUrl);
    const regApi = normalizarRegiaoApi(filtros.regiao);
    if (regApi) url.searchParams.set("regiao", regApi);
    if (filtros.estado) url.searchParams.set("uf", filtros.estado);
    if (filtros.estacao) url.searchParams.set("codigo", filtros.estacao);
    if (filtros.data) url.searchParams.set("data_brt", isoParaBrt(filtros.data));
    url.searchParams.set("limite", "2000");

    const token = localStorage.getItem("auth_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const res = await fetch(url.toString(), { headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    if (idReq !== requisicaoAtualId) return;

    const regs = Array.isArray(json?.registros) ? json.registros : [];
    atualizarSubtitulo(filtros, regs.length);
    renderizarTodosGraficos(montarSeriePorHora(regs));
  } catch (err) {
    console.warn("Erro ao carregar dados dos gráficos:", err);
    if (idReq === requisicaoAtualId) {
      atualizarSubtitulo(filtros, 0);
      renderizarTodosGraficos(montarSeriePorHora([]));
    }
  } finally {
    if (idReq === requisicaoAtualId) setCarregando(false);
  }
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
  if (ultimaSerie) renderizarTodosGraficos(ultimaSerie);
});

document.getElementById("graf-regiao")?.addEventListener("change", async (e) => {
  await carregarListaEstacoes(e.target.value);
  carregarDadosGraficos();
});

document.getElementById("graf-estado")?.addEventListener("change", (e) => {
  atualizarSelectEstacoes(e.target.value);
  carregarDadosGraficos();
});

document.getElementById("graf-estacao")?.addEventListener("change", carregarDadosGraficos);
document.getElementById("graf-data")?.addEventListener("change", carregarDadosGraficos);
document.getElementById("btn-atualizar-graficos")?.addEventListener("click", carregarDadosGraficos);

(async function init() {
  const dataEl = document.getElementById("graf-data");
  if (dataEl) dataEl.value = obterHojeIso();

  configurarBotoesCard();
  await carregarListaEstacoes("centro-oeste", "DF", "A001");
  await carregarDadosGraficos();
})();