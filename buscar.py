import csv
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
import re
import sys
import time

from PySide6.QtCore import QDate, QThread, Signal
from PySide6.QtWidgets import (
    QApplication,
    QCheckBox,
    QDateEdit,
    QGridLayout,
    QHBoxLayout,
    QLabel,
    QLineEdit,
    QMainWindow,
    QPushButton,
    QTextEdit,
    QVBoxLayout,
    QWidget,
)
import requests
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_API_INMET = "https://apitempo.inmet.gov.br"
HEADERS_INMET = {"User-Agent": "Mozilla/5.0"}

PASTA_DADOS = Path(r"C:\laac\dados")
PASTA_DADOS.mkdir(parents=True, exist_ok=True)

TZ_UTC = timezone.utc
TZ_BRT = timezone(timedelta(hours=-3))

MESES_PT = {
    1: "janeiro",
    2: "fevereiro",
    3: "março",
    4: "abril",
    5: "maio",
    6: "junho",
    7: "julho",
    8: "agosto",
    9: "setembro",
    10: "outubro",
    11: "novembro",
    12: "dezembro",
}

CABECALHO_TABELA = [
    "Data_UTC",
    "Hora_UTC",
    "Temp_Inst_C",
    "Temp_Max_C",
    "Temp_Min_C",
    "Umid_Inst_pct",
    "Umid_Max_pct",
    "Umid_Min_pct",
    "Pto_Orvalho_Inst_C",
    "Pto_Orvalho_Max_C",
    "Pto_Orvalho_Min_C",
    "Pressao_Inst_hPa",
    "Pressao_Max_hPa",
    "Pressao_Min_hPa",
    "Vento_Vel_ms",
    "Vento_Dir_graus",
    "Vento_Raj_ms",
    "Radiacao_Kj_m2",
    "Chuva_mm",
]


def resolver_urls_api(url_digitada: str) -> tuple[str, str]:
    base = (url_digitada or "").strip().rstrip("/")
    if base.endswith("/meteo/go/salvar"):
        url_get = base[: -len("/salvar")] + "/"
        url_post = f"{base}/"
    elif base.endswith("/meteo/go"):
        url_get = f"{base}/"
        url_post = f"{base}/salvar/"
    elif base.endswith("/api/v1"):
        url_get = f"{base}/meteo/go/"
        url_post = f"{base}/meteo/go/salvar/"
    else:
        url_get = f"{base}/"
        url_post = f"{base}/salvar/"
    return url_get, url_post


def parse_horas_alvo(texto: str) -> set[int]:
    horas: set[int] = set()
    for parte in (texto or "").split(","):
        limpa = parte.strip().replace(":", "")
        if not limpa:
            continue
        if len(limpa) == 4 and limpa.isdigit():
            horas.add(int(limpa[:2]))
        elif limpa.isdigit():
            val = int(limpa)
            if 0 <= val <= 23:
                horas.add(val)
    return horas


def utc_para_brt(data_utc_str: str, hora_utc_str: str) -> datetime:
    data_limpa = data_utc_str.strip()
    hora_limpa = hora_utc_str.strip().zfill(4)
    dt_utc = datetime.strptime(f"{data_limpa} {hora_limpa}", "%d/%m/%Y %H%M").replace(
        tzinfo=TZ_UTC
    )
    return dt_utc.astimezone(TZ_BRT)


def listar_estacoes_go() -> list[dict]:
    resp = requests.get(f"{BASE_API_INMET}/estacoes/T", headers=HEADERS_INMET, timeout=30)
    resp.raise_for_status()
    estacoes = [
        {"codigo": e["CD_ESTACAO"].strip(), "nome": (e.get("DC_NOME") or "").strip()}
        for e in resp.json()
        if e.get("SG_ESTADO") == "GO" and e.get("CD_ESTACAO")
    ]
    return sorted(estacoes, key=lambda x: x["codigo"])


def gerar_datas_intervalo(dt_inicio: date, dt_fim: date) -> set[date]:
    if dt_fim < dt_inicio:
        dt_inicio, dt_fim = dt_fim, dt_inicio
    atual = dt_inicio
    datas = set()
    while atual <= dt_fim:
        datas.add(atual)
        atual += timedelta(days=1)
    return datas


def _encontrar_popup_calendario(driver):
    """Retorna o container visível do calendário aberto (com dias 1..31), se existir."""
    popups = driver.find_elements(
        By.XPATH,
        "//*[self::div or self::section]"
        "[.//button[normalize-space()='Hoje'] or .//*[contains(translate(normalize-space(.), 'Ç', 'C'), 'marco') or "
        "contains(normalize-space(.), 'dezembro') or contains(normalize-space(.), 'janeiro') or "
        "contains(normalize-space(.), 'fevereiro') or contains(normalize-space(.), 'abril') or "
        "contains(normalize-space(.), 'maio') or contains(normalize-space(.), 'junho') or "
        "contains(normalize-space(.), 'julho') or contains(normalize-space(.), 'agosto') or "
        "contains(normalize-space(.), 'setembro') or contains(normalize-space(.), 'outubro') or "
        "contains(normalize-space(.), 'novembro')]]",
    )
    visiveis = [p for p in popups if p.is_displayed()]
    if not visiveis:
        return None
    visiveis.sort(key=lambda el: el.size.get("width", 9999) * el.size.get("height", 9999))
    return visiveis[0]


def _parse_mes_ano_popup(texto: str) -> tuple[int, int] | None:
    t = (texto or "").lower()
    m_ano = re.search(r"(19|20)\d{2}", t)
    if not m_ano:
        return None
    ano = int(m_ano.group(0))
    for num, nome in MESES_PT.items():
        if nome in t or (num == 3 and "marco" in t):
            return (ano, num)
    return None


def _selecionar_data_no_calendario(driver, wait, campo, data_alvo: date, log_fn) -> bool:
    """Abre o calendário do campo, navega até mês/ano alvo e clica no dia."""
    alvo_str = data_alvo.strftime("%d/%m/%Y")
    driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", campo)
    driver.execute_script("arguments[0].click();", campo)
    time.sleep(0.4)

    popup = _encontrar_popup_calendario(driver)
    if popup is None:
        try:
            icone = campo.find_element(
                By.XPATH,
                "./following-sibling::*[self::button or self::span or self::svg][1] | "
                "./parent::*//*[self::button or self::i][contains(@class, 'cal') or @aria-label][1]",
            )
            driver.execute_script("arguments[0].click();", icone)
            time.sleep(0.4)
            popup = _encontrar_popup_calendario(driver)
        except Exception:
            popup = None

    if popup is None:
        return False

    for _ in range(24):
        popup = _encontrar_popup_calendario(driver) or popup
        atual_ma = _parse_mes_ano_popup(popup.text)
        alvo_ma = (data_alvo.year, data_alvo.month)
        if atual_ma is None or atual_ma == alvo_ma:
            break

        botoes_nav = [
            b
            for b in popup.find_elements(By.XPATH, ".//button|.//*[@role='button']")
            if b.is_displayed()
        ]
        btn_prev = next(
            (
                b
                for b in botoes_nav
                if any(k in (b.text or "") for k in ("↑", "▲", "‹", "<"))
                or any(k in (b.get_attribute("aria-label") or "").lower() for k in ("prev", "anterior", "up"))
            ),
            None,
        )
        btn_next = next(
            (
                b
                for b in botoes_nav
                if any(k in (b.text or "") for k in ("↓", "▼", "›", ">"))
                or any(k in (b.get_attribute("aria-label") or "").lower() for k in ("next", "próximo", "proximo", "down"))
            ),
            None,
        )

        if atual_ma > alvo_ma and btn_prev is not None:
            driver.execute_script("arguments[0].click();", btn_prev)
        elif atual_ma < alvo_ma and btn_next is not None:
            driver.execute_script("arguments[0].click();", btn_next)
        else:
            break
        time.sleep(0.2)

    popup = _encontrar_popup_calendario(driver) or popup
    dia_alvo = str(data_alvo.day)

    candidatos_dia = popup.find_elements(
        By.XPATH,
        f".//*[(self::button or self::td or self::span or self::div) and normalize-space(.)='{dia_alvo}']",
    )
    for el in candidatos_dia:
        if not el.is_displayed():
            continue
        cls = (el.get_attribute("class") or "").lower()
        aria_disabled = (el.get_attribute("aria-disabled") or "").lower()
        if (
            aria_disabled == "true"
            or "disabled" in cls
            or "outside" in cls
            or "other-month" in cls
            or "muted" in cls
        ):
            continue
        if el.size.get("width", 999) > 90 or el.size.get("height", 999) > 90:
            continue
        driver.execute_script("arguments[0].click();", el)
        time.sleep(0.3)
        break

    try:
        campo.send_keys(Keys.ESCAPE)
    except Exception:
        pass
    time.sleep(0.2)

    valor_final = (campo.get_attribute("value") or "").strip()
    log_fn(f"Calendário -> alvo {alvo_str} | valor no campo: {valor_final or '(vazio)'}")
    return True


def abrir_menu_e_gerar_tabela(
    driver, wait, data_inicio: date, data_fim: date, log_fn
) -> bool:
    """Abre o menu lateral, seleciona Data Início e Data Fim no calendário e clica em Gerar Tabela."""
    try:
        driver.set_window_size(1366, 900)
    except Exception:
        pass

    def localizar_campos_data():
        xp = (
            "//*[contains(translate(normalize-space(.), 'ÍI', 'II'), 'Data Inicio') "
            "or contains(normalize-space(.), 'Data Fim')]"
            "/ancestor::*[self::div or self::form or self::section][1]//input"
        )
        campos = [
            c
            for c in driver.find_elements(By.XPATH, xp)
            if c.is_displayed()
            and c.is_enabled()
            and (c.get_attribute("type") or "").lower() in {"date", "text", ""}
        ]
        if len(campos) >= 2:
            return campos[0], campos[1]
        dates = [
            c
            for c in driver.find_elements(By.CSS_SELECTOR, "input[type='date']")
            if c.is_displayed() and c.is_enabled()
        ]
        return (dates[0], dates[1]) if len(dates) >= 2 else (None, None)

    campo_ini, campo_fim = localizar_campos_data()
    if campo_ini is None or campo_fim is None:
        for sel in (
            "header button",
            "button[aria-label*='menu' i]",
            ".navbar-toggler",
            "i.fa-bars",
        ):
            for el in driver.find_elements(By.CSS_SELECTOR, sel):
                try:
                    alvo = (
                        el
                        if el.tag_name.lower() == "button"
                        else el.find_element(By.XPATH, "./ancestor::button[1]")
                    )
                    if alvo.is_displayed():
                        driver.execute_script("arguments[0].click();", alvo)
                        time.sleep(0.8)
                        campo_ini, campo_fim = localizar_campos_data()
                        if campo_ini and campo_fim:
                            break
                except Exception:
                    continue
            if campo_ini and campo_fim:
                break

    if campo_ini is None or campo_fim is None:
        log_fn("Debug datas: inputs de Data Início/Fim não encontrados.")
        return False

    ok_ini = _selecionar_data_no_calendario(driver, wait, campo_ini, data_inicio, log_fn)
    ok_fim = _selecionar_data_no_calendario(driver, wait, campo_fim, data_fim, log_fn)
    log_fn(f"Debug calendário: ok_ini={ok_ini} | ok_fim={ok_fim}")

    botoes = driver.find_elements(
        By.XPATH, "//button[contains(normalize-space(.), 'Gerar Tabela')]"
    )
    botao_gerar = next((b for b in botoes if b.is_displayed() and b.is_enabled()), None)
    if botao_gerar is None:
        log_fn("Debug datas: botão 'Gerar Tabela' não encontrado.")
        return False

    ref_antes = ""
    try:
        ref_antes = driver.find_element(
            By.XPATH, "//*[contains(normalize-space(.), 'Data de Referência')]"
        ).text.strip()
    except Exception:
        pass

    driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", botao_gerar)
    driver.execute_script("arguments[0].click();", botao_gerar)
    time.sleep(2.5)

    try:
        wait.until(
            lambda d: (
                len(d.find_elements(By.CSS_SELECTOR, "table tbody tr")) > 0
                and (
                    not ref_antes
                    or d.find_element(
                        By.XPATH, "//*[contains(normalize-space(.), 'Data de Referência')]"
                    ).text.strip()
                    != ref_antes
                )
            )
        )
    except Exception:
        pass
    time.sleep(2.0)
    return True


class ColetaWorker(QThread):
    log_signal = Signal(str)
    finished_signal = Signal(str)

    def __init__(self, config: dict):
        super().__init__()
        self.config = config
        self._cancelar = False

    def cancelar(self) -> None:
        self._cancelar = True

    def log(self, msg: str) -> None:
        stamp = datetime.now().strftime("%H:%M:%S")
        self.log_signal.emit(f"[{stamp}] {msg}")

    def _headers_api(self) -> dict:
        headers = {"Content-Type": "application/json"}
        chave = self.config["api_key"].strip()
        if chave:
            headers["X-API-KEY"] = chave
        return headers

    def _auth_api(self):
        user = self.config["login"].strip()
        pwd = self.config["senha"]
        return (user, pwd) if user and pwd else None

    def enviar_lote_api(self, codigo: str, registos: list[dict]) -> tuple[int, str]:
        _, url_post = resolver_urls_api(self.config["api_url"])
        ultimo = registos[-1]
        payload = {
            "codigo": codigo,
            "data_brt": ultimo["data_brt"],
            "hora_brt": ultimo["hora_brt"],
            "data_inicio_brt": self.config["data_inicio"].isoformat(),
            "data_fim_brt": self.config["data_fim"].isoformat(),
            "registros": registos,
        }
        if len(registos) == 1:
            payload["registro"] = registos[0]

        resp = requests.post(
            url_post,
            headers=self._headers_api(),
            auth=self._auth_api(),
            json=payload,
            timeout=30,
        )
        return resp.status_code, resp.text[:240]

    def guardar_csv_local(self, linhas_csv: list[list[str]]) -> Path:
        caminho = PASTA_DADOS / "coleta_intervalo_BRT.csv"
        existe = caminho.exists()
        cabecalho = (
            ["Codigo", "Estacao", "Data_Hora_BRT", "Data_BRT", "Hora_BRT"]
            + CABECALHO_TABELA
        )
        with open(caminho, "a", newline="", encoding="utf-8-sig") as f:
            writer = csv.writer(f, delimiter=";")
            if not existe:
                writer.writerow(cabecalho)
            writer.writerows(linhas_csv)
        return caminho

    def run(self) -> None:
        d_ini = self.config["data_inicio"]
        d_fim = self.config["data_fim"]
        if (d_fim - d_ini).days > 183:
            self.log(
                "Aviso: intervalo maior que 6 meses; o INMET pode limitar na interface."
            )

        datas_alvo = gerar_datas_intervalo(d_ini, d_fim)
        horas_alvo = parse_horas_alvo(self.config["horas_texto"])
        _, url_post = resolver_urls_api(self.config["api_url"])

        self.log(f"Endpoint POST: {url_post}")
        self.log(
            f"Intervalo BRT: {d_ini.strftime('%d/%m/%Y')} a {d_fim.strftime('%d/%m/%Y')} "
            f"| Horas alvo: {sorted(horas_alvo)}"
        )

        try:
            estacoes = listar_estacoes_go()
        except Exception as exc:
            self.log(f"Falha ao listar estações GO: {exc}")
            self.finished_signal.emit("Coleta interrompida.")
            return

        self.log(f"Estações automáticas em GO: {len(estacoes)}")

        options = Options()
        if self.config["headless"]:
            options.add_argument("--headless=new")
        options.add_argument("--window-size=1366,900")
        options.add_argument("--start-maximized")
        options.add_argument("--disable-gpu")

        driver = webdriver.Chrome(options=options)
        wait = WebDriverWait(driver, 30)

        total_enviados = 0
        total_erros = 0
        linhas_csv_acumuladas: list[list[str]] = []

        try:
            total_est = len(estacoes)
            for idx, est in enumerate(estacoes, start=1):
                if self._cancelar:
                    self.log("Coleta cancelada pelo utilizador.")
                    break

                cod = est["codigo"]
                nome = est["nome"]
                url = f"https://tempo.inmet.gov.br/TabelaEstacoes/{cod}"

                try:
                    driver.get(url)
                    wait.until(
                        EC.presence_of_element_located((By.CSS_SELECTOR, "table"))
                    )
                    wait.until(
                        lambda d: len(
                            d.find_elements(By.CSS_SELECTOR, "table tbody tr")
                        )
                        > 0
                    )
                    time.sleep(1.5)

                    gerou = abrir_menu_e_gerar_tabela(
                        driver, wait, d_ini, d_fim, self.log
                    )

                    tabela = driver.find_element(By.CSS_SELECTOR, "table")
                    linhas_tr = tabela.find_elements(By.CSS_SELECTOR, "tr")
                    horas_brutas_utc: list[str] = []
                    horas_convertidas_brt: list[str] = []
                    registos_api: list[dict] = []

                    for tr in linhas_tr:
                        celulas = [
                            c.text.strip()
                            for c in tr.find_elements(By.CSS_SELECTOR, "th, td")
                        ]
                        if len(celulas) < 2:
                            continue
                        if celulas[0] == "Data" or celulas[1] == "UTC":
                            continue

                        if len(celulas) < len(CABECALHO_TABELA):
                            celulas += [""] * (len(CABECALHO_TABELA) - len(celulas))
                        else:
                            celulas = celulas[: len(CABECALHO_TABELA)]

                        try:
                            dt_brt = utc_para_brt(celulas[0], celulas[1])
                        except ValueError:
                            continue

                        horas_brutas_utc.append(f"{celulas[0]} {celulas[1]}")
                        horas_convertidas_brt.append(dt_brt.strftime("%d/%m/%Y %H:%M"))

                        if dt_brt.date() not in datas_alvo:
                            continue
                        if horas_alvo and dt_brt.hour not in horas_alvo:
                            continue

                        hr_brt_fmt = dt_brt.strftime("%H:%M")
                        dt_brt_fmt = dt_brt.strftime("%d/%m/%Y")
                        dt_hr_brt_fmt = dt_brt.strftime("%d/%m/%Y %H:%M")

                        linha_completa = [
                            cod,
                            nome,
                            dt_hr_brt_fmt,
                            dt_brt_fmt,
                            hr_brt_fmt,
                        ] + celulas
                        linhas_csv_acumuladas.append(linha_completa)

                        item = {
                            "codigo": cod,
                            "estacao": nome,
                            "data_hora_brt": dt_brt.strftime(
                                "%Y-%m-%dT%H:%M:00-03:00"
                            ),
                            "data_brt": dt_brt.strftime("%Y-%m-%d"),
                            "hora_brt": hr_brt_fmt,
                        }
                        for chave, valor in zip(CABECALHO_TABELA, celulas):
                            item[chave.lower()] = valor
                        registos_api.append(item)

                    horas_encontradas = sorted({r["hora_brt"] for r in registos_api})
                    if not registos_api:
                        amostra_brt = (
                            horas_convertidas_brt[-4:]
                            if horas_convertidas_brt
                            else []
                        )
                        self.log(
                            f"[{idx}/{total_est}] {cod} - {nome}: 0 reg. "
                            f"(gerar_tabela={gerou}, DOM={len(horas_brutas_utc)} linhas, "
                            f"últimas BRT={amostra_brt})"
                        )
                        continue

                    status, corpo = self.enviar_lote_api(cod, registos_api)
                    total_enviados += len(registos_api)
                    self.log(
                        f"[{idx}/{total_est}] {cod} - {nome}: API HTTP {status} "
                        f"({len(registos_api)} reg. | horas={horas_encontradas}) -> {corpo}"
                    )
                    if status >= 400:
                        total_erros += 1

                except Exception as exc:
                    total_erros += 1
                    self.log(
                        f"[{idx}/{total_est}] {cod} - {nome}: ERRO -> "
                        f"{str(exc).splitlines()[0]}"
                    )

                time.sleep(0.8)
        finally:
            driver.quit()

        if linhas_csv_acumuladas:
            caminho_csv = self.guardar_csv_local(linhas_csv_acumuladas)
            self.log(
                f"Backup CSV atualizado: {caminho_csv} "
                f"({len(linhas_csv_acumuladas)} linhas)"
            )

        resumo = (
            f"Coleta finalizada. Registos enviados: {total_enviados} | "
            f"Falhas/erros: {total_erros}"
        )
        self.log(resumo)
        self.finished_signal.emit(resumo)


class JanelaPrincipal(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Coletor INMET GO -> API Django (PySide6)")
        self.resize(860, 560)
        self.worker: ColetaWorker | None = None

        central = QWidget()
        self.setCentralWidget(central)
        layout = QVBoxLayout(central)

        grid = QGridLayout()
        self.txt_api_url = QLineEdit("http://127.0.0.1:8000/api/v1/meteo/go/")
        self.txt_login = QLineEdit("guilherme")
        self.txt_senha = QLineEdit()
        self.txt_senha.setEchoMode(QLineEdit.Password)
        self.txt_api_key = QLineEdit()
        self.txt_api_key.setEchoMode(QLineEdit.Password)

        hoje = QDate.currentDate()
        self.dt_inicio = QDateEdit()
        self.dt_inicio.setCalendarPopup(True)
        self.dt_inicio.setDisplayFormat("dd/MM/yyyy")
        self.dt_inicio.setDate(hoje.addDays(-1))

        self.dt_fim = QDateEdit()
        self.dt_fim.setCalendarPopup(True)
        self.dt_fim.setDisplayFormat("dd/MM/yyyy")
        self.dt_fim.setDate(hoje)

        self.txt_horas = QLineEdit("00:00, 06:00, 09:00, 12:00, 15:00, 18:00, 21:00")
        self.chk_headless = QCheckBox("Chrome headless")

        grid.addWidget(QLabel("URL da API:"), 0, 0)
        grid.addWidget(self.txt_api_url, 0, 1, 1, 3)

        grid.addWidget(QLabel("Login:"), 1, 0)
        grid.addWidget(self.txt_login, 1, 1)
        grid.addWidget(QLabel("Senha:"), 1, 2)
        grid.addWidget(self.txt_senha, 1, 3)

        grid.addWidget(QLabel("Chave API (X-API-KEY):"), 2, 0)
        grid.addWidget(self.txt_api_key, 2, 1, 1, 3)

        grid.addWidget(QLabel("Data inicial (BRT):"), 3, 0)
        grid.addWidget(self.dt_inicio, 3, 1)
        grid.addWidget(QLabel("Data final (BRT):"), 3, 2)
        grid.addWidget(self.dt_fim, 3, 3)

        grid.addWidget(QLabel("Horas alvo BRT:"), 4, 0)
        grid.addWidget(self.txt_horas, 4, 1, 1, 3)

        layout.addLayout(grid)
        layout.addWidget(self.chk_headless)

        botoes = QHBoxLayout()
        self.btn_testar = QPushButton("Testar API")
        self.btn_rodar = QPushButton("Rodar Coleta")
        self.btn_parar = QPushButton("Parar")
        self.btn_parar.setEnabled(False)
        self.btn_limpar = QPushButton("Limpar Log")

        botoes.addWidget(self.btn_testar)
        botoes.addWidget(self.btn_rodar)
        botoes.addWidget(self.btn_parar)
        botoes.addWidget(self.btn_limpar)
        layout.addLayout(botoes)

        self.txt_log = QTextEdit()
        self.txt_log.setReadOnly(True)
        layout.addWidget(self.txt_log)

        self.btn_testar.clicked.connect(self.testar_api)
        self.btn_rodar.clicked.connect(self.iniciar_coleta)
        self.btn_parar.clicked.connect(self.parar_coleta)
        self.btn_limpar.clicked.connect(self.txt_log.clear)

    def append_log(self, msg: str) -> None:
        self.txt_log.append(msg)

    def testar_api(self) -> None:
        url_get, url_post = resolver_urls_api(self.txt_api_url.text())
        headers = {}
        if self.txt_api_key.text().strip():
            headers["X-API-KEY"] = self.txt_api_key.text().strip()
        auth = (
            (self.txt_login.text().strip(), self.txt_senha.text())
            if self.txt_login.text().strip() and self.txt_senha.text()
            else None
        )
        try:
            resp = requests.get(url_get, headers=headers, auth=auth, timeout=10)
            self.append_log(
                f"Teste API GET ({url_get}) -> HTTP {resp.status_code} | "
                f"POST será em: {url_post}"
            )
            if resp.status_code >= 400:
                self.append_log(f"Resposta: {resp.text[:200]}")
        except Exception as exc:
            self.append_log(f"Falha ao testar API: {exc}")

    def iniciar_coleta(self) -> None:
        qd_ini = self.dt_inicio.date()
        qd_fim = self.dt_fim.date()
        d_ini = date(qd_ini.year(), qd_ini.month(), qd_ini.day())
        d_fim = date(qd_fim.year(), qd_fim.month(), qd_fim.day())

        config = {
            "api_url": self.txt_api_url.text().strip(),
            "login": self.txt_login.text().strip(),
            "senha": self.txt_senha.text(),
            "api_key": self.txt_api_key.text().strip(),
            "data_inicio": d_ini,
            "data_fim": d_fim,
            "horas_texto": self.txt_horas.text().strip(),
            "headless": self.chk_headless.isChecked(),
        }

        self.btn_rodar.setEnabled(False)
        self.btn_parar.setEnabled(True)

        self.worker = ColetaWorker(config)
        self.worker.log_signal.connect(self.append_log)
        self.worker.finished_signal.connect(self.coleta_terminada)
        self.worker.start()

    def parar_coleta(self) -> None:
        if self.worker and self.worker.isRunning():
            self.worker.cancelar()

    def coleta_terminada(self, _resumo: str) -> None:
        self.btn_rodar.setEnabled(True)
        self.btn_parar.setEnabled(False)
        self.worker = None


if __name__ == "__main__":
    app = QApplication(sys.argv)
    janela = JanelaPrincipal()
    janela.show()
    sys.exit(app.exec())
