import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { listen } from "@tauri-apps/api/event";
import { locale, t, translateDocument } from "./i18n";

// Okno "settings" pokazuje panel od razu; okno "main" pokazuje splash i po
// starcie serwera przełącza się na UI OpenMES - panel widzi tylko przy błędzie.
const isSettingsWindow = getCurrentWindow().label === "settings";

interface ServerConfig {
  php_binary: string;
  backend_dir: string;
  host: string;
  port: number;
  autostart: boolean;
  extra_env: string;
  db_mode: string;
  db_driver: string;
  db_host: string;
  db_port: number;
  db_database: string;
  db_username: string;
  db_password: string;
}

// Aktualny config - readForm() scala pola panelu z resztą (np. ustawieniami
// bazy), żeby zapis z panelu ich nie wyzerował.
let current: ServerConfig | null = null;

interface DetectedEnv {
  php_binary: string | null;
  php_version: string | null;
  backend_dir: string | null;
}

interface ServerStatus {
  running: boolean;
  port_open: boolean;
  pid: number | null;
  url: string;
  lan_urls: string[];
  lan_enabled: boolean;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const badge = $("status-badge");
const message = $<HTMLParagraphElement>("message");
const urls = $("urls");
const btnStart = $<HTMLButtonElement>("btn-start");
const btnStop = $<HTMLButtonElement>("btn-stop");
const btnOpen = $<HTMLButtonElement>("btn-open");
const btnMigrate = $<HTMLButtonElement>("btn-migrate");
const btnLog = $<HTMLButtonElement>("btn-log");
const btnUpdateCheck = $<HTMLButtonElement>("btn-update-check");
const btnUpdateApply = $<HTMLButtonElement>("btn-update-apply");

function showMessage(text: string, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

function readForm(): ServerConfig {
  return {
    ...(current as ServerConfig),
    php_binary: $<HTMLInputElement>("cfg-php").value.trim() || "php",
    backend_dir: $<HTMLInputElement>("cfg-backend").value.trim(),
    host: $<HTMLSelectElement>("cfg-host").value,
    port: Number($<HTMLInputElement>("cfg-port").value) || 8080,
    autostart: $<HTMLInputElement>("cfg-autostart").checked,
    extra_env: $<HTMLTextAreaElement>("cfg-env").value,
  };
}

function fillForm(cfg: ServerConfig) {
  $<HTMLInputElement>("cfg-php").value = cfg.php_binary;
  $<HTMLInputElement>("cfg-backend").value = cfg.backend_dir;
  $<HTMLSelectElement>("cfg-host").value = cfg.host;
  $<HTMLInputElement>("cfg-port").value = String(cfg.port);
  $<HTMLInputElement>("cfg-autostart").checked = cfg.autostart;
  $<HTMLTextAreaElement>("cfg-env").value = cfg.extra_env;
}

async function refreshStatus() {
  const s = await invoke<ServerStatus>("server_status");
  const ready = s.running && s.port_open;

  badge.className = "badge " + (ready ? "running" : s.running ? "starting" : "stopped");
  badge.textContent = ready
    ? t("Running") + (s.pid ? ` (PID ${s.pid})` : "")
    : s.running
      ? t("Starting…")
      : t("Stopped");

  btnStart.disabled = s.running;
  btnStop.disabled = !s.running;
  btnOpen.disabled = !ready;

  if (s.running) {
    const items = [`<a href="${s.url}" target="_blank">${s.url}</a> ${t("(this computer)")}`];
    if (s.lan_enabled) {
      if (s.lan_urls.length) {
        for (const u of s.lan_urls) {
          items.push(`<a href="${u}" target="_blank">${u}</a> ${t("(local network - phones/tablets)")}`);
        }
      } else {
        items.push(t("Local network enabled, but no IP address was detected."));
      }
    }
    urls.innerHTML = items.map((i) => `<div>${i}</div>`).join("");
  } else {
    urls.innerHTML = "";
  }
}

async function refreshLog() {
  $("log").textContent = await invoke<string>("read_server_log");
}

btnStart.addEventListener("click", async () => {
  showMessage("");
  try {
    await invoke("save_config", { config: readForm() });
    await invoke("start_server");
    showMessage(t("Server started."));
  } catch (e) {
    showMessage(String(e), true);
  }
  refreshStatus();
});

btnStop.addEventListener("click", async () => {
  await invoke("stop_server");
  showMessage(t("Server stopped."));
  refreshStatus();
});

btnOpen.addEventListener("click", async () => {
  try {
    await invoke("navigate_main");
  } catch (e) {
    showMessage(String(e), true);
  }
});

btnMigrate.addEventListener("click", async () => {
  showMessage(t("Preparing the database…"));
  btnMigrate.disabled = true;
  try {
    await invoke("save_config", { config: readForm() });
    const out = await invoke<string>("prepare_database");
    showMessage(t("Database ready."));
    $("log").textContent = out;
  } catch (e) {
    showMessage(String(e), true);
  } finally {
    btnMigrate.disabled = false;
  }
});

btnLog.addEventListener("click", refreshLog);

// ── Aktualizacje ─────────────────────────────────────────────────────────────

type UpdateInfo = {
  available: boolean;
  current: string;
  latest: string;
  name: string;
  changelog: string | null;
  zip_url: string | null;
  sha256: string | null;
};

const updCurrent = $<HTMLParagraphElement>("update-current");
const updMessage = $<HTMLParagraphElement>("update-message");
const updProgressWrap = $("update-progress-wrap");
const updProgressBar = $("update-progress-bar");
const updProgressLabel = $<HTMLParagraphElement>("update-progress-label");

function showUpdateMessage(text: string, isError = false) {
  updMessage.textContent = text;
  updMessage.classList.toggle("error", isError);
}

btnUpdateCheck.addEventListener("click", async () => {
  showUpdateMessage(t("Checking…"));
  btnUpdateCheck.disabled = true;
  btnUpdateApply.classList.add("hidden");
  try {
    const info = await invoke<UpdateInfo>("update_check");
    updCurrent.textContent = t("Installed: {current} · Latest: {latest}", {
      current: info.current,
      latest: info.latest,
    });
    if (info.available) {
      showUpdateMessage(t("Update available: {name}", { name: info.name }));
      btnUpdateApply.classList.remove("hidden");
    } else {
      showUpdateMessage(t("You have the latest version."));
    }
  } catch (e) {
    showUpdateMessage(String(e), true);
  } finally {
    btnUpdateCheck.disabled = false;
  }
});

btnUpdateApply.addEventListener("click", async () => {
  if (!confirm(t("Install the update? The server will be stopped for a moment."))) return;
  btnUpdateApply.disabled = true;
  btnUpdateCheck.disabled = true;
  updProgressWrap.classList.remove("hidden");
  updProgressBar.style.width = "0%";
  try {
    const result = await invoke<string>("update_apply");
    showUpdateMessage(result);
    btnUpdateApply.classList.add("hidden");
  } catch (e) {
    showUpdateMessage(String(e), true);
  } finally {
    btnUpdateApply.disabled = false;
    btnUpdateCheck.disabled = false;
    refreshStatus();
  }
});

// Live progress from the Rust updater (download → verify → … → completed).
listen<{ state: string; message: string; progress: number }>("update-progress", (e) => {
  updProgressWrap.classList.remove("hidden");
  updProgressBar.style.width = `${e.payload.progress}%`;
  updProgressLabel.textContent = e.payload.message;
});

$<HTMLFormElement>("config-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await invoke("save_config", { config: readForm() });
    showMessage(t("Settings saved."));
  } catch (err) {
    showMessage(String(err), true);
  }
  refreshStatus();
});

async function autoDetect(): Promise<DetectedEnv> {
  const d = await invoke<DetectedEnv>("detect_environment");
  if (d.php_binary) $<HTMLInputElement>("cfg-php").value = d.php_binary;
  if (d.backend_dir) $<HTMLInputElement>("cfg-backend").value = d.backend_dir;
  if (!d.php_binary) {
    showMessage(
      t("PHP ≥ 8.2 was not found on this system. Install PHP or enter the path to the binary manually."),
      true,
    );
  } else if (!d.backend_dir) {
    showMessage(
      t(
        "Detected PHP {version} ({binary}), but the OpenMES backend directory was not found - point to it manually.",
        { version: d.php_version ?? "", binary: d.php_binary },
      ),
      true,
    );
  } else {
    showMessage(
      t("Detected PHP {version} ({binary}) and backend: {dir}", {
        version: d.php_version ?? "",
        binary: d.php_binary,
        dir: d.backend_dir,
      }),
    );
  }
  return d;
}

$<HTMLButtonElement>("btn-detect").addEventListener("click", async () => {
  showMessage(t("Detecting the environment…"));
  await autoDetect();
});

function setSplash(text: string) {
  $("splash-status").textContent = text;
}

/// Zamienia surowe błędy techniczne na komunikat zrozumiały dla operatora.
function humanizeError(raw: string): { title: string; msg: string } {
  const r = raw.toLowerCase();
  if (r.includes("connection refused") || r.includes("could not connect") || r.includes("could not translate")) {
    return {
      title: t("No connection to the database"),
      msg: t(
        "The database server does not respond at the given address. Check that the server is on and reachable on the network, or choose the local database on this computer.",
      ),
    };
  }
  if (r.includes("password") || r.includes("authentication")) {
    return {
      title: t("Wrong database credentials"),
      msg: t("The database username or password is incorrect. Correct them in the database settings."),
    };
  }
  if (r.includes("does not exist") || r.includes("unknown database")) {
    return {
      title: t("The database does not exist"),
      msg: t("The given database does not exist on the server. Check the database name in the settings."),
    };
  }
  if (raw === t("The server does not respond - startup timed out.")) {
    return { title: t("The server did not start"), msg: raw };
  }
  return { title: t("Could not start OpenMES"), msg: raw };
}

/// Ekran błędu startu z konkretnymi akcjami - nigdy nie zostawiamy użytkownika
/// z martwym komunikatem na białym tle.
function bootError(raw: string) {
  const { title, msg } = humanizeError(raw);
  $("boot-error-title").textContent = title;
  $("boot-error-msg").textContent = msg;
  $("boot-error-details").textContent = raw;
  $("boot-error-details").classList.add("hidden");
  ["splash", "db-choice", "db-remote", "panel"].forEach((id) => show(id, false));
  show("boot-error", true);
}

async function waitUntilReady(timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const s = await invoke<ServerStatus>("server_status");
    if (s.running && s.port_open) return true;
    if (!s.running) return false;
    await new Promise((r) => setTimeout(r, 700));
  }
  return false;
}

function show(id: string, visible: boolean) {
  $(id).classList.toggle("hidden", !visible);
}

function applyFoundServer() {
  const v = $<HTMLSelectElement>("db-found").value;
  const [host, port] = v.split(":");
  $<HTMLInputElement>("db-host").value = host;
  $<HTMLInputElement>("db-port").value = port;
}

async function scanAndFillDbForm() {
  $("db-scan-status").textContent = t("Searching for a database on the local network…");
  show("db-scan-spinner", true);
  $("db-remote-form").classList.add("hidden");
  const found = await invoke<string[]>("scan_for_database");
  show("db-scan-spinner", false);
  show("db-remote-form", true);
  const sel = $<HTMLSelectElement>("db-found");
  sel.innerHTML = "";
  const selLabel = sel.closest("label")!;
  if (found.length) {
    $("db-scan-status").textContent = t(
      "Found {count} database server(s) - choose one and enter the credentials:",
      { count: found.length },
    );
    for (const f of found) {
      const o = document.createElement("option");
      o.value = f;
      o.textContent = f;
      sel.appendChild(o);
    }
    selLabel.classList.remove("hidden");
    sel.onchange = applyFoundServer;
    applyFoundServer();
  } else {
    $("db-scan-status").textContent = t(
      "No database found on the local network. Enter the connection details manually:",
    );
    selLabel.classList.add("hidden");
  }
}

/// Pierwsze uruchomienie: wybór bazy lokalnej (SQLite) lub zdalnej (skan sieci
/// po IP; brak wyniku -> prośba o dane ręcznie). Rozwiązuje się po zapisie.
function ensureDbMode(cfg: ServerConfig): Promise<void> {
  if (cfg.db_mode) return Promise.resolve();
  show("splash", false);
  show("db-choice", true);

  return new Promise((resolve) => {
    // A fresh AbortController per invocation: aborting on resolve removes every
    // listener at once, so repeated boot retries never stack duplicate handlers
    // on the same buttons.
    const ac = new AbortController();
    const opts = { signal: ac.signal };
    const done = () => {
      ac.abort();
      resolve();
    };

    $("btn-db-local").addEventListener("click", async () => {
      cfg.db_mode = "local";
      await invoke("save_config", { config: cfg });
      show("db-choice", false);
      show("splash", true);
      done();
    }, opts);

    $("btn-db-remote").addEventListener("click", () => {
      show("db-choice", false);
      show("db-remote", true);
      scanAndFillDbForm();
    }, opts);

    $("btn-db-back").addEventListener("click", () => {
      show("db-remote", false);
      show("db-choice", true);
    }, opts);

    $<HTMLFormElement>("db-remote-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("db-message");
      const port = Number($<HTMLInputElement>("db-port").value) || 5432;
      const candidate: ServerConfig = {
        ...cfg,
        db_mode: "remote",
        db_driver: port === 3306 ? "mysql" : "pgsql",
        db_host: $<HTMLInputElement>("db-host").value.trim(),
        db_port: port,
        db_database: $<HTMLInputElement>("db-database").value.trim(),
        db_username: $<HTMLInputElement>("db-username").value.trim(),
        db_password: $<HTMLInputElement>("db-password").value,
      };
      msg.classList.remove("error");
      msg.textContent = t("Checking the connection…");
      try {
        await invoke("test_db_connection", { config: candidate });
      } catch (err) {
        msg.classList.add("error");
        msg.textContent = t("Could not connect: {error}", { error: String(err) });
        return;
      }
      Object.assign(cfg, candidate);
      await invoke("save_config", { config: cfg });
      show("db-remote", false);
      show("splash", true);
      done();
    }, opts);
  });
}

/// Tryb główny: wszystko w tle, użytkownik ma zobaczyć tylko OpenMES.
async function bootFlow() {
  setSplash(t("Checking the environment…"));

  // Samodzielny bootstrap: wbudowany backend + PHP (systemowy albo pobrany).
  // Użytkownik nigdy nie wskazuje ścieżek ręcznie.
  let cfg: ServerConfig;
  try {
    cfg = await invoke<ServerConfig>("ensure_runtime");
  } catch (e) {
    bootError(String(e));
    return;
  }
  current = cfg;
  fillForm(cfg);

  await ensureDbMode(cfg);
  current = cfg;

  const st = await invoke<ServerStatus>("server_status");
  if (!st.running) {
    setSplash(t("Starting OpenMES… (the first start prepares the database and may take a while)"));
    try {
      await invoke("start_server");
    } catch (e) {
      bootError(String(e));
      return;
    }
  }

  setSplash(t("Connecting to the server…"));
  if (await waitUntilReady(90_000)) {
    show("boot-error", false);
    await invoke("navigate_main");
  } else {
    bootError(t("The server does not respond - startup timed out."));
  }
}

/// Czysty restart startu: zatrzymaj ewentualny serwer i przejdź flow od nowa.
async function retryBoot() {
  ["boot-error", "db-choice", "db-remote", "panel"].forEach((id) => show(id, false));
  document.body.classList.remove("show-panel");
  show("splash", true);
  setSplash(t("Starting…"));
  try {
    await invoke("stop_server");
  } catch {
    /* serwer mógł nie działać - nieistotne */
  }
  await bootFlow();
}

function wireBootErrorActions() {
  $("be-retry").addEventListener("click", retryBoot);

  // „Zmień ustawienia bazy" - wyczyść wybór i wróć do ekranu wyboru bazy.
  $("be-db").addEventListener("click", async () => {
    if (current) {
      current.db_mode = "";
      await invoke("save_config", { config: current });
    }
    await retryBoot();
  });

  // „Użyj bazy lokalnej" - przełącz na SQLite i startuj od nowa.
  $("be-local").addEventListener("click", async () => {
    if (current) {
      current.db_mode = "local";
      await invoke("save_config", { config: current });
    }
    await retryBoot();
  });

  $("be-details").addEventListener("click", () => {
    $("boot-error-details").classList.toggle("hidden");
  });
}

async function init() {
  translateDocument();
  // The Rust side translates its own messages (errors, progress, tray menu).
  try {
    await invoke("set_locale", { locale });
  } catch {
    /* older shell without the command - its messages stay untranslated */
  }
  if (isSettingsWindow) {
    document.body.classList.add("show-panel", "hide-splash");
    const cfg = await invoke<ServerConfig>("get_config");
    current = cfg;
    fillForm(cfg);
    refreshStatus();
    setInterval(refreshStatus, 2000);
    return;
  }
  wireBootErrorActions();
  // Postęp bootstrapu (kopiowanie backendu, pobieranie PHP) na splashu.
  listen<string>("bootstrap-progress", (e) => setSplash(e.payload));
  setInterval(refreshStatus, 2000);
  await bootFlow();
}

init();
