// =========================================================
// CONFIGURAÇÃO CENTRAL DAS APIs (IMET - Estação KA)
// =========================================================
window.IMET_CONFIG = {
  API_BASE_URL: "https://estacaoka.onrender.com/api/v1", // Ex.: "https://seu-dominio.com"
  LOGIN_URL: "",                         // Opcional: se vazio, usa API_BASE_URL + "/login"
  ESTACOES_URL: "",                      // Opcional: se vazio, usa API_BASE_URL + "/meteo/go/estacoes/"
  CLIMA_URL: ""                          // Opcional: se vazio, usa API_BASE_URL + "/meteo/go/"
};

window.imetResolverUrl = function imetResolverUrl(chave, caminhoPadrao) {
  const cfg = window.IMET_CONFIG || {};
  const direta = (cfg[chave] || "").trim();
  if (direta) return direta;

  const base = (cfg.API_BASE_URL || "").trim().replace(/\/+$/, "");
  if (!base) return "";

  const sufixo = caminhoPadrao.startsWith("/") ? caminhoPadrao : `/${caminhoPadrao}`;
  return `${base}${sufixo}`;
};