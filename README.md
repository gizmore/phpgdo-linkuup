# phpgdo-linkuup

## Wechsel zwischen Backend und App

Die Rückkehr in die App verwendet die konfigurierte Basisadresse `lup_app_url`. Sie muss ein HTTPS-Ziel ohne Loginangaben, Abfrage oder Fragment sein. HTTP wird für die lokale Prüfung auf localhost, 127.0.0.1 und [::1] akzeptiert. Eine unbrauchbare Konfiguration blendet den Rückweg aus. Kontoeinstellungen führen zu `#!/account`, andere Seiten zum App-Einstieg.

Die Farbwahl wird auf app.www.linkuup.de und backend.www.linkuup.de bei ausdrücklichem Umschalten über HTTPS mit `linkuup_theme` abgeglichen. Der Wert enthält nur light oder dark. Laufzeit 180 Tage, Domain www.linkuup.de einschließlich Unterdomains, Pfad /, Secure und SameSite=Lax. Bei gesperrtem Speicher ist der Wechsel nur für die aktuelle Seite verlässlich. Das Anmeldeverfahren bleibt davon unabhängig.

## Abnahme vor dem Ausliefern

- `php tests/session-shell.php` prüft die Seitenhülle und die Weiterleitung beim Abmelden mit einem lokalen Ersatz für das Framework. `node --test tests/*.test.cjs` prüft unter anderem die Anzeige beim ersten Aufruf, den Tabwechsel und Speicherfehler.
- Im Testsystem als Mitglied und mit Teamrechten die passenden Menüziele prüfen. Vom App-Konto beide Einstellungsgruppen ansteuern, Tag und Nacht wechseln und über das Menü zurückkehren. Die aktuelle Gruppe und die ersten Formularfelder müssen auch auf schmalen Bildschirmen erreichbar sein.
- An- und Abmeldung einschließlich WebSocket und App-Rückkehr mit dem echten Testsystem überprüfen. Der Abmelde-Hook führt Browser zum öffentlichen Login. Für API-Antworten setzt der Hook keine Weiterleitung. Den Wechsel auf einem zweiten Gerät oder Browser gesondert testen.
