/* ==========================================================================
   1. Constantes e Mapeamento de Colunas (INMET -> API)
   ========================================================================== */
const MAPA_COLUNAS = {
  data: "data_brt",
  "hora (utc)": "hora_utc",
  "temp. ins. (c)": "temp_inst_c",
  "temp. max. (c)": "temp_max_c",
  "temp. min. (c)": "temp_min_c",
  "umi. ins. (%)": "umid_inst_pct",
  "umi. max. (%)": "umid_max_pct",
  "umi. min. (%)": "umid_min_pct",
  "pto orvalho ins. (c)": "pto_orvalho_inst_c",
  "pto orvalho max. (c)": "pto_orvalho_max_c",
  "pto orvalho min. (c)": "pto_orvalho_min_c",
  "pressao ins. (hpa)": "pressao_inst_hpa",
  "pressao max. (hpa)": "pressao_max_hpa",
  "pressao min. (hpa)": "pressao_min_hpa",
  "vel. vento (m/s)": "vento_vel_ms",
  "dir. vento (m/s)": "vento_dir_graus",
  "dir. vento (graus)": "vento_dir_graus",
  "raj. vento (m/s)": "vento_raj_ms",
  "radiacao (kj/m²)": "radiacao_kj_m2",
  "chuva (mm)": "chuva_mm"
};

const ESTADOS_POR_REGIAO_UPLOAD = {
  CO: ["DF", "GO", "MT", "MS"],
  SE: ["ES", "MG", "RJ", "SP"],
  S: ["PR", "RS", "SC"],
  NE: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"],
  N: ["AC", "AP", "AM", "PA", "RO", "RR", "TO"]
};

const TODOS_ESTADOS_UPLOAD = Array.from(
  new Set(Object.values(ESTADOS_POR_REGIAO_UPLOAD).flat())
).sort();

const STORAGE_CONEXAO_KEY = "imet_upload_conexao";
const URL_ESTACOES_PADRAO = "https://estacaoka.onrender.com/meteo/go/estacoes/";
const URL_IMPORTAR_CSV_PADRAO = "https://estacaoka.onrender.com/meteo/go/importar-csv/";

let registrosParseados = [];
let cabecalhosOriginais = [];
let conectado = false;
let tokenSessao = "";
let urlEstacoesAtiva = "";
let urlUploadAtiva = "";
let estacoesPorCodigo = new Map();
let estacaoSelecionada = null;

/* ==========================================================================
   2. Resolução de URLs e Autenticação
   ========================================================================== */
function sanearUrlHttp(valor) {
  const texto = String(valor || "").trim();
  if (!texto) return "";
  const match = texto.match(/https?:\/\/.*/i);
  if (!match) return "";
  const bruto = match[0];
  const segunda = bruto.slice(8).search(/https?:\/\//i);
  const candidato = segunda >= 0 ? bruto.slice(8 + segunda) : bruto;
  try {
    const parsed = new URL(candidato);
    return /^https?:$/i.test(parsed.protocol) ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function resolverUrl(chave, caminhoPadrao) {
  if (typeof window.imetResolverUrl === "function") {
    const resolvido = sanearUrlHttp(window.imetResolverUrl(chave, caminhoPadrao));
    if (resolvido) return resolvido;
  }
  const base = (window.IMET_CONFIG?.API_BASE_URL || "").replace(/\/+$/, "");
  if (base && /^https?:\/\//i.test(base) && caminhoPadrao.startsWith("/")) {
    return sanearUrlHttp(`${base}${caminhoPadrao}`);
  }
  return sanearUrlHttp(caminhoPadrao) || caminhoPadrao;
}

function obterConexao() {
  const urlBruta = (document.getElementById("upload-url")?.value || "").trim();
  const url = sanearUrlHttp(urlBruta) || urlBruta;
  const chave = (document.getElementById("upload-chave")?.value || "").trim();
  const login = (document.getElementById("upload-login")?.value || "").trim();
  const senha = document.getElementById("upload-senha")?.value || "";
  return { url, chave, login, senha };
}

function validarConexaoObrigatoria(conn) {
  if (!conn.url) return "Informe a URL do endpoint.";
  try {
    const parsed = new URL(conn.url);
    if (!/^https?:$/i.test(parsed.protocol)) {
      return "A URL do endpoint deve começar com http:// ou https://.";
    }
  } catch {
    return "A URL do endpoint é inválida.";
  }
  if (!conn.chave) return "Informe a Chave (API Key / Token).";
  if (!conn.login) return "Informe o Login.";
  if (!conn.senha) return "Informe a Senha.";
  return "";
}

function carregarConexaoSalva() {
  let salva = {};
  try {
    salva = JSON.parse(localStorage.getItem(STORAGE_CONEXAO_KEY) || "{}");
  } catch {
    salva = {};
  }

  const elUrl = document.getElementById("upload-url");
  const elLogin = document.getElementById("upload-login");

  if (elUrl) {
    const urlSalva = sanearUrlHttp(salva.urlLogin || salva.url);
    elUrl.value = urlSalva || resolverUrl("ESTACOES_URL", URL_ESTACOES_PADRAO);
  }

  if (elLogin && salva.login) elLogin.value = salva.login;
}

function salvarConexao(conn, urlUploadDefinida = "") {
  try {
    const urlLoginLimpa = sanearUrlHttp(conn.url) || URL_ESTACOES_PADRAO;
    const payload = {
      urlLogin: urlLoginLimpa,
      url: urlUploadDefinida || urlLoginLimpa,
      login: conn.login
    };
    localStorage.setItem(STORAGE_CONEXAO_KEY, JSON.stringify(payload));
  } catch {
    // ignora erro de armazenamento
  }
}

function montarHeadersAutenticacao(conn) {
  const headers = {};
  const tokenEfetivo = tokenSessao || conn.chave;

  if (tokenEfetivo) {
    headers.Authorization = tokenEfetivo.toLowerCase().startsWith("bearer ")
      ? tokenEfetivo
      : `Bearer ${tokenEfetivo}`;
    headers["X-API-Key"] = conn.chave.replace(/^bearer\s+/i, "");
  }
  return headers;
}

function resolverUrlEstacoesLogin(urlInformada) {
  const limpa = sanearUrlHttp(urlInformada) || URL_ESTACOES_PADRAO;
  const parsed = new URL(limpa);

  if (/\/estacoes\/?$/i.test(parsed.pathname)) {
    return parsed.toString();
  }
  if (/\/importar-csv\/?$/i.test(parsed.pathname)) {
    parsed.pathname = parsed.pathname.replace(/\/importar-csv\/?$/i, "/estacoes/");
    return parsed.toString();
  }
  if (/\/api\/v\d+\/?$/i.test(parsed.pathname)) {
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, "")}/meteo/go/estacoes/`;
  }

  return parsed.toString();
}

function resolverUrlImportarCsv(urlLogin, corpoResposta = {}) {
  const doServidor = sanearUrlHttp(
    corpoResposta?.importar_csv_url || corpoResposta?.upload_url || corpoResposta?.endpoint_upload
  );
  if (doServidor) return doServidor;

  const configurada = sanearUrlHttp(resolverUrl("UPLOAD_URL", ""));
  if (configurada && /\/importar-csv\/?$/i.test(new URL(configurada).pathname)) {
    return configurada;
  }

  try {
    const parsed = new URL(sanearUrlHttp(urlLogin) || URL_ESTACOES_PADRAO);
    if (/\/estacoes\/?$/i.test(parsed.pathname)) {
      parsed.pathname = parsed.pathname.replace(/\/estacoes\/?$/i, "/importar-csv/");
      return parsed.toString();
    }
    return `${parsed.origin}/meteo/go/importar-csv/`;
  } catch {
    return URL_IMPORTAR_CSV_PADRAO;
  }
}

function candidatasUrlToken(urlBase) {
  const parsed = new URL(sanearUrlHttp(urlBase) || URL_ESTACOES_PADRAO);
  const raiz = parsed.origin;
  const basePath = parsed.pathname.replace(/\/(meteo\/)?go\/(estacoes|importar-csv|upload|salvar)\/?$/i, "");
  const prefixo = basePath && basePath !== "/" ? basePath.replace(/\/+$/, "") : "";
  return [
    `${raiz}${prefixo}/token/`,
    `${raiz}${prefixo}/auth/login/`,
    `${raiz}/api/token/`
  ];
}

async function tentarObterToken(conn) {
  const candidatos = candidatasUrlToken(conn.url);
  for (const urlToken of candidatos) {
    try {
      const res = await fetch(urlToken, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": conn.chave.replace(/^bearer\s+/i, "")
        },
        body: JSON.stringify({
          username: conn.login,
          login: conn.login,
          password: conn.senha,
          senha: conn.senha
        })
      });
      if (!res.ok) continue;
      const data = await res.json().catch(() => ({}));
      const token = data?.access || data?.token || data?.key || "";
      if (token) {
        tokenSessao = token;
        return token;
      }
    } catch {
      // tenta próxima rota candidata
    }
  }
  return "";
}

/* ==========================================================================
   3. Cascata Região -> Estado (UF) -> Estação
   ========================================================================== */
function atualizarEstadosUploadPorRegiao(ufPreferida = "") {
  const selectRegiao = document.getElementById("upload-regiao");
  const selectEstado = document.getElementById("upload-estado");
  if (!selectRegiao || !selectEstado) return;

  const regiao = String(selectRegiao.value || "").trim().toUpperCase();
  const baseUfs = regiao ? (ESTADOS_POR_REGIAO_UPLOAD[regiao] || []) : TODOS_ESTADOS_UPLOAD;

  const ufsComEstacao = Array.from(
    new Set(
      Array.from(estacoesPorCodigo.values())
        .map((e) => String(e.uf || "").trim().toUpperCase())
        .filter((uf) => baseUfs.includes(uf))
    )
  ).sort();

  const ufsExibidas = ufsComEstacao.length ? ufsComEstacao : baseUfs;
  const atual = String(ufPreferida || selectEstado.value || "").trim().toUpperCase();

  selectEstado.textContent = "";

  const optTodos = document.createElement("option");
  optTodos.value = "";
  optTodos.textContent = "Todos os estados";
  selectEstado.appendChild(optTodos);

  ufsExibidas.forEach((uf) => {
    const opt = document.createElement("option");
    opt.value = uf;
    opt.textContent = uf;
    selectEstado.appendChild(opt);
  });

  if (ufsExibidas.includes(atual)) {
    selectEstado.value = atual;
  } else if (regiao === "CO" && ufsExibidas.includes("GO")) {
    selectEstado.value = "GO";
  } else {
    selectEstado.value = "";
  }
}

function preencherEstacoesUploadPorEstado(ufFiltro = "") {
  const selectEstacao = document.getElementById("upload-estacao");
  if (!selectEstacao) return;

  const ufLimpa = String(ufFiltro || "").trim().toUpperCase();
  const anterior = String(selectEstacao.value || "").trim().toUpperCase();
  const todas = Array.from(estacoesPorCodigo.values());

  const filtradas = ufLimpa
    ? todas.filter((e) => String(e.uf || "").trim().toUpperCase() === ufLimpa)
    : todas;

  selectEstacao.textContent = "";

  if (!filtradas.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = conectado
      ? (ufLimpa ? `Nenhuma estação em ${ufLimpa}` : "Nenhuma estação encontrada")
      : "Conecte para carregar estações";
    selectEstacao.appendChild(opt);
    estacaoSelecionada = null;
    atualizarBotaoEnvio();
    return;
  }

  filtradas.forEach((e) => {
    const opt = document.createElement("option");
    opt.value = e.codigo_wmo;
    opt.textContent = `${e.codigo_wmo} - ${e.estacao}`;
    selectEstacao.appendChild(opt);
  });

  const codigos = filtradas.map((e) => e.codigo_wmo);
  selectEstacao.value = codigos.includes(anterior) ? anterior : codigos[0];
}

/* ==========================================================================
   4. Interface, Estado e Tabela de Pré-visualização
   ========================================================================== */
function setStatus(mensagem, tipo = "info") {
  const el = document.getElementById("status-upload");
  if (!el) return;
  el.textContent = mensagem;
  el.dataset.tipo = tipo;
}

function setEstadoConexao(texto, estaConectado) {
  conectado = estaConectado;
  const el = document.getElementById("estado-conexao");
  const selectEstacao = document.getElementById("upload-estacao");
  if (el) el.textContent = texto;
  if (selectEstacao) selectEstacao.disabled = !estaConectado;
  atualizarBotaoEnvio();
}

function atualizarBotaoEnvio() {
  const arquivo = document.getElementById("upload-arquivo")?.files?.[0];
  const estacao = document.getElementById("upload-estacao")?.value;
  const conn = obterConexao();
  const conexaoValida = !validarConexaoObrigatoria(conn);
  const btn = document.getElementById("btn-enviar-upload");
  if (btn) {
    btn.disabled = !(
      conectado &&
      conexaoValida &&
      urlUploadAtiva &&
      arquivo &&
      estacao &&
      registrosParseados.length > 0
    );
  }
}

function renderizarTabela(headers, registros) {
  const thead = document.getElementById("tabela-head");
  const tbody = document.getElementById("tabela-body");
  const contador = document.getElementById("contador-registros");

  if (contador) {
    contador.textContent = `${registros.length} ${registros.length === 1 ? "linha" : "linhas"}`;
  }

  if (thead) thead.textContent = "";
  if (tbody) tbody.textContent = "";

  if (!registros.length) {
    if (tbody) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.className = "condition";
      td.textContent = "Sem registos carregados.";
      tr.appendChild(td);
      tbody.appendChild(tr);
    }
    return;
  }

  const colunasExibidas = headers.slice(0, 10);
  const chaves = Object.keys(registros[0]).slice(0, 10);

  if (thead) {
    const tr = document.createElement("tr");
    colunasExibidas.forEach((h) => {
      const th = document.createElement("th");
      th.textContent = h;
      tr.appendChild(th);
    });
    thead.appendChild(tr);
  }

  if (tbody) {
    registros.slice(0, 100).forEach((reg) => {
      const tr = document.createElement("tr");
      chaves.forEach((k) => {
        const td = document.createElement("td");
        const v = reg[k];
        td.textContent = v === null || v === undefined || v === "" ? "---" : String(v);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }
}

/* ==========================================================================
   5. Parser CSV (INMET / ; ou ,)
   ========================================================================== */
function normalizarCabecalho(col) {
  return String(col || "").replace(/^\uFEFF/, "").trim().toLowerCase();
}

function detectarSeparador(texto) {
  const primeiraLinha = texto.split(/\r?\n/).find((l) => l.trim().length > 0) || "";
  const pontoVirgula = (primeiraLinha.match(/;/g) || []).length;
  const virgula = (primeiraLinha.match(/,/g) || []).length;
  return pontoVirgula >= virgula ? ";" : ",";
}

function parsearLinhaCsv(linha, separador) {
  const campos = [];
  let atual = "";
  let entreAspas = false;

  for (let i = 0; i < linha.length; i++) {
    const ch = linha[i];
    if (ch === '"') {
      if (entreAspas && linha[i + 1] === '"') {
        atual += '"';
        i++;
      } else {
        entreAspas = !entreAspas;
      }
    } else if (ch === separador && !entreAspas) {
      campos.push(atual.trim());
      atual = "";
    } else {
      atual += ch;
    }
  }
  campos.push(atual.trim());
  return campos;
}

function normalizarNumero(valor) {
  if (valor === undefined || valor === null) return null;
  const limpo = String(valor).trim().replace(",", ".");
  if (limpo === "") return null;
  const num = Number(limpo);
  return Number.isFinite(num) ? num : limpo;
}

function parsearCsvMeteo(texto) {
  const linhas = texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (linhas.length < 2) {
    throw new Error("O CSV não contém cabeçalho e linhas de dados.");
  }

  const separador = detectarSeparador(texto);
  const headers = parsearLinhaCsv(linhas[0], separador).map((h) => h.replace(/^\uFEFF/, ""));
  const chavesApi = headers.map((h) => MAPA_COLUNAS[normalizarCabecalho(h)] || normalizarCabecalho(h));

  const registros = [];
  for (let i = 1; i < linhas.length; i++) {
    const valores = parsearLinhaCsv(linhas[i], separador);
    if (valores.every((v) => v === "")) continue;

    const item = {};
    chavesApi.forEach((chave, idx) => {
      const rawVal = valores[idx] ?? "";
      if (chave === "data_brt" || chave === "hora_utc") {
        item[chave] = rawVal;
      } else {
        item[chave] = normalizarNumero(rawVal);
      }
    });
    registros.push(item);
  }

  return { headers, registros };
}

/* ==========================================================================
   6. Fluxo de Conexão e Busca dos Dados da Estação
   ========================================================================== */
async function conectarECarregarEstacoes() {
  const conn = obterConexao();
  const erro = validarConexaoObrigatoria(conn);
  if (erro) {
    setEstadoConexao("Desconectado — preencha todos os campos obrigatórios.", false);
    setStatus(erro, "erro");
    return;
  }

  const btnConectar = document.getElementById("btn-conectar");
  const elUrl = document.getElementById("upload-url");
  const regiao = document.getElementById("upload-regiao")?.value || "CO";
  const ufPreferida = (document.getElementById("upload-estado")?.value || "").trim().toUpperCase();

  if (btnConectar) btnConectar.disabled = true;
  urlUploadAtiva = "";
  urlEstacoesAtiva = "";
  estacoesPorCodigo = new Map();
  estacaoSelecionada = null;

  setEstadoConexao("A autenticar na API principal...", false);
  setStatus("A validar credenciais e carregar estações...", "info");

  try {
    tokenSessao = "";

    const urlEstacoes = new URL(resolverUrlEstacoesLogin(conn.url));
    urlEstacoes.searchParams.set("regiao", regiao);

    let res = await fetch(urlEstacoes.toString(), {
      headers: montarHeadersAutenticacao(conn)
    });

    if (res.status === 401 || res.status === 403) {
      const obtido = await tentarObterToken(conn);
      if (obtido) {
        res = await fetch(urlEstacoes.toString(), {
          headers: montarHeadersAutenticacao(conn)
        });
      }
    }

    if (res.status === 401 || res.status === 403) {
      throw new Error(`Falha de autenticação (HTTP ${res.status}). Verifique Chave, Login e Senha.`);
    }
    if (!res.ok) {
      throw new Error(`API principal respondeu com HTTP ${res.status} em ${urlEstacoes.pathname}.`);
    }

    const json = await res.json().catch(() => ({}));
    const estacoes = Array.isArray(json?.estacoes)
      ? json.estacoes
      : Array.isArray(json)
        ? json
        : [];

    urlEstacoesAtiva = urlEstacoes.toString().split("?")[0];
    urlUploadAtiva = resolverUrlImportarCsv(urlEstacoesAtiva, json);
    if (elUrl) elUrl.value = urlUploadAtiva;
    salvarConexao({ ...conn, url: urlEstacoesAtiva }, urlUploadAtiva);

    estacoes.forEach((e) => {
      const codigo = String(e.codigo_wmo ?? e.codigo ?? "").trim().toUpperCase();
      if (!codigo) return;
      estacoesPorCodigo.set(codigo, {
        codigo_wmo: codigo,
        estacao: String(e.estacao ?? e.nome ?? codigo).trim(),
        uf: String(e.uf ?? "").trim().toUpperCase(),
        regiao: String(e.regiao ?? regiao).trim().toUpperCase(),
        latitude: e.latitude ?? null,
        longitude: e.longitude ?? null,
        altitude: e.altitude ?? null
      });
    });

    atualizarEstadosUploadPorRegiao(ufPreferida);
    const ufAtiva = document.getElementById("upload-estado")?.value || "";
    preencherEstacoesUploadPorEstado(ufAtiva);

    if (!estacoesPorCodigo.size) {
      setEstadoConexao(`Conectado (${conn.login}) — sem estações na região ${regiao}.`, true);
      setStatus(`Conectado. Destino de upload definido para ${urlUploadAtiva}.`, "info");
      return;
    }

    setEstadoConexao(`Conectado (${conn.login}) — ${estacoesPorCodigo.size} estações carregadas.`, true);
    await aoSelecionarEstacao();
  } catch (err) {
    urlUploadAtiva = "";
    urlEstacoesAtiva = "";
    setEstadoConexao("Desconectado — falha na conexão.", false);
    const detalhe =
      err instanceof TypeError
        ? "Falha de rede ou CORS (verifique se a página está em HTTP/HTTPS e se o backend permite a origem)."
        : err.message;
    setStatus(`Erro ao conectar: ${detalhe}`, "erro");
  } finally {
    if (btnConectar) btnConectar.disabled = false;
    atualizarBotaoEnvio();
  }
}

async function aoSelecionarEstacao() {
  const codigo = (document.getElementById("upload-estacao")?.value || "").trim().toUpperCase();
  if (!codigo) {
    estacaoSelecionada = null;
    atualizarBotaoEnvio();
    return;
  }

  estacaoSelecionada = estacoesPorCodigo.get(codigo) || {
    codigo_wmo: codigo,
    estacao: codigo,
    uf: (document.getElementById("upload-estado")?.value || "").trim().toUpperCase(),
    regiao: document.getElementById("upload-regiao")?.value || ""
  };

  if (urlEstacoesAtiva) {
    try {
      const conn = obterConexao();
      const urlDetalhe = new URL(urlEstacoesAtiva);
      urlDetalhe.searchParams.set("codigo_wmo", codigo);

      const res = await fetch(urlDetalhe.toString(), {
        headers: montarHeadersAutenticacao(conn)
      });

      if (res.ok) {
        const json = await res.json().catch(() => ({}));
        const lista = Array.isArray(json?.estacoes)
          ? json.estacoes
          : Array.isArray(json)
            ? json
            : [];
        const encontrada = lista[0];
        if (encontrada) {
          estacaoSelecionada = {
            codigo_wmo: String(encontrada.codigo_wmo ?? encontrada.codigo ?? codigo).trim().toUpperCase(),
            estacao: String(encontrada.estacao ?? encontrada.nome ?? codigo).trim(),
            uf: String(encontrada.uf ?? "").trim().toUpperCase(),
            regiao: String(encontrada.regiao ?? estacaoSelecionada.regiao).trim().toUpperCase(),
            latitude: encontrada.latitude ?? null,
            longitude: encontrada.longitude ?? null,
            altitude: encontrada.altitude ?? null
          };
          estacoesPorCodigo.set(codigo, estacaoSelecionada);
        }
      }
    } catch {
      // Mantém dados do cache se a consulta pontual falhar
    }
  }

  const infoUf = estacaoSelecionada.uf ? ` (${estacaoSelecionada.uf})` : "";
  setStatus(
    `Estação selecionada: ${estacaoSelecionada.codigo_wmo} - ${estacaoSelecionada.estacao}${infoUf}. Destino: ${urlUploadAtiva}.`,
    "ok"
  );
  atualizarBotaoEnvio();
}

async function aoSelecionarArquivo(event) {
  const arquivo = event.target.files?.[0];
  const resumo = document.getElementById("resumo-arquivo");

  if (!arquivo) {
    registrosParseados = [];
    cabecalhosOriginais = [];
    if (resumo) resumo.textContent = "Nenhum ficheiro selecionado.";
    renderizarTabela([], []);
    atualizarBotaoEnvio();
    return;
  }

  try {
    const texto = await arquivo.text();
    const { headers, registros } = parsearCsvMeteo(texto);
    cabecalhosOriginais = headers;
    registrosParseados = registros;

    if (resumo) {
      resumo.textContent = `${arquivo.name} — ${registros.length} registos prontos para envio.`;
    }
    renderizarTabela(headers, registros);
    setStatus(`Ficheiro "${arquivo.name}" lido com sucesso (${registros.length} registos).`, "ok");
  } catch (err) {
    registrosParseados = [];
    cabecalhosOriginais = [];
    renderizarTabela([], []);
    setStatus(`Erro ao ler CSV: ${err.message}`, "erro");
  } finally {
    atualizarBotaoEnvio();
  }
}

async function aoSubmeterUpload(event) {
  event.preventDefault();

  const conn = obterConexao();
  const erroConn = validarConexaoObrigatoria(conn);
  if (erroConn) {
    setStatus(erroConn, "erro");
    return;
  }
  if (!conectado || !urlUploadAtiva) {
    setStatus("Clique em Conectar para autenticar e definir a URL de upload.", "erro");
    return;
  }

  const codigo = (document.getElementById("upload-estacao")?.value || "").trim().toUpperCase();
  const regiaoForm = document.getElementById("upload-regiao")?.value || "";
  const ufForm = (document.getElementById("upload-estado")?.value || "").trim().toUpperCase();
  const modo = document.getElementById("upload-modo")?.value || "multipart";
  const arquivo = document.getElementById("upload-arquivo")?.files?.[0];

  if (!codigo || !arquivo || !registrosParseados.length) {
    setStatus("Selecione a estação e um CSV válido.", "erro");
    return;
  }

  const meta = estacaoSelecionada || estacoesPorCodigo.get(codigo) || {
    codigo_wmo: codigo,
    estacao: codigo,
    uf: ufForm,
    regiao: regiaoForm
  };
  const ufEnvio = meta.uf || ufForm;

  const destinoUpload = sanearUrlHttp(urlUploadAtiva) || URL_IMPORTAR_CSV_PADRAO;
  const headers = montarHeadersAutenticacao(conn);

  const btn = document.getElementById("btn-enviar-upload");
  if (btn) btn.disabled = true;
  setStatus(`A enviar ${registrosParseados.length} registos para ${meta.codigo_wmo} - ${meta.estacao}...`, "info");

  try {
    let response;
    if (modo === "json") {
      response = await fetch(destinoUpload, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          regiao: meta.regiao || regiaoForm,
          uf: ufEnvio,
          codigo: meta.codigo_wmo,
          codigo_wmo: meta.codigo_wmo,
          estacao: meta.estacao || "",
          registros: registrosParseados
        })
      });
    } else {
      const formData = new FormData();
      formData.append("regiao", meta.regiao || regiaoForm);
      formData.append("uf", ufEnvio);
      formData.append("codigo", meta.codigo_wmo);
      formData.append("codigo_wmo", meta.codigo_wmo);
      formData.append("estacao", meta.estacao || "");
      formData.append("arquivo", arquivo);

      response = await fetch(destinoUpload, {
        method: "POST",
        headers,
        body: formData
      });
    }

    const corpo = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(corpo?.detail || corpo?.erro || `Erro HTTP ${response.status}`);
    }

    const salvos = corpo?.salvos ?? corpo?.inseridos ?? corpo?.criados ?? registrosParseados.length;
    const qtdErros = Array.isArray(corpo?.erros) ? corpo.erros.length : 0;
    const sufixoErros = qtdErros ? ` (${qtdErros} linha(s) com erro).` : ".";
    setStatus(`Upload concluído para ${meta.codigo_wmo} (${salvos} registos salvos)${sufixoErros}`, "ok");
  } catch (err) {
    setStatus(`Falha no upload: ${err.message}`, "erro");
  } finally {
    atualizarBotaoEnvio();
  }
}

function limparFormulario() {
  const form = document.getElementById("upload-form");
  form?.reset();
  tokenSessao = "";
  urlEstacoesAtiva = "";
  urlUploadAtiva = "";
  estacoesPorCodigo = new Map();
  estacaoSelecionada = null;
  registrosParseados = [];
  cabecalhosOriginais = [];

  const elUrl = document.getElementById("upload-url");
  if (elUrl) elUrl.value = resolverUrl("ESTACOES_URL", URL_ESTACOES_PADRAO);

  atualizarEstadosUploadPorRegiao("GO");

  const resumo = document.getElementById("resumo-arquivo");
  const selectEstacao = document.getElementById("upload-estacao");
  if (resumo) resumo.textContent = "Nenhum ficheiro selecionado.";
  if (selectEstacao) {
    selectEstacao.textContent = "";
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Conecte para carregar estações";
    selectEstacao.appendChild(opt);
  }
  renderizarTabela([], []);
  setEstadoConexao("Desconectado — clique em Conectar para carregar as estações.", false);
  setStatus("Formulário limpo.", "info");
}

/* ==========================================================================
   7. Eventos e Inicialização
   ========================================================================== */
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  document.body.classList.toggle("theme-dark");
  document.body.classList.toggle("theme-light");
  if (window.parent && window.parent !== window) {
    window.parent.document.body.classList.toggle("theme-dark");
    window.parent.document.body.classList.toggle("theme-light");
  }
});

["upload-url", "upload-chave", "upload-login", "upload-senha"].forEach((id) => {
  document.getElementById(id)?.addEventListener("input", () => {
    tokenSessao = "";
    urlEstacoesAtiva = "";
    urlUploadAtiva = "";
    estacaoSelecionada = null;
    setEstadoConexao("Credenciais alteradas — clique em Conectar novamente.", false);
  });
});

document.getElementById("btn-conectar")?.addEventListener("click", conectarECarregarEstacoes);

document.getElementById("upload-regiao")?.addEventListener("change", () => {
  atualizarEstadosUploadPorRegiao();
  if (conectado) {
    conectarECarregarEstacoes();
  } else {
    preencherEstacoesUploadPorEstado(document.getElementById("upload-estado")?.value || "");
  }
});

document.getElementById("upload-estado")?.addEventListener("change", async (e) => {
  preencherEstacoesUploadPorEstado(e.target.value);
  if (conectado) {
    await aoSelecionarEstacao();
  }
});

document.getElementById("upload-estacao")?.addEventListener("change", aoSelecionarEstacao);
document.getElementById("upload-arquivo")?.addEventListener("change", aoSelecionarArquivo);
document.getElementById("upload-form")?.addEventListener("submit", aoSubmeterUpload);
document.getElementById("btn-limpar-upload")?.addEventListener("click", limparFormulario);

carregarConexaoSalva();
atualizarEstadosUploadPorRegiao("GO");
atualizarBotaoEnvio();