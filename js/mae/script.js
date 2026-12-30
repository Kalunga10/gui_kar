// =========================================================
// CONFIGURAÇÃO DA API DE AUTENTICAÇÃO (MÃE)
// Cole aqui a URL da sua API de login
// =========================================================
const LOGIN_API_URL = ""; // Ex.: "https://sua-api.com/login"

// Elementos da página mãe
const menuToggle = document.getElementById("menu-toggle");
const menuList = document.getElementById("menu-list");
const loginForm = document.getElementById("login-form");
const conteudoFrame = document.getElementById("conteudo-frame");

// ---------------------------------------------------------
// Menu suspenso recolhível
// ---------------------------------------------------------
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

  // Fecha o menu ao clicar fora
  document.addEventListener("click", () => {
    menuList.setAttribute("hidden", "");
    menuToggle.setAttribute("aria-expanded", "false");
  });

  // Fecha o menu ao clicar em um link
  menuList.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      menuList.setAttribute("hidden", "");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// ---------------------------------------------------------
// Login e senha
// ---------------------------------------------------------
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const usuario = document.getElementById("login-user").value.trim();
    const senha = document.getElementById("login-pass").value;

    if (!LOGIN_API_URL.trim()) {
      console.log("Login local (configure LOGIN_API_URL):", { usuario });
      return;
    }

    try {
      const res = await fetch(LOGIN_API_URL.trim(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, senha })
      });

      if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
      const data = await res.json();

      if (data.token) {
        localStorage.setItem("auth_token", data.token);
      }

      // Recarrega a página filha dentro do iframe já autenticada
      if (conteudoFrame) {
        conteudoFrame.contentWindow.location.reload();
      }
    } catch (err) {
      console.error("Falha no login:", err);
    }
  });
}