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

const ESTACAO_BRASILIA = {
  codigo_wmo: "A001",
  codigo: "A001",
  estacao: "BRASILIA",
  uf: "DF",
  regiao: "CO"
};

const BG_CARD_MOBILE_SRC = "img/fundo-boletim-mobile.jpeg";

let estacoesCache = [];
let ultimoBoletimDados = null;
let ultimasPublicacoes = [];
let bgCardMobileCache = null;
let gerandoBoletim = false;
let gerandoImagem = false;

// =========================================================
// HELPERS
// =========================================================
function setCarregando(ativo, texto = "Gerando boletim") {
  const overlay = document.getElementById("loading-overlay");
  if (!overlay) return;
  const label = overlay.querySelector(".loading-text");
  if (label) label.innerHTML = `${texto}<span class="loading-dots"></span>`;
  if (ativo) overlay.removeAttribute("hidden");
  else overlay.setAttribute("hidden", "");
}

function resolverUrl(chave, caminhoPadrao) {
  return typeof window.imetResolverUrl === "function"
    ? window.imetResolverUrl(chave, caminhoPadrao)
    : "";
}

function normalizarRegiaoApi(regiao) {
  const mapa = {
    "centro-oeste": "CO", co: "CO",
    sudeste: "SE", se: "SE",
    sul: "S", s: "S",
    nordeste: "NE", ne: "NE",
    norte: "N", n: "N"
  };
  return mapa[(regiao || "").trim().toLowerCase()] || "";
}

function obterHojeIso() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function isoParaBrt(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

function ehValorInvalido(v) {
  if (v === null || v === undefined) return true;
  const s = String(v).trim();
  if (
    !s ||
    s === "-" ||
    s === "--" ||
    s === "---" ||
    s.toLowerCase() === "null" ||
    s.toLowerCase() === "nan"
  ) {
    return true;
  }
  const n = Number(s.replace(",", "."));
  return !Number.isFinite(n);
}

function numValido(v, { permitirZero = true } = {}) {
  if (ehValorInvalido(v)) return null;
  const n = Number(String(v).trim().replace(",", "."));
  if (!permitirZero && n === 0) return null;
  return n;
}

function num(v) {
  return numValido(v, { permitirZero: true });
}

function ultimaMedicaoValida(registrosOrdenados, campos, opts = {}) {
  const listaCampos = Array.isArray(campos) ? campos : [campos];
  for (let i = registrosOrdenados.length - 1; i >= 0; i--) {
    const r = registrosOrdenados[i];
    for (const campo of listaCampos) {
      const n = numValido(r?.[campo], opts);
      if (n !== null) {
        return { valor: n, registro: r, indice: i };
      }
    }
  }
  return null;
}

function grausParaDirecao(graus) {
  if (graus === null || graus === undefined || Number.isNaN(graus)) return "---";
  const norm = ((Number(graus) % 360) + 360) % 360;
  const rumos = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  const idx = Math.round(norm / 45) % 8;
  return rumos[idx];
}

function fmt(v, casas = 1, sufixo = "") {
  if (v === null || v === undefined || Number.isNaN(v)) return "---";
  return `${v.toFixed(casas).replace(".", ",")}${sufixo}`;
}

function maxArr(arr) {
  const v = arr.filter((x) => x !== null);
  return v.length ? Math.max(...v) : null;
}

function minArr(arr) {
  const v = arr.filter((x) => x !== null);
  return v.length ? Math.min(...v) : null;
}

function somaArr(arr) {
  const v = arr.filter((x) => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) : null;
}

function extrairTimestampRegistro(r) {
  const candidatos = [
    r.data_hora_utc,
    r.timestamp_utc,
    r.atualizado_em,
    r.data_hora
  ].filter(Boolean);

  for (const val of candidatos) {
    const dt = new Date(val);
    if (!Number.isNaN(dt.getTime())) return { tipo: "date", valor: dt };
  }

  const dataBrt = String(r.data_brt || "").trim();
  const horaBrt = String(r.hora_brt || "").trim();
  if (dataBrt && horaBrt) {
    const m = dataBrt.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    const h = horaBrt.match(/^(\d{1,2}):(\d{2})/);
    if (m && h) {
      const chave = `${m[3]}-${m[2]}-${m[1]}T${String(h[1]).padStart(2, "0")}:${h[2]}:00`;
      return { tipo: "chave", chave, texto: `${dataBrt} às ${horaBrt}` };
    }
    return { tipo: "chave", chave: `${dataBrt} ${horaBrt}`, texto: `${dataBrt} às ${horaBrt}` };
  }

  const horaUtc = String(r.hora_utc || "").trim();
  if (horaUtc) return { tipo: "chave", chave: horaUtc, texto: `${horaUtc} UTC` };

  return null;
}

function ordenarRegistrosPorTempo(registros) {
  return [...registros].sort((a, b) => {
    const ta = extrairTimestampRegistro(a);
    const tb = extrairTimestampRegistro(b);
    if (!ta && !tb) return 0;
    if (!ta) return -1;
    if (!tb) return 1;
    if (ta.tipo === "date" && tb.tipo === "date") return ta.valor.getTime() - tb.valor.getTime();
    return String(ta.chave || ta.valor).localeCompare(String(tb.chave || tb.valor));
  });
}

function formatarUltimaAtualizacao(registrosOrdenados, dataFallback = "") {
  for (let i = registrosOrdenados.length - 1; i >= 0; i--) {
    const ts = extrairTimestampRegistro(registrosOrdenados[i]);
    if (!ts) continue;
    if (ts.tipo === "date") {
      const dataStr = ts.valor.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
      const horaStr = ts.valor.toLocaleTimeString("pt-BR", {
        timeZone: "America/Sao_Paulo",
        hour: "2-digit",
        minute: "2-digit"
      });
      return `${dataStr} às ${horaStr}`;
    }
    return ts.texto;
  }
  return dataFallback ? `${dataFallback} (sem horário)` : "Não disponível";
}

function classificarCondicao(chuvaTotal, ultChuvaPositiva, ultUmid, ultRad) {
  if (ultChuvaPositiva !== null || (chuvaTotal !== null && chuvaTotal > 0)) {
    return { tipo: "chuva", rotulo: "Chuva", emoji: "🌧️" };
  }
  if ((ultUmid !== null && ultUmid.valor >= 85) || (ultRad !== null && ultRad.valor < 120)) {
    return { tipo: "nublado", rotulo: "Nublado", emoji: "☁️" };
  }
  if ((ultRad !== null && ultRad.valor < 550) || (ultUmid !== null && ultUmid.valor >= 58)) {
    return { tipo: "parcial", rotulo: "Parcialmente nublado", emoji: "⛅" };
  }
  return { tipo: "sol", rotulo: "Ensolarado", emoji: "☀️" };
}

function limparPublicacoesAnteriores() {
  ultimasPublicacoes.forEach((p) => p.url && URL.revokeObjectURL(p.url));
  ultimasPublicacoes = [];
}

function obterAssinaturaSelecao() {
  const dataBrt = isoParaBrt(document.getElementById("bol-data")?.value || "");
  const codigos = Array.from(document.querySelectorAll(".chk-estacao:checked"))
    .map((chk) => chk.value)
    .sort();
  return `${dataBrt}|${codigos.join(",")}`;
}

function invalidarCacheBoletim() {
  ultimoBoletimDados = null;
  limparPublicacoesAnteriores();
  renderizarGradePublicacoes();
}

function carregarImagemFundoCard() {
  if (bgCardMobileCache) return Promise.resolve(bgCardMobileCache);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      bgCardMobileCache = img;
      resolve(img);
    };
    img.onerror = () => {
      console.warn(`Imagem de fundo não encontrada em ${BG_CARD_MOBILE_SRC}, usando gradiente.`);
      resolve(null);
    };
    img.src = BG_CARD_MOBILE_SRC;
  });
}

function desenharImagemCover(ctx, img, width, height) {
  const imgRatio = img.width / img.height;
  const canvasRatio = width / height;
  let drawW = width;
  let drawH = height;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > canvasRatio) {
    drawW = height * imgRatio;
    offsetX = -(drawW - width) / 2;
  } else {
    drawH = width / imgRatio;
    offsetY = -(drawH - height) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

// =========================================================
// FILTROS E LISTA DE ESTAÇÕES
// =========================================================
function atualizarSelectEstados(regiao, ufPreferida = "") {
  const select = document.getElementById("bol-estado");
  if (!select) return;

  const baseUfs = regiao ? (ESTADOS_POR_REGIAO[regiao] || []) : TODOS_ESTADOS;
  const ufsCache = Array.from(
    new Set(estacoesCache.map((e) => String(e.uf || "").toUpperCase()).filter((uf) => baseUfs.includes(uf)))
  ).sort();
  const ufs = ufsCache.length ? ufsCache : baseUfs;
  const atual = (ufPreferida || select.value || "").toUpperCase();

  select.innerHTML =
    `<option value="">Todos os estados</option>` +
    ufs.map((uf) => `<option value="${uf}">${uf}</option>`).join("");

  if (ufs.includes(atual)) select.value = atual;
  else if (regiao === "centro-oeste" && ufs.includes("GO")) select.value = "GO";
  else select.value = "";
}

function renderizarListaEstacoes(uf) {
  const container = document.getElementById("estacoes-list");
  if (!container) return;

  const filtradas = uf
    ? estacoesCache.filter((e) => String(e.uf || "").toUpperCase() === uf)
    : estacoesCache;

  if (!filtradas.length) {
    container.innerHTML = `<p class="empty-msg">Nenhuma estação encontrada para este filtro.</p>`;
    return;
  }

  container.innerHTML = filtradas
    .map((e) => {
      const cod = String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase();
      const nome = String(e.estacao ?? e.nome ?? cod).trim();
      const estUf = String(e.uf || "").toUpperCase();
      return `
        <label class="estacao-item">
          <input type="checkbox" class="chk-estacao" value="${cod}" data-nome="${nome}" data-uf="${estUf}" />
          <span class="estacao-cod">${cod}</span>
          <span>${nome}${estUf ? ` - ${estUf}` : ""}</span>
        </label>
      `;
    })
    .join("");
}

async function carregarEstacoes(regiao, ufPreferida = "") {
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
  renderizarListaEstacoes(document.getElementById("bol-estado")?.value || "");
}

// =========================================================
// GERAÇÃO DO BOLETIM PARA WHATSAPP
// =========================================================
function extrairResumoEstacao(cod, nome, uf, registros, dataBrt) {
  const ordenados = ordenarRegistrosPorTempo(registros);

  const ultTemp = ultimaMedicaoValida(
    ordenados,
    ["temp_inst_c", "temp_max_c", "temp_min_c"],
    { permitirZero: true }
  );
  const ultChuvaPositiva = ultimaMedicaoValida(ordenados, "chuva_mm", { permitirZero: false });
  const ultUmid = ultimaMedicaoValida(
    ordenados,
    ["umid_inst_pct", "umid_max_pct", "umid_min_pct"],
    { permitirZero: true }
  );
  const ultRad = ultimaMedicaoValida(ordenados, "radiacao_kj_m2", { permitirZero: true });
  const ultVentoDir = ultimaMedicaoValida(ordenados, "vento_dir_graus", { permitirZero: true });
  const ultPressao = ultimaMedicaoValida(
    ordenados,
    ["pressao_inst_hpa", "pressao_max_hpa", "pressao_min_hpa"],
    { permitirZero: false }
  );
  const ultOrvalho = ultimaMedicaoValida(
    ordenados,
    ["pto_orvalho_inst_c", "pto_orvalho_max_c", "pto_orvalho_min_c"],
    { permitirZero: true }
  );

  const baseAtualizacao = ultTemp ? [ultTemp.registro] : ordenados;
  const ultimaAtualizacao = formatarUltimaAtualizacao(baseAtualizacao, dataBrt);

  if (!ordenados.length || !ultTemp) {
    return {
      cod,
      nome,
      uf,
      ultimaAtualizacao,
      condicao: { tipo: "nublado", rotulo: "Sem dados", emoji: "☁️" },
      vazio: true,
      tempRef: null,
      tempMin: null,
      tempMax: null,
      umidMin: null,
      umidMax: null,
      chuva: null,
      rajada: null,
      pressaoHpa: null,
      orvalhoC: null,
      ventoDirGraus: null,
      ventoDirRumo: "---",
      texto: [
        `📍 *${nome} (${cod}${uf ? ` - ${uf}` : ""})*`,
        `🕒 Última atualização: *${ultimaAtualizacao}*`,
        `   Sem registros válidos para a data selecionada.`
      ].join("\n")
    };
  }

  const tempRef = ultTemp.valor;
  const tempMax = maxArr(ordenados.map((r) => num(r.temp_max_c ?? r.temp_inst_c)));
  const tempMin = minArr(ordenados.map((r) => num(r.temp_min_c ?? r.temp_inst_c)));
  const umidMax = maxArr(ordenados.map((r) => num(r.umid_max_pct ?? r.umid_inst_pct)));
  const umidMin = minArr(ordenados.map((r) => num(r.umid_min_pct ?? r.umid_inst_pct)));
  const chuva = somaArr(ordenados.map((r) => num(r.chuva_mm)));
  const rajada = maxArr(ordenados.map((r) => num(r.vento_raj_ms)));
  const pressaoHpa = ultPressao ? ultPressao.valor : null;
  const orvalhoC = ultOrvalho ? ultOrvalho.valor : null;
  const ventoDirGraus = ultVentoDir ? ultVentoDir.valor : null;
  const ventoDirRumo = grausParaDirecao(ventoDirGraus);
  const condicao = classificarCondicao(chuva, ultChuvaPositiva, ultUmid, ultRad);

  const texto = [
    `📍 *${nome} (${cod}${uf ? ` - ${uf}` : ""})*`,
    `🕒 Última atualização: *${ultimaAtualizacao}*`,
    `${condicao.emoji} Condição: *${condicao.rotulo}*`,
    `🌡️ Temp: Mín *${fmt(tempMin, 1, "°C")}* | Máx *${fmt(tempMax, 1, "°C")}*`,
    `💧 Umidade: Mín *${fmt(umidMin, 0, "%")}* | Máx *${fmt(umidMax, 0, "%")}*`,
    `💦 Ponto de orvalho: *${fmt(orvalhoC, 1, "°C")}*`,
    `⏲️ Pressão atm.: *${fmt(pressaoHpa, 1, " hPa")}*`,
    `🌧️ Chuva acum.: *${fmt(chuva, 1, " mm")}*`,
    `💨 Rajada máx.: *${fmt(rajada, 1, " m/s")}*`,
    `🧭 Vento: *${ventoDirRumo}* (${fmt(ventoDirGraus, 0, "°")})`
  ].join("\n");

  return {
    cod,
    nome,
    uf,
    ultimaAtualizacao,
    condicao,
    vazio: false,
    tempRef,
    tempMin,
    tempMax,
    umidMin,
    umidMax,
    chuva,
    rajada,
    pressaoHpa,
    orvalhoC,
    ventoDirGraus,
    ventoDirRumo,
    texto
  };
}

async function gerarBoletim() {
  if (gerandoBoletim) return;
  const selecionadas = Array.from(document.querySelectorAll(".chk-estacao:checked"));
  const dataIso = document.getElementById("bol-data")?.value || "";
  const dataBrt = isoParaBrt(dataIso);
  const statusEl = document.getElementById("bol-status");
  const textarea = document.getElementById("bol-texto");

  invalidarCacheBoletim();

  if (!selecionadas.length) {
    if (statusEl) statusEl.textContent = "Marque pelo menos 1 estação.";
    return;
  }

  const apiUrl = resolverUrl("CLIMA_URL", "/meteo/go/");
  if (!apiUrl) {
    if (statusEl) statusEl.textContent = "URL da API não configurada em js/config.js.";
    return;
  }

  gerandoBoletim = true;
  setCarregando(true);
  if (statusEl) statusEl.textContent = "";

  try {
    const token = localStorage.getItem("auth_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const resumos = [];

    for (const chk of selecionadas) {
      const cod = chk.value;
      const nome = chk.dataset.nome || cod;
      const uf = chk.dataset.uf || "";

      const url = new URL(apiUrl);
      url.searchParams.set("codigo", cod);
      if (dataBrt) url.searchParams.set("data_brt", dataBrt);
      url.searchParams.set("limite", "200");

      const res = await fetch(url.toString(), { headers });
      const json = res.ok ? await res.json() : {};
      const regs = Array.isArray(json?.registros) ? json.registros : [];

      resumos.push(extrairResumoEstacao(cod, nome, uf, regs, dataBrt));
    }

    const cabecalho = [
      `🌦️ *BOLETIM METEOROLÓGICO - ESTAÇÃO KA*`,
      `📅 Data: *${dataBrt || "Não informada"}*`,
      `────────────────────`
    ].join("\n");

    const rodape = [
      `────────────────────`,
      `_Fonte: INMET / Estação KA_`
    ].join("\n");

    const assinatura = `${dataBrt}|${selecionadas.map((c) => c.value).sort().join(",")}`;
    ultimoBoletimDados = { dataBrt, resumos, assinatura };

    if (textarea) {
      textarea.value = `${cabecalho}\n\n${resumos.map((r) => r.texto).join("\n\n")}\n\n${rodape}`;
    }
    if (statusEl) statusEl.textContent = `${selecionadas.length} estação(ões) incluída(s).`;
  } catch (err) {
    console.warn("Erro ao gerar boletim:", err);
    if (statusEl) statusEl.textContent = "Erro ao consultar a API.";
  } finally {
    gerandoBoletim = false;
    setCarregando(false);
  }
}

// =========================================================
// GERAÇÃO DE CARDS INDIVIDUAIS (CANVAS) E COMPARTILHAMENTO
// =========================================================
function desenharIconeCondicao(ctx, tipo, cx, cy, size = 76) {
  ctx.save();
  ctx.translate(cx, cy);

  const drawSol = (x, y, r) => {
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * (r + 8), y + Math.sin(ang) * (r + 8));
      ctx.lineTo(x + Math.cos(ang) * (r + 20), y + Math.sin(ang) * (r + 20));
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawNuvem = (x, y, escala = 1, cor = "#e2e8f0") => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(escala, escala);
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.arc(-22, 10, 24, 0, Math.PI * 2);
    ctx.arc(2, -6, 30, 0, Math.PI * 2);
    ctx.arc(28, 10, 22, 0, Math.PI * 2);
    ctx.roundRect(-24, 8, 54, 26, 13);
    ctx.fill();
    ctx.restore();
  };

  if (tipo === "sol") {
    drawSol(0, 0, size * 0.34);
  } else if (tipo === "parcial") {
    drawSol(-24, -18, size * 0.24);
    drawNuvem(10, 8, 1.05, "#f1f5f9");
  } else if (tipo === "chuva") {
    drawNuvem(0, -10, 1.1, "#cbd5e1");
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    [-22, 0, 22].forEach((dx) => {
      ctx.beginPath();
      ctx.moveTo(dx + 4, 34);
      ctx.lineTo(dx - 4, 58);
      ctx.stroke();
    });
  } else {
    drawNuvem(0, 2, 1.15, "#94a3b8");
  }

  ctx.restore();
}

function desenharBussolaVento(ctx, graus, cx, cy, raio = 46, claro = false) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = claro ? "rgba(255,255,255,0.9)" : "rgba(15, 23, 42, 0.72)";
  ctx.strokeStyle = claro ? "#067896" : "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, raio, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = claro ? "#0f293a" : "#cbd5e1";
  ctx.font = "800 18px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("N", 0, -raio + 16);
  ctx.fillText("S", 0, raio - 16);
  ctx.fillText("L", raio - 16, 0);
  ctx.fillText("O", -raio + 16, 0);

  if (graus !== null && graus !== undefined && !Number.isNaN(graus)) {
    const rad = ((Number(graus) % 360) * Math.PI) / 180;
    ctx.save();
    ctx.rotate(rad);

    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(0, -raio + 24);
    ctx.lineTo(12, 5);
    ctx.lineTo(0, -3);
    ctx.lineTo(-12, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = claro ? "#067896" : "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(0, raio - 25);
    ctx.lineTo(9, -3);
    ctx.lineTo(0, 5);
    ctx.lineTo(-9, -3);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

async function desenharPublicacaoEstacao(dataBrt, e) {
  const width = 1080;
  const height = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const claro = document.body.classList.contains("theme-light");
  const bgImg = await carregarImagemFundoCard();

  if (bgImg) {
    desenharImagemCover(ctx, bgImg, width, height);
    ctx.fillStyle = claro
      ? "rgba(233, 243, 248, 0.42)"
      : "rgba(15, 23, 42, 0.45)";
    ctx.fillRect(0, 0, width, height);
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, claro ? "#e9f3f8" : "#182838");
    bgGrad.addColorStop(1, claro ? "#cde3ee" : "#293d50");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = claro ? "#067896" : "#38bdf8";
  ctx.font = "800 28px Segoe UI, sans-serif";
  ctx.fillText("ESTAÇÃO KA", width / 2, 78);

  ctx.fillStyle = claro ? "#0f293a" : "#ffffff";
  ctx.font = "800 50px Segoe UI, sans-serif";
  ctx.fillText("BOLETIM METEOROLÓGICO", width / 2, 136);

  ctx.fillStyle = claro ? "#0b7e9c" : "#cbd5e1";
  ctx.font = "600 30px Segoe UI, sans-serif";
  ctx.fillText(dataBrt || "Data não informada", width / 2, 180);

  const drawBox = (x, y, w, h, radius = 20) => {
    ctx.fillStyle = claro ? "rgba(255,255,255,0.78)" : "rgba(15, 23, 42, 0.48)";
    ctx.strokeStyle = claro ? "rgba(6,120,150,0.3)" : "rgba(148,163,184,0.3)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
    ctx.stroke();
  };

  const padX = 64;
  const fullW = width - padX * 2;
  const gap = 20;
  const halfW = (fullW - gap) / 2;

  drawBox(padX, 212, fullW * 0.62, 82, 16);
  ctx.textAlign = "left";
  ctx.fillStyle = claro ? "#0f293a" : "#ffffff";
  ctx.font = "800 32px Segoe UI, sans-serif";
  ctx.fillText(`${e.cod} - ${e.nome}${e.uf ? ` (${e.uf})` : ""}`, padX + 22, 263);

  drawBox(padX + fullW * 0.62 + 14, 212, fullW * 0.38 - 14, 82, 16);
  ctx.textAlign = "right";
  ctx.fillStyle = claro ? "#067896" : "#38bdf8";
  ctx.font = "700 22px Segoe UI, sans-serif";
  ctx.fillText("Última atualização", width - padX - 18, 246);
  ctx.fillStyle = claro ? "#0f293a" : "#f8fafc";
  ctx.font = "700 23px Segoe UI, sans-serif";
  ctx.fillText(e.ultimaAtualizacao, width - padX - 18, 276);

  drawBox(padX, 314, fullW, 245, 22);
  if (e.vazio) {
    ctx.textAlign = "center";
    ctx.fillStyle = claro ? "#0b7e9c" : "#cbd5e1";
    ctx.font = "700 34px Segoe UI, sans-serif";
    ctx.fillText("Sem registros válidos para a data selecionada.", width / 2, 448);
  } else {
    desenharIconeCondicao(ctx, e.condicao?.tipo || "parcial", padX + 135, 428, 86);

    ctx.textAlign = "left";
    ctx.fillStyle = claro ? "#067896" : "#ffffff";
    ctx.font = "800 106px Segoe UI, sans-serif";
    ctx.fillText(fmt(e.tempRef, 1, "°C"), padX + 255, 446);

    ctx.fillStyle = claro ? "#0b7e9c" : "#cbd5e1";
    ctx.font = "700 34px Segoe UI, sans-serif";
    ctx.fillText(e.condicao?.rotulo || "Resumo diário", padX + 260, 505);
  }

  const metricas = [
    {
      titulo: "TEMPERATURA",
      valor: `Mín ${fmt(e.tempMin, 1, "°C")}  ·  Máx ${fmt(e.tempMax, 1, "°C")}`
    },
    {
      titulo: "UMIDADE RELATIVA",
      valor: `Mín ${fmt(e.umidMin, 0, "%")}  ·  Máx ${fmt(e.umidMax, 0, "%")}`
    },
    {
      titulo: "PONTO DE ORVALHO",
      valor: fmt(e.orvalhoC, 1, "°C")
    },
    {
      titulo: "PRESSÃO ATMOSFÉRICA",
      valor: fmt(e.pressaoHpa, 1, " hPa")
    }
  ];

  metricas.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = padX + col * (halfW + gap);
    const y = 582 + row * 144;

    drawBox(x, y, halfW, 124, 18);
    ctx.textAlign = "left";
    ctx.fillStyle = claro ? "#067896" : "#38bdf8";
    ctx.font = "800 22px Segoe UI, sans-serif";
    ctx.fillText(m.titulo, x + 24, y + 44);

    ctx.fillStyle = claro ? "#0f293a" : "#ffffff";
    ctx.font = "800 34px Segoe UI, sans-serif";
    ctx.fillText(m.valor, x + 24, y + 94);
  });

  const ventoY = 890;
  const ventoH = 380;
  drawBox(padX, ventoY, fullW, ventoH, 22);

  desenharBussolaVento(ctx, e.ventoDirGraus, padX + 185, ventoY + ventoH / 2, 124, claro);

  const infoX = padX + 365;
  ctx.textAlign = "left";
  ctx.fillStyle = claro ? "#067896" : "#38bdf8";
  ctx.font = "800 24px Segoe UI, sans-serif";
  ctx.fillText("DIREÇÃO DO VENTO", infoX, ventoY + 72);

  ctx.fillStyle = claro ? "#0f293a" : "#ffffff";
  ctx.font = "800 54px Segoe UI, sans-serif";
  const infoVento =
    e.ventoDirGraus !== null && e.ventoDirGraus !== undefined
      ? `${e.ventoDirRumo} · ${fmt(e.ventoDirGraus, 0, "°")}`
      : "---";
  ctx.fillText(infoVento, infoX, ventoY + 136);

  ctx.fillStyle = claro ? "#0f293a" : "#f8fafc";
  ctx.font = "700 34px Segoe UI, sans-serif";
  ctx.fillText(`🌧️ Chuva acum.: ${fmt(e.chuva, 1, " mm")}`, infoX, ventoY + 236);
  ctx.fillText(`💨 Rajada máx.: ${fmt(e.rajada, 1, " m/s")}`, infoX, ventoY + 302);

  ctx.textAlign = "center";
  ctx.fillStyle = claro ? "#0b7e9c" : "#94a3b8";
  ctx.font = "600 26px Segoe UI, sans-serif";
  ctx.fillText("Fonte: INMET / Estação KA", width / 2, height - 48);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

function nomeArquivoPublicacao(p) {
  const dataSlug = (p.dataBrt || "data").replace(/\//g, "-");
  return `boletim-${p.cod.toLowerCase()}-${dataSlug}.png`;
}

function baixarPublicacao(idx) {
  const p = ultimasPublicacoes[idx];
  if (!p?.url) return;
  const a = document.createElement("a");
  a.href = p.url;
  a.download = nomeArquivoPublicacao(p);
  a.click();
}

async function baixarTodasEmZip() {
  const statusEl = document.getElementById("bol-status");
  if (!ultimasPublicacoes.length) return;

  if (typeof window.JSZip === "undefined") {
    ultimasPublicacoes.forEach((_, idx) => baixarPublicacao(idx));
    if (statusEl) statusEl.textContent = "JSZip indisponível; PNGs baixados individualmente.";
    return;
  }

  setCarregando(true, "Compactando ZIP");
  try {
    const zip = new window.JSZip();
    const pasta = zip.folder("boletins");

    for (const pub of ultimasPublicacoes) {
      if (!pub?.blob) continue;
      pasta.file(nomeArquivoPublicacao(pub), pub.blob);
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    const dataSlug = (ultimasPublicacoes[0]?.dataBrt || obterHojeIso()).replace(/\//g, "-");
    const url = URL.createObjectURL(zipBlob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `boletins-estacao-ka-${dataSlug}.zip`;
    a.click();

    setTimeout(() => URL.revokeObjectURL(url), 2000);
    if (statusEl) {
      statusEl.textContent = `ZIP gerado com ${ultimasPublicacoes.length} imagem(ns).`;
    }
  } catch (err) {
    console.error("Falha ao gerar ZIP:", err);
    if (statusEl) statusEl.textContent = "Erro ao gerar o arquivo ZIP.";
  } finally {
    setCarregando(false);
  }
}

async function compartilharPublicacao(idx) {
  const p = ultimasPublicacoes[idx];
  if (!p?.blob) return;

  const arquivo = new File([p.blob], nomeArquivoPublicacao(p), { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
    try {
      await navigator.share({
        title: `Boletim ${p.cod} - Estação KA`,
        text: p.texto,
        files: [arquivo]
      });
      return;
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
  }

  baixarPublicacao(idx);
  window.open(`https://wa.me/?text=${encodeURIComponent(p.texto)}`, "_blank", "noopener");
}

function renderizarGradePublicacoes() {
  const wrap = document.getElementById("bol-cards-wrap");
  const grid = document.getElementById("bol-cards-grid");
  if (!wrap || !grid) return;

  if (!ultimasPublicacoes.length) {
    wrap.hidden = true;
    grid.innerHTML = "";
    return;
  }

  grid.innerHTML = ultimasPublicacoes
    .map(
      (p, idx) => `
      <article class="pub-card">
        <img src="${p.url}" alt="Publicação ${p.cod} - ${p.nome}" />
        <div class="pub-card-title">${p.cod} · ${p.nome}${p.uf ? ` (${p.uf})` : ""}</div>
        <div class="pub-card-actions">
          <button type="button" class="btn-acao" data-baixar="${idx}">⬇ PNG</button>
          <button type="button" class="btn-acao btn-whats" data-compartilhar="${idx}">📤 Enviar</button>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll("[data-baixar]").forEach((btn) => {
    btn.addEventListener("click", () => baixarPublicacao(Number(btn.dataset.baixar)));
  });
  grid.querySelectorAll("[data-compartilhar]").forEach((btn) => {
    btn.addEventListener("click", () => compartilharPublicacao(Number(btn.dataset.compartilhar)));
  });

  wrap.hidden = false;
}

async function gerarImagemBoletim() {
  if (gerandoImagem) return;
  const statusEl = document.getElementById("bol-status");
  const assinaturaAtual = obterAssinaturaSelecao();

  if (
    !ultimoBoletimDados?.resumos?.length ||
    ultimoBoletimDados.assinatura !== assinaturaAtual
  ) {
    await gerarBoletim();
  }
  if (!ultimoBoletimDados?.resumos?.length) return;

  gerandoImagem = true;
  setCarregando(true, "Gerando cards por estação");
  try {
    limparPublicacoesAnteriores();
    const { dataBrt, resumos } = ultimoBoletimDados;

    for (const e of resumos) {
      const blob = await desenharPublicacaoEstacao(dataBrt, e);
      if (!blob) continue;
      ultimasPublicacoes.push({
        cod: e.cod,
        nome: e.nome,
        uf: e.uf,
        dataBrt,
        blob,
        url: URL.createObjectURL(blob),
        texto: `🌦️ *Boletim Estação KA* (${dataBrt})\n${e.texto}`
      });
    }

    renderizarGradePublicacoes();
    if (statusEl) {
      statusEl.textContent = `${ultimasPublicacoes.length} publicação(ões) gerada(s).`;
    }
  } catch (err) {
    console.error("Erro ao gerar imagens:", err);
    if (statusEl) statusEl.textContent = "Erro ao gerar imagem (vê a consola).";
  } finally {
    gerandoImagem = false;
    setCarregando(false);
  }
}

async function compartilharBoletim() {
  if (!ultimasPublicacoes.length && ultimoBoletimDados?.resumos?.length) {
    await gerarImagemBoletim();
  }

  const arquivos = ultimasPublicacoes.map(
    (p) => new File([p.blob], nomeArquivoPublicacao(p), { type: "image/png" })
  );
  const texto = document.getElementById("bol-texto")?.value || "";

  if (arquivos.length && navigator.canShare && navigator.canShare({ files: arquivos })) {
    try {
      await navigator.share({
        title: "Boletim Meteorológico - Estação KA",
        text: texto,
        files: arquivos
      });
      return;
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
  }

  ultimasPublicacoes.forEach((_, idx) => baixarPublicacao(idx));
  if (texto.trim()) {
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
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
});

document.getElementById("bol-regiao")?.addEventListener("change", (e) => {
  invalidarCacheBoletim();
  carregarEstacoes(e.target.value);
});

document.getElementById("bol-estado")?.addEventListener("change", (e) => {
  invalidarCacheBoletim();
  renderizarListaEstacoes(e.target.value);
});

document.getElementById("bol-data")?.addEventListener("change", invalidarCacheBoletim);

document.getElementById("estacoes-list")?.addEventListener("change", (e) => {
  if (e.target.classList.contains("chk-estacao")) invalidarCacheBoletim();
});

document.getElementById("btn-marcar-todas")?.addEventListener("click", () => {
  document.querySelectorAll(".chk-estacao").forEach((c) => (c.checked = true));
  invalidarCacheBoletim();
});

document.getElementById("btn-limpar-todas")?.addEventListener("click", () => {
  document.querySelectorAll(".chk-estacao").forEach((c) => (c.checked = false));
  invalidarCacheBoletim();
});

document.getElementById("btn-gerar-boletim")?.addEventListener("click", gerarBoletim);
document.getElementById("btn-gerar-imagem")?.addEventListener("click", gerarImagemBoletim);
document.getElementById("btn-compartilhar")?.addEventListener("click", compartilharBoletim);
document.getElementById("btn-baixar-todas")?.addEventListener("click", baixarTodasEmZip);

document.getElementById("btn-copiar")?.addEventListener("click", async () => {
  const texto = document.getElementById("bol-texto")?.value || "";
  const statusEl = document.getElementById("bol-status");
  if (!texto.trim()) return;
  try {
    await navigator.clipboard.writeText(texto);
    if (statusEl) statusEl.textContent = "Texto copiado!";
  } catch (_) {
    document.getElementById("bol-texto")?.select();
    document.execCommand("copy");
    if (statusEl) statusEl.textContent = "Texto copiado!";
  }
});

(async function init() {
  const dataEl = document.getElementById("bol-data");
  if (dataEl) dataEl.value = obterHojeIso();
  await carregarEstacoes("centro-oeste", "GO");
})();