// UI strings of the desktop shell. Keys are the English text (same
// phrase-as-key convention as backend/lang/*.json); a missing translation falls
// back to the key. The language follows the operating system (navigator.language)
// and is passed to the Rust side, which translates its own messages and tray.

export type Locale = "en" | "pl" | "it";

type Dict = Record<string, string>;

const pl: Dict = {
  "Starting…": "Uruchamianie…",
  "Where should the data be stored?": "Gdzie mają być przechowywane dane?",
  "On this computer": "Na tym komputerze",
  "Local database (SQLite) - zero configuration": "Baza lokalna (SQLite) - zero konfiguracji",
  "Remote database": "Zdalna baza danych",
  "Connect to the main database on the network (Postgres/MySQL)":
    "Połącz z główną bazą w sieci (Postgres/MySQL)",
  "Searching for a database on the local network…": "Szukam bazy danych w sieci lokalnej…",
  "Servers found": "Znalezione serwery",
  Host: "Host",
  Port: "Port",
  Database: "Baza",
  Username: "Użytkownik",
  Password: "Hasło",
  Connect: "Połącz",
  Back: "Wróć",
  "Could not start": "Nie udało się uruchomić",
  "Try again": "Spróbuj ponownie",
  "Change database settings": "Zmień ustawienia bazy danych",
  "Choose the local database or point to another server":
    "Wybierz bazę lokalną albo wskaż inny serwer",
  "Use the local database": "Użyj bazy lokalnej",
  "Switch to SQLite on this computer": "Przełącz na SQLite na tym komputerze",
  "Show technical details": "Pokaż szczegóły techniczne",
  Stopped: "Zatrzymany",
  "Closing the window": "Zamknięcie okna",
  "does not stop the server": "nie wyłącza serwera",
  "- the app hides in the system tray. To shut it down completely: tray icon ->":
    "- aplikacja chowa się do zasobnika systemowego (tray). Pełne wyłączenie: ikona w trayu ->",
  "Quit (stops the server)": "Zakończ (zatrzymuje serwer)",
  Server: "Serwer",
  "Start server": "Uruchom serwer",
  Stop: "Zatrzymaj",
  "Open OpenMES": "Otwórz OpenMES",
  "Detect automatically": "Wykryj automatycznie",
  "Prepare database (migrations)": "Przygotuj bazę (migracje)",
  Updates: "Aktualizacje",
  "Version: —": "Wersja: —",
  "Check for updates": "Sprawdź aktualizacje",
  "Install update": "Zainstaluj aktualizację",
  Settings: "Ustawienia",
  "Backend directory (Laravel)": "Katalog backendu (Laravel)",
  "PHP binary": "Binarka PHP",
  "/home/user/Documents/OpenMes/backend": "/home/uzytkownik/Documents/OpenMes/backend",
  Availability: "Dostępność",
  "This computer only (127.0.0.1)": "Tylko ten komputer (127.0.0.1)",
  "Whole local network (0.0.0.0)": "Cała sieć lokalna (0.0.0.0)",
  "Start the server automatically when the app starts":
    "Uruchamiaj serwer automatycznie przy starcie aplikacji",
  "Extra environment variables (KEY=VALUE, one per line)":
    "Dodatkowe zmienne środowiskowe (KEY=VALUE, po jednej w linii)",
  "Save settings": "Zapisz ustawienia",
  "Server log": "Log serwera",
  "Refresh log": "Odśwież log",
  Running: "Działa",
  "(this computer)": "(ten komputer)",
  "(local network - phones/tablets)": "(sieć lokalna - telefony/tablety)",
  "Local network enabled, but no IP address was detected.":
    "Sieć lokalna włączona, ale nie wykryto adresu IP.",
  "Server started.": "Serwer uruchomiony.",
  "Server stopped.": "Serwer zatrzymany.",
  "Preparing the database…": "Trwa przygotowanie bazy…",
  "Database ready.": "Baza gotowa.",
  "Checking…": "Sprawdzanie…",
  "Installed: {current} · Latest: {latest}": "Zainstalowana: {current} · Najnowsza: {latest}",
  "Update available: {name}": "Dostępna aktualizacja: {name}",
  "You have the latest version.": "Masz najnowszą wersję.",
  "Install the update? The server will be stopped for a moment.":
    "Zainstalować aktualizację? Serwer zostanie na chwilę zatrzymany.",
  "Settings saved.": "Ustawienia zapisane.",
  "PHP ≥ 8.2 was not found on this system. Install PHP or enter the path to the binary manually.":
    "Nie znaleziono PHP ≥ 8.2 w systemie. Zainstaluj PHP albo wpisz ścieżkę do binarki ręcznie.",
  "Detected PHP {version} ({binary}), but the OpenMES backend directory was not found - point to it manually.":
    "Wykryto PHP {version} ({binary}), ale nie znaleziono katalogu backendu OpenMES - wskaż go ręcznie.",
  "Detected PHP {version} ({binary}) and backend: {dir}":
    "Wykryto PHP {version} ({binary}) i backend: {dir}",
  "Detecting the environment…": "Wykrywanie środowiska…",
  "No connection to the database": "Brak połączenia z bazą danych",
  "The database server does not respond at the given address. Check that the server is on and reachable on the network, or choose the local database on this computer.":
    "Serwer bazy danych nie odpowiada pod podanym adresem. Sprawdź, czy serwer jest włączony i dostępny w sieci, albo wybierz bazę lokalną na tym komputerze.",
  "Wrong database credentials": "Błędne dane logowania do bazy",
  "The database username or password is incorrect. Correct them in the database settings.":
    "Nazwa użytkownika lub hasło do bazy danych są nieprawidłowe. Popraw je w ustawieniach bazy.",
  "The database does not exist": "Baza danych nie istnieje",
  "The given database does not exist on the server. Check the database name in the settings.":
    "Podana baza danych nie istnieje na serwerze. Sprawdź nazwę bazy w ustawieniach.",
  "The server did not start": "Serwer nie wystartował",
  "Could not start OpenMES": "Nie udało się uruchomić OpenMES",
  "Found {count} database server(s) - choose one and enter the credentials:":
    "Znaleziono serwer(y) bazy danych ({count}) - wybierz i podaj dane logowania:",
  "No database found on the local network. Enter the connection details manually:":
    "Nie znaleziono bazy danych w sieci lokalnej. Podaj dane połączenia ręcznie:",
  "Checking the connection…": "Sprawdzam połączenie…",
  "Could not connect: {error}": "Nie udało się połączyć: {error}",
  "Checking the environment…": "Sprawdzanie środowiska…",
  "Starting OpenMES… (the first start prepares the database and may take a while)":
    "Uruchamianie OpenMES… (pierwszy start przygotowuje bazę i może chwilę potrwać)",
  "Connecting to the server…": "Łączenie z serwerem…",
  "The server does not respond - startup timed out.":
    "Serwer nie odpowiada - uruchomienie przekroczyło limit czasu.",
};

const it: Dict = {
  "Starting…": "Avvio in corso…",
  "Where should the data be stored?": "Dove devono essere salvati i dati?",
  "On this computer": "Su questo computer",
  "Local database (SQLite) - zero configuration": "Database locale (SQLite) - nessuna configurazione",
  "Remote database": "Database remoto",
  "Connect to the main database on the network (Postgres/MySQL)":
    "Collegati al database principale in rete (Postgres/MySQL)",
  "Searching for a database on the local network…": "Ricerca di un database nella rete locale…",
  "Servers found": "Server trovati",
  Host: "Host",
  Port: "Porta",
  Database: "Database",
  Username: "Utente",
  Password: "Password",
  Connect: "Connetti",
  Back: "Indietro",
  "Could not start": "Avvio non riuscito",
  "Try again": "Riprova",
  "Change database settings": "Modifica le impostazioni del database",
  "Choose the local database or point to another server":
    "Scegli il database locale oppure indica un altro server",
  "Use the local database": "Usa il database locale",
  "Switch to SQLite on this computer": "Passa a SQLite su questo computer",
  "Show technical details": "Mostra i dettagli tecnici",
  Stopped: "Fermo",
  "Closing the window": "Chiudere la finestra",
  "does not stop the server": "non ferma il server",
  "- the app hides in the system tray. To shut it down completely: tray icon ->":
    "- l'app si nasconde nell'area di notifica (tray). Per chiuderla del tutto: icona nella tray ->",
  "Quit (stops the server)": "Esci (ferma il server)",
  Server: "Server",
  "Start server": "Avvia il server",
  Stop: "Ferma",
  "Open OpenMES": "Apri OpenMES",
  "Detect automatically": "Rileva automaticamente",
  "Prepare database (migrations)": "Prepara il database (migrazioni)",
  Updates: "Aggiornamenti",
  "Version: —": "Versione: —",
  "Check for updates": "Controlla aggiornamenti",
  "Install update": "Installa aggiornamento",
  Settings: "Impostazioni",
  "Backend directory (Laravel)": "Cartella del backend (Laravel)",
  "PHP binary": "Eseguibile PHP",
  "/home/user/Documents/OpenMes/backend": "/home/utente/Documenti/OpenMes/backend",
  Availability: "Accessibilità",
  "This computer only (127.0.0.1)": "Solo questo computer (127.0.0.1)",
  "Whole local network (0.0.0.0)": "Tutta la rete locale (0.0.0.0)",
  "Start the server automatically when the app starts":
    "Avvia il server automaticamente all'avvio dell'app",
  "Extra environment variables (KEY=VALUE, one per line)":
    "Variabili d'ambiente aggiuntive (KEY=VALUE, una per riga)",
  "Save settings": "Salva impostazioni",
  "Server log": "Log del server",
  "Refresh log": "Aggiorna log",
  Running: "In esecuzione",
  "(this computer)": "(questo computer)",
  "(local network - phones/tablets)": "(rete locale - telefoni/tablet)",
  "Local network enabled, but no IP address was detected.":
    "Rete locale attivata, ma non è stato rilevato alcun indirizzo IP.",
  "Server started.": "Server avviato.",
  "Server stopped.": "Server fermato.",
  "Preparing the database…": "Preparazione del database in corso…",
  "Database ready.": "Database pronto.",
  "Checking…": "Controllo in corso…",
  "Installed: {current} · Latest: {latest}": "Installata: {current} · Più recente: {latest}",
  "Update available: {name}": "Aggiornamento disponibile: {name}",
  "You have the latest version.": "Hai già la versione più recente.",
  "Install the update? The server will be stopped for a moment.":
    "Installare l'aggiornamento? Il server verrà fermato per qualche istante.",
  "Settings saved.": "Impostazioni salvate.",
  "PHP ≥ 8.2 was not found on this system. Install PHP or enter the path to the binary manually.":
    "PHP ≥ 8.2 non trovato nel sistema. Installa PHP oppure inserisci a mano il percorso dell'eseguibile.",
  "Detected PHP {version} ({binary}), but the OpenMES backend directory was not found - point to it manually.":
    "Rilevato PHP {version} ({binary}), ma la cartella del backend OpenMES non è stata trovata: indicala a mano.",
  "Detected PHP {version} ({binary}) and backend: {dir}":
    "Rilevati PHP {version} ({binary}) e backend: {dir}",
  "Detecting the environment…": "Rilevamento dell'ambiente…",
  "No connection to the database": "Nessuna connessione al database",
  "The database server does not respond at the given address. Check that the server is on and reachable on the network, or choose the local database on this computer.":
    "Il server del database non risponde all'indirizzo indicato. Verifica che sia acceso e raggiungibile in rete, oppure scegli il database locale su questo computer.",
  "Wrong database credentials": "Credenziali del database errate",
  "The database username or password is incorrect. Correct them in the database settings.":
    "Il nome utente o la password del database non sono corretti. Correggili nelle impostazioni del database.",
  "The database does not exist": "Il database non esiste",
  "The given database does not exist on the server. Check the database name in the settings.":
    "Il database indicato non esiste sul server. Controlla il nome del database nelle impostazioni.",
  "The server did not start": "Il server non si è avviato",
  "Could not start OpenMES": "Impossibile avviare OpenMES",
  "Found {count} database server(s) - choose one and enter the credentials:":
    "Trovati {count} server di database: scegline uno e inserisci le credenziali:",
  "No database found on the local network. Enter the connection details manually:":
    "Nessun database trovato nella rete locale. Inserisci a mano i dati di connessione:",
  "Checking the connection…": "Verifica della connessione…",
  "Could not connect: {error}": "Connessione non riuscita: {error}",
  "Checking the environment…": "Verifica dell'ambiente…",
  "Starting OpenMES… (the first start prepares the database and may take a while)":
    "Avvio di OpenMES… (il primo avvio prepara il database e può richiedere un po' di tempo)",
  "Connecting to the server…": "Connessione al server…",
  "The server does not respond - startup timed out.":
    "Il server non risponde: l'avvio ha superato il tempo massimo.",
};

const dicts: Record<Locale, Dict> = { en: {}, pl, it };

export function detectLocale(tag: string = navigator.language): Locale {
  const lang = (tag || "").toLowerCase().split(/[-_]/)[0];
  return lang === "pl" || lang === "it" ? lang : "en";
}

export const locale: Locale = detectLocale();

/** Translate `key`, replacing `{name}` placeholders with `params`. */
export function t(key: string, params: Record<string, string | number> = {}): string {
  const text = dicts[locale][key] ?? key;
  return text.replace(/\{(\w+)\}/g, (m, name) => (name in params ? String(params[name]) : m));
}

/**
 * Translate the static markup: `data-i18n` replaces the text content,
 * `data-i18n-placeholder` the placeholder. The attribute value is the key.
 */
export function translateDocument(root: ParentNode = document) {
  document.documentElement.lang = locale;
  root.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n!);
  });
  root.querySelectorAll<HTMLInputElement>("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder!);
  });
}
