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
  "raj. vento (m/s)": "vento_raj_ms",
  "radiacao (kj/m²)": "radiacao_kj_m2",
  "chuva (mm)": "chuva_mm"
};

const STORAGE_CONEXAO_KEY = "imet_upload_conexao";
const URL_UPLOAD_PADRAO = "https://estacaoka.onrender.com/meteo/go/importar-csv/";
const URL_ESTACOES_PADRAO = "https://estacaoka.onrender.com/meteo/go/estacoes/";

let registrosParseados = [];
let cabecalhosOriginais = [];
let conectado = false;
let tokenSessao = "";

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
  const urlPadrao = sanearUrlHttp(resolverUrl("UPLOAD_URL", URL_UPLOAD_PADRAO)) || URL_UPLOAD_PADRAO;
  let salva = {};
  try {
    salva = JSON.parse(localStorage.getItem(STORAGE_CONEXAO_KEY) || "{}");
  } catch {
    salva = {};
  }

  const elUrl = document.getElementById("upload-url");
  const elChave = document.getElementById("upload-chave");
  const elLogin = document.getElementById("upload-login");

  if (elUrl) {
    const urlSalva = sanearUrlHttp(salva.url);
    if (urlSalva && !/\/api\/v1\/?$/i.test(new URL(urlSalva).pathname)) {
      elUrl.value = urlSalva;
    } else {
      elUrl.value = urlPadrao;
    }
  }

  if (elChave && salva.chave) elChave.value = salva.chave;
  if (elLogin && salva.login) elLogin.value = salva.login;
}

function salvarConexao(conn) {
  try {
    const urlLimpa = sanearUrlHttp(conn.url) || URL_UPLOAD_PADRAO;
    localStorage.setItem(
      STORAGE_CONEXAO_KEY,
      JSON.stringify({ url: urlLimpa, chave: conn.chave, login: conn.login })
    );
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

function candidatasUrlEstacoes(uploadUrl, regiao) {
  const urls = [];
  const adicionar = (bruta) => {
    const limpa = sanearUrlHttp(bruta);
    if (!limpa) return;
    const u = new URL(limpa);
    if (regiao) u.searchParams.set("regiao", regiao);
    const finalUrl = u.toString();
    if (!urls.includes(finalUrl)) urls.push(finalUrl);
  };

  // Endpoint dedicado para buscar estações
  adicionar(resolverUrl("ESTACOES_URL", URL_ESTACOES_PADRAO));

  const baseUpload = sanearUrlHttp(uploadUrl) || URL_UPLOAD_PADRAO;
  const parsed = new URL(baseUpload);
  adicionar(`${parsed.origin}/meteo/go/estacoes/`);

  const basePath = parsed.pathname
    .replace(/\/(meteo\/go\/)?(upload|importar-csv|salvar|importar|csv)\/?$/i, "")
    .replace(/\/+$/, "");

  for (const rota of [
    `${basePath}/meteo/go/estacoes/`,
    `${basePath}/estacoes/`,
    `${basePath}/meteo_go/estacoes/`
  ]) {
    const caminho = rota.replace(/\/{2,}/g, "/");
    adicionar(`${parsed.origin}${caminho.startsWith("/") ? caminho : `/${caminho}`}`);
  }

  return urls;
}

function candidatasUrlToken(uploadUrl) {
  const parsed = new URL(sanearUrlHttp(uploadUrl) || URL_UPLOAD_PADRAO);
  const raiz = parsed.origin;
  const basePath = parsed.pathname.replace(/\/(meteo\/)?go\/(upload|importar-csv|salvar|importar|csv)\/?$/i, "");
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
   3. Interface, Estado e Tabela de Pré-visualização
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
    btn.disabled = !(conectado && conexaoValida && arquivo && estacao && registrosParseados.length > 0);
  }
}

function renderizarTabela(headers, registros) {
  const thead = document.getElementById("tabela-head");
  const tbody = document.getElementById("tabela-body");
  const contador = document.getElementById("contador-registros");

  if (contador) {
    contador.textContent = `${registros.length} ${registros.length === 1 ? "linha" : "linhas"}`;
  }

  if (!registros.length) {
    if (thead) thead.innerHTML = "";
    if (tbody) tbody.innerHTML = `<tr><td class="condition">Sem registos carregados.</td></tr>`;
    return;
  }

  const colunasExibidas = headers.slice(0, 10);
  const chaves = Object.keys(registros[0]).slice(0, 10);

  if (thead) {
    thead.innerHTML = `<tr>${colunasExibidas.map((h) => `<th>${h}</th>`).join("")}</tr>`;
  }
  if (tbody) {
    tbody.innerHTML = registros
      .slice(0, 100)
      .map(
        (reg) =>
          `<tr>${chaves
            .map((k) => {
              const v = reg[k];
              return `<td>${v === null || v === undefined || v === "" ? "---" : v}</td>`;
            })
            .join("")}</tr>`
      )
      .join("");
  }
}

/* ==========================================================================
   4. Parser CSV (INMET / ; ou ,)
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
   5. Fluxo de Conexão, Estações e Upload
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
  const selectEstacao = document.getElementById("upload-estacao");
  const regiao = document.getElementById("upload-regiao")?.value || "CO";

  if (btnConectar) btnConectar.disabled = true;
  setEstadoConexao("A conectar...", false);
  setStatus("A autenticar e a carregar estações...", "info");

  try {
    tokenSessao = "";
    salvarConexao(conn);

    let res = null;
    let rotaUsada = "";

    for (const candidata of candidatasUrlEstacoes(conn.url, regiao)) {
      let tentativa = await fetch(candidata, {
        headers: montarHeadersAutenticacao(conn)
      });

      if (tentativa.status === 401 || tentativa.status === 403) {
        const obtido = await tentarObterToken(conn);
        if (obtido) {
          tentativa = await fetch(candidata, {
            headers: montarHeadersAutenticacao(conn)
          });
        }
      }

      if (tentativa.status === 401 || tentativa.status === 403) {
        throw new Error(`Falha de autenticação (HTTP ${tentativa.status}). Verifique Chave, Login e Senha.`);
      }

      if (tentativa.ok) {
        res = tentativa;
        rotaUsada = new URL(candidata).pathname;
        break;
      }

      if (tentativa.status !== 404) {
        throw new Error(`Servidor respondeu com HTTP ${tentativa.status} em ${new URL(candidata).pathname}.`);
      }
    }

    if (!res) {
      throw new Error("Nenhuma rota de estações encontrada (404). Confirme ESTACOES_URL no config.js ou no backend.");
    }

    const json = await res.json().catch(() => ({}));
    const estacoes = Array.isArray(json?.estacoes)
      ? json.estacoes
      : Array.isArray(json)
        ? json
        : [];

    if (!estacoes.length) {
      if (selectEstacao) {
        selectEstacao.innerHTML = `<option value="">Nenhuma estação encontrada</option>`;
      }
      setEstadoConexao(`Conectado (${conn.login}) — sem estações na região ${regiao}.`, true);
      setStatus(`Conectado em ${rotaUsada}, mas não há estações para ${regiao}.`, "info");
      return;
    }

    if (selectEstacao) {
      selectEstacao.innerHTML = estacoes
        .map((e) => {
          const codigo = e.codigo_wmo ?? e.codigo ?? "";
          const nome = e.estacao ?? e.nome ?? codigo;
          return `<option value="${codigo}">${codigo} - ${nome}</option>`;
        })
        .join("");
    }

    setEstadoConexao(`Conectado (${conn.login}) — ${estacoes.length} estações carregadas.`, true);
    setStatus(`Conexão estabelecida (${rotaUsada}). Selecione a estação e o CSV.`, "ok");
  } catch (err) {
    setEstadoConexao("Desconectado — falha na conexão.", false);
    const detalhe =
      err instanceof TypeError
        ? "Falha de rede ou CORS (verifique se a página está em HTTP/HTTPS e se o backend permite a origem)."
        : err.message;
    setStatus(`Erro ao conectar: ${detalhe}`, "erro");
  } finally {
    if (btnConectar) btnConectar.disabled = false;
  }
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
  if (!conectado) {
    setStatus("Clique em Conectar antes de fazer o upload.", "erro");
    return;
  }

  const regiao = document.getElementById("upload-regiao")?.value || "";
  const codigo = document.getElementById("upload-estacao")?.value || "";
  const modo = document.getElementById("upload-modo")?.value || "multipart";
  const arquivo = document.getElementById("upload-arquivo")?.files?.[0];

  if (!codigo || !arquivo || !registrosParseados.length) {
    setStatus("Selecione a estação e um CSV válido.", "erro");
    return;
  }

  salvarConexao(conn);
  const headers = montarHeadersAutenticacao(conn);
  const urlUpload = sanearUrlHttp(conn.url) || URL_UPLOAD_PADRAO;

  const btn = document.getElementById("btn-enviar-upload");
  if (btn) btn.disabled = true;
  setStatus(`A enviar ${registrosParseados.length} registos para ${codigo} (${regiao})...`, "info");

  try {
    let response;
    if (modo === "json") {
      response = await fetch(urlUpload, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          regiao,
          codigo,
          login: conn.login,
          senha: conn.senha,
          registros: registrosParseados
        })
      });
    } else {
      const formData = new FormData();
      formData.append("regiao", regiao);
      formData.append("codigo", codigo);
      formData.append("login", conn.login);
      formData.append("senha", conn.senha);
      formData.append("arquivo", arquivo);

      response = await fetch(urlUpload, {
        method: "POST",
        headers,
        body: formData
      });
    }

    const corpo = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(corpo?.detail || corpo?.erro || `Erro HTTP ${response.status}`);
    }

    const inseridos = corpo?.inseridos ?? corpo?.criados ?? registrosParseados.length;
    setStatus(`Upload concluído com sucesso para ${codigo} (${inseridos} registos).`, "ok");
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
  registrosParseados = [];
  cabecalhosOriginais = [];
  const elUrl = document.getElementById("upload-url");
  if (elUrl) elUrl.value = URL_UPLOAD_PADRAO;
  const resumo = document.getElementById("resumo-arquivo");
  const selectEstacao = document.getElementById("upload-estacao");
  if (resumo) resumo.textContent = "Nenhum ficheiro selecionado.";
  if (selectEstacao) {
    selectEstacao.innerHTML = `<option value="">Conecte para carregar estações</option>`;
  }
  renderizarTabela([], []);
  setEstadoConexao("Desconectado — clique em Conectar para carregar as estações.", false);
  setStatus("Formulário limpo.", "info");
}

/* ==========================================================================
   6. Eventos e Inicialização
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
    setEstadoConexao("Credenciais alteradas — clique em Conectar novamente.", false);
  });
});

document.getElementById("btn-conectar")?.addEventListener("click", conectarECarregarEstacoes);
document.getElementById("upload-regiao")?.addEventListener("change", () => {
  if (conectado) {
    conectarECarregarEstacoes();
  }
});
document.getElementById("upload-estacao")?.addEventListener("change", atualizarBotaoEnvio);
document.getElementById("upload-arquivo")?.addEventListener("change", aoSelecionarArquivo);
document.getElementById("upload-form")?.addEventListener("submit", aoSubmeterUpload);
document.getElementById("btn-limpar-upload")?.addEventListener("click", limparFormulario);

carregarConexaoSalva();
atualizarBotaoEnvio();
