# Changelog

## 1.12.1
- The weekly waste calendar stays on one row on narrower screens too.
- Il calendario settimanale dei rifiuti resta su una sola riga anche sugli schermi più stretti.

## 1.12.0
- Tap the waste half of the bottom bar to see the week, Monday to Sunday, with the bins of each evening and today highlighted. For types collected more than once a week, give the sensor a `dates` attribute (list of YYYY-MM-DD, from Monday of the current week).
- Tocca la metà dei rifiuti nella barra in fondo per vedere la settimana da lunedì a domenica, con i bidoni di ogni sera e oggi evidenziato. Per i rifiuti raccolti più volte a settimana, aggiungi al sensore l'attributo `dates` (elenco di AAAA-MM-GG, da lunedì della settimana in corso).

## 1.11.0
- The bottom bar can be split in two: calendar events on the left, waste bins to put out on the right, each with its own color. Choose the sensors (days left, 0 = tonight) in General → Waste, then turn it on under Items.
- La barra in fondo si può dividere in due: impegni a sinistra, bidoni da mettere fuori a destra, ognuno con il suo colore. Scegli i sensori (giorni che mancano, 0 = stasera) in Generale → Rifiuti, poi attivala in Elementi.

## 1.10.0
- New Music page: artwork, title, seek bar, shuffle/previous/play/next/repeat, volume, and a speakers & TV panel (with grouping where the players support it). It appears after Home when you have at least one media player.
- New "now playing" pill at the top of Home, with pause and next: tap it to open the Music page. Both can be turned off, and the players chosen, in Behavior → Music.
- Nuova pagina Musica: copertina, titolo, barra di avanzamento, casuale/precedente/play/successivo/ripeti, volume e pannello altoparlanti e TV (con raggruppamento se i lettori lo supportano). Compare dopo la Home se hai almeno un lettore multimediale.
- Nuova pillola "In riproduzione" in alto sulla Home, con pausa e successivo: toccala per aprire la pagina Musica. Si disattivano, e si scelgono i lettori, in Comportamento → Musica.

## 1.9.5
- The saved layout is also written to `/config/homeview_studio/layout.current.json` (readable backup, base for `import.json`).
- Il layout salvato viene scritto anche in `/config/homeview_studio/layout.current.json` (copia leggibile, base per `import.json`).

## 1.9.4
- Fix: custom icon sets split into chunks (custom-brand-icons 2026) now load in the editor.
- Correzione: ora l'editor carica anche le librerie di icone divise in più file (custom-brand-icons 2026).

## 1.9.3
- Editor: custom icon sets loaded as dashboard resources (e.g. custom-brand-icons `phu:`) are now shown in the preview and can be searched and picked in the icon picker.
- Editor: le icone personalizzate caricate come risorse della dashboard (es. custom-brand-icons `phu:`) ora si vedono nell'anteprima e si possono cercare e scegliere nel selettore.

## 1.9.2
- Editor: humidity shown next to temperatures in the preview; more reliable camera previews. Updated screenshots.
- Editor: umidità accanto alle temperature anche nell'anteprima; anteprima telecamere più affidabile. Screenshot aggiornati.

## 1.9.1
- Sensor groups show the value range; temperature sensors get their matching humidity (tile and popup).
- I gruppi di sensori mostrano l'intervallo dei valori; accanto alle temperature compare l'umidità (quadrato e popup).

## 1.9.0
- Visual icon picker for tiles and groups (device icon, suggestions, search) and icons for the dashboard tabs.
- Selettore visuale delle icone per quadrati e gruppi (icona del dispositivo, suggerite, ricerca) e icone delle schede.

## 1.8.1
- Layout import: put `/config/homeview_studio/import.json` and restart the add-on (keys starting with `_`: `_merge`, `_apply`, `_lang`).
- Importazione layout: metti `/config/homeview_studio/import.json` e riavvia l'add-on.

## 1.8.0
- "Propose a Home": analyzes your devices and builds a layout with groups (lights, plugs, scenes, temperatures, rooms) you can keep or undo.
- Fixed: screensaver faces showed "ButtonCardJSTemplateError".
- Fixed: with language "Automatic" the dashboard now follows your profile language, not the system one.
- "Proponi una Home": analizza i dispositivi e crea un layout con gruppi (luci, prese, scene, temperature, stanze) da tenere o annullare.
- Corretto: i quadranti del salvaschermo mostravano "ButtonCardJSTemplateError".
- Corretto: con lingua "Automatica" la dashboard segue la lingua del tuo profilo, non quella di sistema.

## 1.7.0
- New Cameras tab: per-camera names and fit, order, layouts (auto, grid 1–4 columns, featured), names, tap action, refresh, spacing, radius, live preview.
- Nuova scheda Telecamere: nomi e adattamento per telecamera, ordine, disposizioni (automatica, griglia 1–4 colonne, una grande), nomi, azione al tocco, aggiornamento, spazi, arrotondamento, anteprima.

## 1.6.0
- Screensaver faces: Clock, Photos, Flow (reacts to a motion sensor), Meridian, Weather, Calendar; rotation, live previews and night mode.
- Quadranti del salvaschermo: Orologio, Foto, Flusso (reagisce a un sensore di movimento), Meridiana, Meteo, Calendario; rotazione, anteprime e modalità notte.

## 1.5.1
- New original wallpaper "Argento" (silver, light/dark). / Nuovo sfondo originale "Argento" (chiaro/scuro).

## 1.5.0
- Removed the downloader for third-party wallpapers; 6 original light/dark wallpapers are now bundled.
- Rimosso lo scaricamento di sfondi di terzi; inclusi 6 sfondi originali chiari/scuri.
- Gallery shows every folder under /config/www/homeview.

## 1.4.0
- English language for the editor and the dashboard (automatic from Home Assistant, or set in General → Language).
- Inglese per editor e dashboard (automatico come Home Assistant o da Generale → Lingua).
- Stato delle entità di nuovo leggibile nella lista.

## 1.3.1
- Orologio "Numeri grandi" adattato ai quadrati, piccole correzioni grafiche.

## 1.3.0
- Sfondi Apple HomeView scaricabili dall'editor (non inclusi nel repository), con versione notte automatica al tramonto.
- Sei quadranti per orologio Home, pagina Widget e salvaschermo.
- Pagina Telecamere con più telecamere e griglia automatica.
- Selezione automatica di meteo, calendari e telecamere esistenti.

## 1.1.0
- Quadrati **Gruppo**: popup con i dispositivi, "Accendi/Spegni tutto", pressione prolungata per tutto il gruppo.

## 1.0.0
- Prima versione: editor visuale, aspetto, comportamento, backup e ripristino.
