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

const COLUNAS_EXPORTACAO = [
  "codigo_estacao",
  "nome_estacao",
  "uf",
  "data_brt",
  "hora_brt",
  "data_hora_utc",
  "temp_inst_c",
  "temp_max_c",
  "temp_min_c",
  "umid_inst_pct",
  "umid_max_pct",
  "umid_min_pct",
  "pto_orvalho_inst_c",
  "pto_orvalho_max_c",
  "pto_orvalho_min_c",
  "pressao_inst_hpa",
  "pressao_max_hpa",
  "pressao_min_hpa",
  "chuva_mm",
  "vento_vel_ms",
  "vento_raj_ms",
  "vento_dir_graus",
  "radiacao_kj_m2"
];

let estacoesCache = [];
let ultimasLinhasExportacao = [];

// =========================================================
// HELPERS
// =========================================================
function setCarregando(ativo, texto = "Buscando dados") {
  const overlay = document.getElementById("loading-overlay");
  if (!overlay) return;
  const label = overlay.querySelector(".loading-text");
  if (label) label.textContent = texto;
  if (ativo) overlay.removeAttribute("hidden");
  else overlay.setAttribute("hidden", "");
}

function resolverUrl(chave, caminhoPadrao) {
  return typeof window.imetResolverUrl === "function"
    ? window.imetResolverUrl(chave, caminhoPadrao)
    : caminhoPadrao;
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

function parseIsoDate(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

function formatDateUtcIso(dt) {
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function isoParaBrt(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

function listarDatasIntervalo(inicioIso, fimIso, maxDias = 93) {
  const ini = parseIsoDate(inicioIso);
  const fim = parseIsoDate(fimIso);
  if (!ini || !fim || ini > fim) return [];

  const datas = [];
  const atual = new Date(ini.getTime());
  while (atual <= fim) {
    datas.push(formatDateUtcIso(atual));
    if (datas.length > maxDias) return null;
    atual.setUTCDate(atual.getUTCDate() + 1);
  }
  return datas;
}

function escaparHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escaparCsv(v, sep = ";") {
  const s = v === null || v === undefined ? "" : String(v);
  if (s.includes(sep) || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function dispararDownload(blob, nomeArquivo) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// =========================================================
// ESTAÇÕES
// =========================================================
function atualizarSelectEstados(regiao, ufPreferida = "") {
  const select = document.getElementById("bx-estado");
  if (!select) return;

  const baseUfs = regiao ? (ESTADOS_POR_REGIAO[regiao] || []) : TODOS_ESTADOS;
  const ufsCache = Array.from(
    new Set(
      estacoesCache
        .map((e) => String(e.uf || "").toUpperCase())
        .filter((uf) => baseUfs.includes(uf))
    )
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
          <input type="checkbox" class="chk-estacao" value="${escaparHtml(cod)}" data-nome="${escaparHtml(nome)}" data-uf="${escaparHtml(estUf)}" />
          <span class="estacao-cod">${escaparHtml(cod)}</span>
          <span>${escaparHtml(nome)}${estUf ? ` - ${escaparHtml(estUf)}` : ""}</span>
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
      const url = new URL(urlBase, window.location.origin);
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

  if (
    normalizarRegiaoApi(regiao) === "CO" &&
    !lista.some((e) => String(e.codigo_wmo || "").toUpperCase() === "A001")
  ) {
    lista.unshift(ESTACAO_BRASILIA);
  }

  estacoesCache = lista;
  atualizarSelectEstados(regiao, ufPreferida);
  renderizarListaEstacoes(document.getElementById("bx-estado")?.value || "");
}

// =========================================================
// CONSULTA E NORMALIZAÇÃO
// =========================================================
function normalizarRegistro(cod, nome, uf, r) {
  return {
    codigo_estacao: cod,
    nome_estacao: nome,
    uf,
    data_brt: r.data_brt ?? "",
    hora_brt: r.hora_brt ?? "",
    data_hora_utc: r.data_hora_utc ?? r.timestamp_utc ?? "",
    temp_inst_c: r.temp_inst_c ?? "",
    temp_max_c: r.temp_max_c ?? "",
    temp_min_c: r.temp_min_c ?? "",
    umid_inst_pct: r.umid_inst_pct ?? "",
    umid_max_pct: r.umid_max_pct ?? "",
    umid_min_pct: r.umid_min_pct ?? "",
    pto_orvalho_inst_c: r.pto_orvalho_inst_c ?? "",
    pto_orvalho_max_c: r.pto_orvalho_max_c ?? "",
    pto_orvalho_min_c: r.pto_orvalho_min_c ?? "",
    pressao_inst_hpa: r.pressao_inst_hpa ?? "",
    pressao_max_hpa: r.pressao_max_hpa ?? "",
    pressao_min_hpa: r.pressao_min_hpa ?? "",
    chuva_mm: r.chuva_mm ?? "",
    vento_vel_ms: r.vento_vel_ms ?? "",
    vento_raj_ms: r.vento_raj_ms ?? "",
    vento_dir_graus: r.vento_dir_graus ?? "",
    radiacao_kj_m2: r.radiacao_kj_m2 ?? ""
  };
}

async function consultarDadosIntervalo() {
  const statusEl = document.getElementById("bx-status");
  const selecionadas = Array.from(document.querySelectorAll(".chk-estacao:checked"));
  const dataInicio = document.getElementById("bx-data-inicio")?.value || "";
  const dataFim = document.getElementById("bx-data-fim")?.value || "";

  if (!selecionadas.length) {
    if (statusEl) statusEl.textContent = "Selecione pelo menos 1 estação.";
    return null;
  }

  const datasIso = listarDatasIntervalo(dataInicio, dataFim);
  if (!datasIso) {
    if (statusEl) {
      statusEl.textContent = "Intervalo inválido (verifique data inicial/final ou limite de 93 dias).";
    }
    return null;
  }

  const apiUrl = resolverUrl("CLIMA_URL", "/meteo/go/");
  if (!apiUrl) {
    if (statusEl) statusEl.textContent = "URL da API não configurada em js/config.js.";
    return null;
  }

  setCarregando(true, "Consultando registros...");
  if (statusEl) statusEl.textContent = "";

  try {
    const token = localStorage.getItem("auth_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const linhas = [];

    for (const chk of selecionadas) {
      const cod = chk.value;
      const nome = chk.dataset.nome || cod;
      const uf = chk.dataset.uf || "";

      for (const iso of datasIso) {
        const dataBrt = isoParaBrt(iso);
        const url = new URL(apiUrl, window.location.origin);
        url.searchParams.set("codigo", cod);
        url.searchParams.set("data_brt", dataBrt);
        url.searchParams.set("limite", "200");

        const res = await fetch(url.toString(), { headers });
        if (!res.ok) continue;
        const json = await res.json();
        const regs = Array.isArray(json?.registros) ? json.registros : [];
        for (const r of regs) {
          linhas.push(normalizarRegistro(cod, nome, uf, r));
        }
      }
    }

    ultimasLinhasExportacao = linhas;
    renderizarPrevia(linhas);

    if (statusEl) {
      statusEl.textContent = linhas.length
        ? `${linhas.length} registro(s) carregado(s) para exportação.`
        : "Nenhum registro encontrado no intervalo selecionado.";
    }

    return linhas;
  } catch (err) {
    console.warn("Erro ao consultar dados:", err);
    if (statusEl) statusEl.textContent = "Erro ao consultar a API.";
    return null;
  } finally {
    setCarregando(false);
  }
}

function renderizarPrevia(linhas) {
  const wrap = document.getElementById("bx-preview-wrap");
  const head = document.getElementById("bx-preview-head");
  const body = document.getElementById("bx-preview-body");
  const totalEl = document.getElementById("bx-total-linhas");
  if (!wrap || !head || !body) return;

  if (!linhas.length) {
    wrap.hidden = true;
    head.innerHTML = "";
    body.innerHTML = "";
    return;
  }

  head.innerHTML = `<tr>${COLUNAS_EXPORTACAO.map((c) => `<th>${escaparHtml(c)}</th>`).join("")}</tr>`;
  const amostra = linhas.slice(0, 50);
  body.innerHTML = amostra
    .map(
      (row) =>
        `<tr>${COLUNAS_EXPORTACAO.map((c) => `<td>${escaparHtml(row[c])}</td>`).join("")}</tr>`
    )
    .join("");

  if (totalEl) totalEl.textContent = `${linhas.length} linha(s) no total`;
  wrap.hidden = false;
}

// =========================================================
// EXPORTAÇÃO CSV E XLS
// =========================================================
function nomeBaseArquivo() {
  const ini = (document.getElementById("bx-data-inicio")?.value || "inicio").replace(/-/g, "");
  const fim = (document.getElementById("bx-data-fim")?.value || "fim").replace(/-/g, "");
  const uf = (document.getElementById("bx-estado")?.value || "todas").toLowerCase();
  return `estacao-ka-${uf}-${ini}-${fim}`;
}

async function exportarCsv() {
  const linhas = ultimasLinhasExportacao.length
    ? ultimasLinhasExportacao
    : await consultarDadosIntervalo();
  if (!linhas || !linhas.length) return;

  const sep = ";";
  const cabecalho = COLUNAS_EXPORTACAO.map((c) => escaparCsv(c, sep)).join(sep);
  const corpo = linhas.map((row) =>
    COLUNAS_EXPORTACAO.map((c) => escaparCsv(row[c], sep)).join(sep)
  );
  const conteudo = `\uFEFF${[cabecalho, ...corpo].join("\r\n")}`;
  const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
  dispararDownload(blob, `${nomeBaseArquivo()}.csv`);
}

async function exportarXls() {
  const linhas = ultimasLinhasExportacao.length
    ? ultimasLinhasExportacao
    : await consultarDadosIntervalo();
  if (!linhas || !linhas.length) return;

  const ths = COLUNAS_EXPORTACAO.map((c) => `<th>${escaparHtml(c)}</th>`).join("");
  const trs = linhas
    .map(
      (row) =>
        `<tr>${COLUNAS_EXPORTACAO.map((c) => `<td>${escaparHtml(row[c])}</td>`).join("")}</tr>`
    )
    .join("");

  const htmlXls = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="UTF-8" />
      <xml>
        <x:ExcelWorkbook>
          <x:ExcelWorksheets>
            <x:ExcelWorksheet>
              <x:Name>Dados Estacao KA</x:Name>
              <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
            </x:ExcelWorksheet>
          </x:ExcelWorksheets>
        </x:ExcelWorkbook>
      </xml>
    </head>
    <body>
      <table border="1">
        <thead><tr>${ths}</tr></thead>
        <tbody>${trs}</tbody>
      </table>
    </body>
    </html>
  `.trim();

  const blob = new Blob([`\uFEFF${htmlXls}`], {
    type: "application/vnd.ms-excel;charset=utf-8;"
  });
  dispararDownload(blob, `${nomeBaseArquivo()}.xls`);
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

document.getElementById("bx-regiao")?.addEventListener("change", (e) => {
  ultimasLinhasExportacao = [];
  renderizarPrevia([]);
  carregarEstacoes(e.target.value);
});

document.getElementById("bx-estado")?.addEventListener("change", (e) => {
  ultimasLinhasExportacao = [];
  renderizarPrevia([]);
  renderizarListaEstacoes(e.target.value);
});

document.getElementById("btn-marcar-todas")?.addEventListener("click", () => {
  document.querySelectorAll(".chk-estacao").forEach((c) => (c.checked = true));
});

document.getElementById("btn-limpar-todas")?.addEventListener("click", () => {
  document.querySelectorAll(".chk-estacao").forEach((c) => (c.checked = false));
});

document.getElementById("btn-consultar")?.addEventListener("click", () => {
  ultimasLinhasExportacao = [];
  consultarDadosIntervalo();
});

document.getElementById("btn-baixar-csv")?.addEventListener("click", exportarCsv);
document.getElementById("btn-baixar-xls")?.addEventListener("click", exportarXls);

(async function init() {
  const hoje = obterHojeIso();
  const iniEl = document.getElementById("bx-data-inicio");
  const fimEl = document.getElementById("bx-data-fim");
  if (iniEl) iniEl.value = hoje;
  if (fimEl) fimEl.value = hoje;
  await carregarEstacoes("centro-oeste", "GO");
})();