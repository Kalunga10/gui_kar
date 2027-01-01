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

const MAX_DIAS_INTERVALO = 3;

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

function adicionarDiasIso(iso, deltaDias) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  dt.setUTCDate(dt.getUTCDate() + deltaDias);
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function obterOntemIso() {
  return adicionarDiasIso(obterHojeIso(), -1);
}

function diferencaDiasIso(inicioIso, fimIso) {
  const m1 = String(inicioIso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const m2 = String(fimIso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m1 || !m2) return 0;
  const d1 = Date.UTC(Number(m1[1]), Number(m1[2]) - 1, Number(m1[3]));
  const d2 = Date.UTC(Number(m2[1]), Number(m2[2]) - 1, Number(m2[3]));
  return Math.round((d2 - d1) / 86400000);
}

function normalizarParDatasComD0(ini, fim, origem = "inicio") {
  const hojeIso = obterHojeIso();
  const ontemIso = obterOntemIso();

  let dataInicio = ini || ontemIso;
  let dataFim = fim || dataInicio;
  let ajustado = false;

  if (dataInicio > hojeIso) {
    dataInicio = ontemIso;
    ajustado = true;
  }
  if (dataFim > hojeIso) {
    dataFim = ontemIso;
    ajustado = true;
  }

  const iniEhD0 = dataInicio === hojeIso;
  const fimEhD0 = dataFim === hojeIso;

  if (iniEhD0 !== fimEhD0) {
    if (origem === "inicio") {
      dataInicio = iniEhD0 ? ontemIso : dataInicio;
      if (dataFim === hojeIso) dataFim = ontemIso;
    } else {
      dataFim = fimEhD0 ? ontemIso : dataFim;
      if (dataInicio === hojeIso) dataInicio = ontemIso;
    }
    ajustado = true;
  }

  return { dataInicio, dataFim, ajustado };
}

function sincronizarLimitesDatas(origem = "inicio") {
  const iniEl = document.getElementById("graf-data-inicio");
  const fimEl = document.getElementById("graf-data-fim");
  if (!iniEl || !fimEl) return;

  const hojeIso = obterHojeIso();
  const ontemIso = obterOntemIso();

  let { dataInicio: ini, dataFim: fim, ajustado } = normalizarParDatasComD0(
    iniEl.value,
    fimEl.value,
    origem
  );

  if (ini && fim && fim < ini) {
    if (origem === "inicio") fim = ini;
    else ini = fim;
    ajustado = true;
  }

  iniEl.max = ontemIso;
  fimEl.max = ontemIso;

  if (ini) {
    fimEl.min = ini;
    const maxFim = adicionarDiasIso(ini, MAX_DIAS_INTERVALO - 1);
    const tetoFim = ini === hojeIso ? hojeIso : ontemIso;
    fimEl.max = maxFim < tetoFim ? maxFim : tetoFim;
  }
  if (fim) {
    const tetoIni = fim === hojeIso ? hojeIso : ontemIso;
    iniEl.max = fim < tetoIni ? fim : tetoIni;
    iniEl.min = adicionarDiasIso(fim, -(MAX_DIAS_INTERVALO - 1));
  }

  if (ini && fim && diferencaDiasIso(ini, fim) >= MAX_DIAS_INTERVALO) {
    if (origem === "inicio") {
      fim = adicionarDiasIso(ini, MAX_DIAS_INTERVALO - 1);
      const tetoFim = ini === hojeIso ? hojeIso : ontemIso;
      if (fim > tetoFim) fim = tetoFim;
    } else {
      ini = adicionarDiasIso(fim, -(MAX_DIAS_INTERVALO - 1));
    }
    ajustado = true;
  }

  const revalidado = normalizarParDatasComD0(ini, fim, origem);
  ini = revalidado.dataInicio;
  fim = revalidado.dataFim;
  if (revalidado.ajustado) ajustado = true;

  if (iniEl.value !== ini) iniEl.value = ini;
  if (fimEl.value !== fim) fimEl.value = fim;

  const sub = document.getElementById("graf-subtitulo");
  if (sub && ajustado) {
    sub.title = `D-0 só pode ser selecionado em par (D-0 e D-0); intervalo máximo de ${MAX_DIAS_INTERVALO} dias.`;
  }
}

function formatarIntervaloBrt(dataInicio, dataFim) {
  const ini = isoParaBrt(dataInicio);
  const fim = isoParaBrt(dataFim);
  if (ini && fim) return ini === fim ? ini : `${ini} a ${fim}`;
  return ini || fim || "Sem período";
}

function extrairDataIsoRegistro(r) {
  const raw = String(r?.data_iso || r?.data || r?.data_brt || r?.data_hora_brt || r?.data_utc || r?.timestamp || "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const m = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}

function normalizarHora(r) {
  const raw = String(r?.hora_brt || r?.hora_utc || "").trim();
  const m = raw.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return "00:00";
  return `${String(m[1]).padStart(2, "0")}:${m[2]}`;
}

function normalizarChaveTempo(r, multiDia) {
  const hora = normalizarHora(r);
  if (!multiDia) return hora;
  const iso = extrairDataIsoRegistro(r);
  const brt = isoParaBrt(iso);
  const diaCurto = brt ? brt.slice(0, 5) : "";
  return diaCurto ? `${diaCurto} ${hora}` : hora;
}

function obterFiltros() {
  const iniEl = document.getElementById("graf-data-inicio");
  const fimEl = document.getElementById("graf-data-fim");
  const legEl = document.getElementById("graf-data");
  const hojeIso = obterHojeIso();
  const ontemIso = obterOntemIso();

  let { dataInicio, dataFim } = normalizarParDatasComD0(
    iniEl?.value ?? legEl?.value ?? ontemIso,
    fimEl?.value ?? iniEl?.value ?? legEl?.value ?? ontemIso,
    "inicio"
  );

  if (dataInicio && dataFim && dataFim < dataInicio) {
    dataFim = dataInicio;
    if (fimEl) fimEl.value = dataFim;
  }

  if (dataInicio && dataFim && diferencaDiasIso(dataInicio, dataFim) >= MAX_DIAS_INTERVALO) {
    dataFim = adicionarDiasIso(dataInicio, MAX_DIAS_INTERVALO - 1);
    const tetoFim = dataInicio === hojeIso ? hojeIso : ontemIso;
    if (dataFim > tetoFim) dataFim = tetoFim;
    if (fimEl) fimEl.value = dataFim;
  }

  const revalidado = normalizarParDatasComD0(dataInicio, dataFim, "inicio");
  dataInicio = revalidado.dataInicio;
  dataFim = revalidado.dataFim;

  if (iniEl && iniEl.value !== dataInicio) iniEl.value = dataInicio;
  if (fimEl && fimEl.value !== dataFim) fimEl.value = dataFim;
  if (legEl && legEl.value !== dataInicio) legEl.value = dataInicio;

  const parD0Ativo = Boolean(dataInicio === hojeIso && dataFim === hojeIso);

  return {
    regiao: document.getElementById("graf-regiao")?.value ?? "",
    estado: (document.getElementById("graf-estado")?.value ?? "").trim().toUpperCase(),
    estacao: (document.getElementById("graf-estacao")?.value ?? "").trim().toUpperCase(),
    dataInicio,
    dataFim,
    parD0Ativo
  };
}

function obterRotuloEstacao(filtros) {
  if (filtros.estacao) {
    const item = estacoesCache.find(
      (e) => String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase() === filtros.estacao
    );
    const nome = item ? String(item.estacao ?? item.nome ?? "").trim() : "";
    return nome ? `${filtros.estacao} - ${nome}` : filtros.estacao;
  }
  if (filtros.estado) return `UF ${filtros.estado}`;
  if (filtros.regiao) return NOMES_REGIAO[filtros.regiao] || filtros.regiao;
  return "Estação não selecionada";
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

function atualizarCabecalhosGraficos(filtros) {
  const estacaoTxt = obterRotuloEstacao(filtros);
  const intervaloTxt = formatarIntervaloBrt(filtros.dataInicio, filtros.dataFim);
  const texto = `Estação: ${estacaoTxt} · Período: ${intervaloTxt}`;

  document.querySelectorAll(".chart-card-meta").forEach((el) => {
    el.textContent = texto;
  });
}

function atualizarSubtitulo(filtros, totalRegs = 0) {
  const el = document.getElementById("graf-subtitulo");
  if (!el) return;
  const partes = [];
  partes.push(filtros.regiao ? `Região: ${NOMES_REGIAO[filtros.regiao] || filtros.regiao}` : "Todas as regiões");
  if (filtros.estado) partes.push(`UF: ${filtros.estado}`);
  if (filtros.estacao) partes.push(`Estação: ${obterRotuloEstacao(filtros)}`);
  partes.push(`Período: ${formatarIntervaloBrt(filtros.dataInicio, filtros.dataFim)}`);
  if (filtros.parD0Ativo) partes.push("Par D-0");
  partes.push(`${totalRegs} ${totalRegs === 1 ? "registro" : "registros"}`);
  el.textContent = partes.join(" · ");
  atualizarCabecalhosGraficos(filtros);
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

  if (!filtradas.length) {
    selectEstacao.innerHTML = `<option value="">Nenhuma estação disponível</option>`;
    selectEstacao.value = "";
    return;
  }

  selectEstacao.innerHTML = filtradas
    .map((e) => {
      const cod = String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase();
      const nome = String(e.estacao ?? e.nome ?? cod).trim();
      return `<option value="${cod}">${cod} - ${nome}</option>`;
    })
    .join("");

  const existe = filtradas.some(
    (e) => String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase() === atual
  );
  const primeiroCod = String(filtradas[0].codigo_wmo ?? filtradas[0].codigo ?? "")
    .trim()
    .toUpperCase();
  selectEstacao.value = existe ? atual : primeiroCod;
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
  atualizarCabecalhosGraficos(obterFiltros());
}

// =========================================================
// AGREGAÇÃO DOS DADOS POR HORÁRIO / INTERVALO
// =========================================================
function montarSeriePorHora(registros, opcoes = {}) {
  const multiDia = Boolean(opcoes.multiDia);
  const porHora = new Map();

  for (const r of registros) {
    const hora = normalizarHora(r);
    const iso = extrairDataIsoRegistro(r);
    const chaveLabel = normalizarChaveTempo(r, multiDia);
    const chaveOrdenacao = multiDia && iso ? `${iso} ${hora}` : hora;

    if (!porHora.has(chaveOrdenacao)) {
      porHora.set(chaveOrdenacao, {
        label: chaveLabel,
        tempInst: [], tempMax: [], tempMin: [],
        umidInst: [], umidMax: [], umidMin: [],
        orvInst: [], orvMax: [], orvMin: [],
        presInst: [], presMax: [], presMin: [],
        chuva: [],
        ventoVel: [], ventoRaj: [], ventoDir: [],
        radiacao: []
      });
    }
    const b = porHora.get(chaveOrdenacao);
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

  const chavesOrdenadas = Array.from(porHora.keys()).sort((a, b) => a.localeCompare(b));
  const labels = chavesOrdenadas.map((k) => porHora.get(k).label);
  const pick = (fn) => chavesOrdenadas.map((k) => fn(porHora.get(k)));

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

  criar("ventoDir", "chart-vento-dir", {
    type: "line",
    data: {
      labels: serie.labels,
      datasets: [dsLinha("Direção (°)", serie.ventoDir, "#a855f7")]
    },
    options: opcoesBase("°")
  });

  atualizarCabecalhosGraficos(obterFiltros());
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

  const headerH = 58;
  const out = document.createElement("canvas");
  out.width = src.width;
  out.height = src.height + headerH;

  const ctx = out.getContext("2d");
  ctx.fillStyle = tema.bg;
  ctx.fillRect(0, 0, out.width, out.height);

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

  ctx.fillStyle = tema.texto;
  ctx.font = "bold 20px Segoe UI, sans-serif";
  ctx.fillText(`${titulos[chaveChart] || chaveChart} — ${obterRotuloEstacao(filtros)}`, 18, 26);

  const info = [
    filtros.regiao ? (NOMES_REGIAO[filtros.regiao] || filtros.regiao) : "Brasil",
    filtros.estado || "Todas UFs",
    `Intervalo: ${formatarIntervaloBrt(filtros.dataInicio, filtros.dataFim)}`
  ].join(" · ");

  ctx.fillStyle = tema.muted;
  ctx.font = "600 13px Segoe UI, sans-serif";
  ctx.fillText(info, 18, 46);

  ctx.drawImage(src, 0, headerH);

  const sufixoData =
    filtros.dataInicio === filtros.dataFim
      ? (filtros.dataInicio || "data")
      : `${filtros.dataInicio || "inicio"}_a_${filtros.dataFim || "fim"}`;
  const nome = `grafico-${chaveChart}-${filtros.estacao || filtros.estado || filtros.regiao || "brasil"}-${sufixoData}.png`;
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
        } catch (_) {}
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
// BUSCA NA API (SOMENTE UMA ESTAÇÃO POR INTERVALO)
// =========================================================
async function carregarDadosGraficos() {
  const idReq = ++requisicaoAtualId;
  const filtros = obterFiltros();
  const apiUrl = resolverUrl("CLIMA_URL", "/meteo/go/");
  const multiDia = Boolean(filtros.dataInicio && filtros.dataFim && filtros.dataInicio !== filtros.dataFim);

  if (!filtros.estacao) {
    atualizarCabecalhosGraficos(filtros);
    const el = document.getElementById("graf-subtitulo");
    if (el) el.textContent = "Selecione uma estação específica para consultar o intervalo de datas.";
    renderizarTodosGraficos(montarSeriePorHora([], { multiDia }));
    return;
  }

  if (!apiUrl) {
    atualizarSubtitulo(filtros, 0);
    renderizarTodosGraficos(montarSeriePorHora([], { multiDia }));
    return;
  }

  setCarregando(true, "Carregando gráficos");
  try {
    const url = new URL(apiUrl);
    // Consulta estritamente por estação e intervalo de datas (sem região/UF)
    url.searchParams.set("codigo", filtros.estacao);

    if (filtros.dataInicio && filtros.dataFim) {
      url.searchParams.set("data_inicio", filtros.dataInicio);
      url.searchParams.set("data_fim", filtros.dataFim);
      url.searchParams.set("data_inicio_brt", isoParaBrt(filtros.dataInicio));
      url.searchParams.set("data_fim_brt", isoParaBrt(filtros.dataFim));
      if (!multiDia) url.searchParams.set("data_brt", isoParaBrt(filtros.dataInicio));
    }
    url.searchParams.set("limite", multiDia ? "10000" : "2000");

    const token = localStorage.getItem("auth_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const res = await fetch(url.toString(), { headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    if (idReq !== requisicaoAtualId) return;

    let regs = Array.isArray(json?.registros) ? json.registros : [];
    regs = regs.filter((r) => {
      const cod = String(r?.codigo_wmo ?? r?.codigo ?? r?.estacao_codigo ?? "")
        .trim()
        .toUpperCase();
      if (cod && cod !== filtros.estacao) return false;
      if (filtros.dataInicio && filtros.dataFim) {
        const d = extrairDataIsoRegistro(r);
        if (!d) return true;
        return d >= filtros.dataInicio && d <= filtros.dataFim;
      }
      return true;
    });

    atualizarSubtitulo(filtros, regs.length);
    renderizarTodosGraficos(montarSeriePorHora(regs, { multiDia }));
  } catch (err) {
    console.warn("Erro ao carregar dados dos gráficos:", err);
    if (idReq === requisicaoAtualId) {
      atualizarSubtitulo(filtros, 0);
      renderizarTodosGraficos(montarSeriePorHora([], { multiDia }));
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
  atualizarCabecalhosGraficos(obterFiltros());
  carregarDadosGraficos();
});

document.getElementById("graf-estacao")?.addEventListener("change", () => {
  atualizarCabecalhosGraficos(obterFiltros());
  carregarDadosGraficos();
});

document.getElementById("graf-data-inicio")?.addEventListener("change", () => {
  sincronizarLimitesDatas("inicio");
  atualizarCabecalhosGraficos(obterFiltros());
  carregarDadosGraficos();
});

document.getElementById("graf-data-fim")?.addEventListener("change", () => {
  sincronizarLimitesDatas("fim");
  atualizarCabecalhosGraficos(obterFiltros());
  carregarDadosGraficos();
});

document.getElementById("graf-data")?.addEventListener("change", carregarDadosGraficos);
document.getElementById("btn-atualizar-graficos")?.addEventListener("click", carregarDadosGraficos);

(async function init() {
  const hoje = obterHojeIso();
  const iniEl = document.getElementById("graf-data-inicio");
  const fimEl = document.getElementById("graf-data-fim");
  const legEl = document.getElementById("graf-data");

  if (iniEl) iniEl.value = hoje;
  if (fimEl) fimEl.value = hoje;
  if (legEl) legEl.value = hoje;

  sincronizarLimitesDatas("inicio");
  configurarBotoesCard();
  await carregarListaEstacoes("centro-oeste", "DF", "A001");
  atualizarCabecalhosGraficos(obterFiltros());
  await carregarDadosGraficos();
})();