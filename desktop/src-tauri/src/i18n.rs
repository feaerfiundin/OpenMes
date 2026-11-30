//! Messages of the desktop shell (errors, progress, tray menu) in English,
//! Polish and Italian. The key is the English text; `{name}` placeholders are
//! filled by `tf`. The locale comes from the system environment at startup and
//! is then set by the web UI (`set_locale`), which knows the OS language on
//! every platform.

use std::sync::RwLock;

static LOCALE: RwLock<&'static str> = RwLock::new("en");

/// (en, pl, it)
const MESSAGES: &[(&str, &str, &str)] = &[
    ("No free port in the range {from}–{to}", "Brak wolnego portu w zakresie {from}–{to}", "Nessuna porta libera nell'intervallo {from}–{to}"),
    ("The bundled PostgreSQL is missing (pgsql/bin resource).", "Brak wbudowanego PostgreSQL (zasób pgsql/bin).", "Manca il PostgreSQL incluso (risorsa pgsql/bin)."),
    ("Preparing the PostgreSQL database (first start)…", "Przygotowywanie bazy danych PostgreSQL (pierwsze uruchomienie)…", "Preparazione del database PostgreSQL (primo avvio)…"),
    ("initdb failed:\n{output}", "initdb nie powiódł się:\n{output}", "initdb non riuscito:\n{output}"),
    ("Starting the database…", "Uruchamianie bazy danych…", "Avvio del database…"),
    ("Could not start PostgreSQL: {error}", "Nie udało się uruchomić Postgresa: {error}", "Impossibile avviare PostgreSQL: {error}"),
    ("PostgreSQL did not start (timeout).", "PostgreSQL nie wystartował (timeout).", "PostgreSQL non si è avviato (timeout)."),
    ("The artisan file was not found in {dir} — point to the Laravel backend directory.", "Nie znaleziono pliku artisan w {dir} — wskaż katalog backendu Laravela.", "File artisan non trovato in {dir}: indica la cartella del backend Laravel."),
    ("The server is already running.", "Serwer już działa.", "Il server è già in esecuzione."),
    ("Could not run PHP: {error}", "Nie udało się uruchomić PHP: {error}", "Impossibile eseguire PHP: {error}"),
    ("The connection works.", "Połączenie działa.", "La connessione funziona."),
    ("Unpacking OpenMES (first start)…", "Rozpakowywanie OpenMES (pierwsze uruchomienie)…", "Estrazione di OpenMES (primo avvio)…"),
    ("Copying the backend: {error}", "Kopiowanie backendu: {error}", "Copia del backend: {error}"),
    ("The OpenMES backend was not found (bundled resource missing).", "Nie znaleziono backendu OpenMES (brak wbudowanego zasobu).", "Backend OpenMES non trovato (manca la risorsa inclusa)."),
    ("No static PHP build for this platform.", "Brak statycznego builda PHP dla tej platformy.", "Nessuna build statica di PHP per questa piattaforma."),
    ("Downloading PHP (one time, ~30 MB)…", "Pobieranie PHP (jednorazowo, ~30 MB)…", "Download di PHP (una sola volta, ~30 MB)…"),
    ("Downloading PHP failed.", "Pobieranie PHP nie powiodło się.", "Download di PHP non riuscito."),
    ("Downloading PHP: {error}", "Pobieranie PHP: {error}", "Download di PHP: {error}"),
    ("Installing PHP…", "Instalowanie PHP…", "Installazione di PHP…"),
    ("Unpacking PHP failed.", "Rozpakowanie PHP nie powiodło się.", "Estrazione di PHP non riuscita."),
    ("PHP was downloaded, but the binary was not found after unpacking.", "PHP pobrane, ale nie znaleziono binarki po rozpakowaniu.", "PHP scaricato, ma dopo l'estrazione l'eseguibile non è stato trovato."),
    ("Checking the environment…", "Sprawdzanie środowiska…", "Verifica dell'ambiente…"),
    ("PHP does not work or is older than 8.2.", "PHP nie działa lub jest w wersji < 8.2.", "PHP non funziona o è precedente alla 8.2."),
    ("The server is not running.", "Serwer nie działa.", "Il server non è in esecuzione."),
    ("The main window is missing.", "Brak okna głównego.", "Manca la finestra principale."),
    ("OpenMES Desktop — settings", "OpenMES Desktop — ustawienia", "OpenMES Desktop — impostazioni"),
    ("PHP was not found.", "Nie znaleziono PHP.", "PHP non trovato."),
    ("Invalid response from the update server: {error}", "Nieprawidłowa odpowiedź serwera aktualizacji: {error}", "Risposta non valida dal server degli aggiornamenti: {error}"),
    ("Checking for updates…", "Sprawdzanie aktualizacji…", "Ricerca aggiornamenti…"),
    ("The server response has no version number.", "Brak numeru wersji w odpowiedzi serwera.", "La risposta del server non contiene il numero di versione."),
    ("You already have the latest version.", "Masz już najnowszą wersję.", "Hai già la versione più recente."),
    ("Already up to date ({version}).", "Już aktualne ({version}).", "Già aggiornato ({version})."),
    ("The update server did not offer a self-contained package (openmmes-*.zip).", "Serwer aktualizacji nie wskazał paczki self-contained (openmmes-*.zip).", "Il server degli aggiornamenti non ha indicato un pacchetto autonomo (openmmes-*.zip)."),
    ("Update skipped (unmanaged backend).", "Aktualizacja pominięta (nie-zarządzany backend).", "Aggiornamento saltato (backend non gestito)."),
    ("Downloading {version}…", "Pobieranie {version}…", "Download di {version}…"),
    ("Download failed: {error}", "Pobieranie nie powiodło się: {error}", "Download non riuscito: {error}"),
    ("Verifying the checksum…", "Weryfikacja sumy kontrolnej…", "Verifica del checksum…"),
    ("The checksum does not match.", "Suma kontrolna się nie zgadza.", "Il checksum non corrisponde."),
    ("The checksum of the downloaded package does not match — the update was aborted.", "Suma kontrolna pobranej paczki się nie zgadza — aktualizację przerwano.", "Il checksum del pacchetto scaricato non corrisponde: aggiornamento interrotto."),
    ("Unpacking…", "Rozpakowywanie…", "Estrazione…"),
    ("Unpacking failed: {error}", "Rozpakowywanie nie powiodło się: {error}", "Estrazione non riuscita: {error}"),
    ("No backend (artisan) found in the update package.", "W paczce aktualizacji nie znaleziono backendu (artisan).", "Nessun backend (artisan) trovato nel pacchetto di aggiornamento."),
    ("Stopping the server…", "Zatrzymywanie serwera…", "Arresto del server…"),
    ("Migrating the database…", "Migracja bazy danych…", "Migrazione del database…"),
    ("Migration failed — rolled back.", "Migracja nie powiodła się — cofnięto.", "Migrazione non riuscita: modifiche annullate."),
    ("Migration failed, the update was rolled back:\n{error}", "Migracja nie powiodła się, aktualizację cofnięto:\n{error}", "Migrazione non riuscita, aggiornamento annullato:\n{error}"),
    ("Installing the new version…", "Instalowanie nowej wersji…", "Installazione della nuova versione…"),
    ("Installation failed — rolled back.", "Instalacja nie powiodła się — cofnięto.", "Installazione non riuscita: modifiche annullate."),
    ("Replacing the directory failed, rolled back:\n{error}", "Podmiana katalogu nie powiodła się, cofnięto:\n{error}", "Sostituzione della cartella non riuscita, modifiche annullate:\n{error}"),
    ("Starting the new version…", "Uruchamianie nowej wersji…", "Avvio della nuova versione…"),
    ("The new version did not start — the previous one was restored.", "Nowa wersja nie wstała — przywrócono poprzednią.", "La nuova versione non si è avviata: ripristinata la precedente."),
    ("The new version did not start, the previous one was restored:\n{error}", "Nowa wersja nie uruchomiła się, przywrócono poprzednią:\n{error}", "La nuova versione non si è avviata, ripristinata la precedente:\n{error}"),
    ("Updated to {version}.", "Zaktualizowano do {version}.", "Aggiornato a {version}."),
    ("The in-app update only applies to the managed copy of the backend ({managed}). The served backend is “{served}” — update it manually.", "Aktualizacja w aplikacji dotyczy tylko zarządzanej kopii backendu ({managed}). Serwowany backend to „{served}” — zaktualizuj go ręcznie.", "L'aggiornamento dall'app riguarda solo la copia gestita del backend ({managed}). Il backend in uso è “{served}”: aggiornalo a mano."),
    ("Show OpenMES", "Pokaż OpenMES", "Mostra OpenMES"),
    ("Settings", "Ustawienia", "Impostazioni"),
    ("Quit (stops the server)", "Zakończ (zatrzymuje serwer)", "Esci (ferma il server)"),
];

/// Map a language tag ("it-IT", "pl_PL.UTF-8", "en") to a supported locale.
pub fn normalize(tag: &str) -> &'static str {
    let lang = tag.split(['-', '_', '.']).next().unwrap_or("").to_ascii_lowercase();
    match lang.as_str() {
        "pl" => "pl",
        "it" => "it",
        _ => "en",
    }
}

pub fn set(tag: &str) {
    if let Ok(mut l) = LOCALE.write() {
        *l = normalize(tag);
    }
}

pub fn current() -> &'static str {
    LOCALE.read().map(|l| *l).unwrap_or("en")
}

/// Initial guess from the POSIX locale variables (Linux/macOS). On Windows
/// they are usually unset, so the UI's `set_locale` call decides.
pub fn init_from_env() {
    for var in ["LC_ALL", "LC_MESSAGES", "LANG"] {
        if let Ok(v) = std::env::var(var) {
            if !v.is_empty() && v != "C" && v != "POSIX" {
                set(&v);
                return;
            }
        }
    }
}

/// Translate `key` into the current locale; unknown keys are returned as-is.
pub fn t(key: &str) -> String {
    let loc = current();
    MESSAGES
        .iter()
        .find(|(en, _, _)| *en == key)
        .map(|(en, pl, it)| match loc {
            "pl" => *pl,
            "it" => *it,
            _ => *en,
        })
        .unwrap_or(key)
        .to_string()
}

/// Translate `key` and replace each `{name}` with its value.
pub fn tf(key: &str, args: &[(&str, &str)]) -> String {
    args.iter()
        .fold(t(key), |s, (name, value)| s.replace(&format!("{{{name}}}"), value))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalizes_tags() {
        assert_eq!(normalize("it-IT"), "it");
        assert_eq!(normalize("pl_PL.UTF-8"), "pl");
        assert_eq!(normalize("de-DE"), "en");
        assert_eq!(normalize(""), "en");
    }

    #[test]
    fn every_translation_keeps_the_placeholders() {
        let names = |s: &str| {
            let mut v: Vec<String> = s
                .split('{')
                .skip(1)
                .filter_map(|p| p.split_once('}').map(|(n, _)| n.to_string()))
                .collect();
            v.sort();
            v
        };
        for (en, pl, it) in MESSAGES {
            assert_eq!(names(en), names(pl), "pl: {en}");
            assert_eq!(names(en), names(it), "it: {en}");
        }
    }

    #[test]
    fn translates_and_fills_placeholders() {
        set("it");
        assert_eq!(tf("Updated to {version}.", &[("version", "v1.2.3")]), "Aggiornato a v1.2.3.");
        assert_eq!(t("not a key"), "not a key");
        set("en");
    }
}
