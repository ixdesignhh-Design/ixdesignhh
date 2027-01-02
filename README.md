# IX Design Hamburg – strona

**Copyright © IX DESIGN Hamburg.** Autorskie materiały nie są udostępniane na licencji open source. Zobacz [LICENSE.md](LICENSE.md); biblioteki i materiały innych autorów zachowują własne licencje.

Strona statyczna na GitHub Pages, w stylu IX Design System (`ix-ui.css` i `ix-ui.js` bez zmian).

## Dodawanie zdjęć, filmów, aplikacji i plików
Otwórz `admin.html` na stronie (link „Panel” na dole). Przy każdym otwarciu lub odświeżeniu panelu wklej krótkoterminowy klucz GitHub z dostępem **tylko** do tego repozytorium (Contents: Read and write). Klucz nie jest zapisywany w pamięci trwałej; panel usuwa zapisane klucze starszych wersji. Po zakończeniu pracy wyloguj się.

- **Projekty**: nazwa, opis, cechy, status, zdjęcia, filmy i linki. Każdy projekt ma własną stronę, a jego zdjęcia trafiają też do galerii.
- **Galeria**: pojedyncze zdjęcia i filmy bez projektu, z telefonu albo link z YouTube, Instagrama lub TikToka. Zdjęcia są zmniejszane, a dane o miejscu zrobienia usuwane.
- **Aplikacje**: nazwa i adres aplikacji działającej w przeglądarce, albo plik z „Do pobrania” (np. APK na Androida).
  Pole „To gra” przenosi aplikację do zakładki **Gry** (`#spiele`, w `content.json` pole `game`).
- **Zrzuty ekranu**: przy projekcie i aplikacji zaznacz „dodaj ramkę telefonu”, a zrzut dostanie obudowę telefonu i tło IX.
- **Do pobrania**: plik do 50 MB albo link, z wyborem systemu.
  Plik na hasło: wpisz lub wylosuj hasło przy wybieraniu pliku. Plik jest szyfrowany w przeglądarce, a hasła nie ma nigdzie w repozytorium.
- **Kontakt**: e-mail, telefon, adres, pinezka na mapie i ID kanału YouTube.

Każdy zapis to commit na `main`. Zmiana jest widoczna po około minucie.

## Pliki
| Plik | Co zawiera |
|---|---|
| `index.html`, `site.css`, `site.js` | strona |
| `texts.js` | teksty DE / PL / EN, usługi |
| `data/content.json` | projekty, galeria, aplikacje, pliki do pobrania, e-mail |
| `fx.js` | wibracje |
| `accent.js` | kolor akcentu wybierany przyciskiem z paletą w nagłówku (pamięta go urządzenie odwiedzającego) |
| `robot.js` | ekran „Robot X na żywo”; nowy model wstawia `python3 tools/robot-model.py PLIK.html` |
| `hero.js` | Robot X na stronie głównej: oczy, dymek, lista pokazywanych projektów (`FEAT`) |
| `frame.js` | ramka telefonu dla zrzutów ekranu; kilka naraz z okładką: `node tools/app-shots.js NAZWA zrzut1.png zrzut2.png` |
| `shared.js` | wspólne funkcje strony i panelu |
| `count.js` | licznik odwiedzin i pobrań przez usługę Abacus (`abacus.jasoncameron.dev`, przestrzeń `ix-studio.de`, klucze `visits`, `downloads`, `dl-<id pliku>`). Bez konta. Licznik nieużywany przez 6 miesięcy wygasa. Lokalnie tylko odczyt |
| `recht.html`, `recht.css`, `recht.js` | Impressum, polityka prywatności, regulamin (AGB) i odstąpienie po niemiecku, polsku i angielsku; wiążąca jest wersja niemiecka. Dane kontaktowe są tu wpisane na stałe: po zmianie telefonu, e-maila lub adresu w panelu popraw też ten plik. Nowa usługa zewnętrzna na stronie wymaga dopisania w polityce prywatności |
| `admin.html`, `admin.js`, `admin.css` | panel |
| `apps/` | zbudowane aplikacje: Klipper HMI, IX Analyzer, Mercury, ESP Flasher, RLCD Soft |
| `apps/lena/` | awatar Lena (iX Face): `rig3d.js` rysuje głowę z `head/`, `mind.js` to zachowanie (słuchanie, kiwanie, spokojne czekanie), `performance.js` mimika, `main.js` dźwięk i panel, `avatar.js`, `human/`, `assets/` postacie Ingrid, Clara i Freya (Photohuman, MIT, `licenses/` musi zostać), `talk.js` nagrany pokaz z `voice/`, `lang.js` tłumaczenia (kluczem jest tekst polski). Po zmianie plików podnieś `?v=` w `index.html`. `opis.html` (`opis.css`, `opis.js`) to pełny opis z Leną na żywo (`index.html?show=1`), `schemat.js` cztery animowane schematy dla opisu i dla `schemat.html`, `opis/` rendery głowy, `LICENSE.md` licencja. Pakiet na hasło: `files/lena-pakiet-*.ixlock`, adres w `opis.js` i `content.json`. Mac Intel 5.5.2 ma osobny kod oraz części `files/lena-mac-552-*.ixlock`. W `content.json` pole `url` wskazuje pierwszą część, `parts` pozostałe w kolejności, a `sha256` dotyczy całego ZIP-a. Nie dodawaj kodu ani ZIP-a do repozytorium. `macmic.js` odbiera głos z mikrofonu i dźwięk innego komputera w tej samej sieci Wi-Fi, a `mikrofon.html` (`.js`, `.css`) to strona, która go wysyła (WebRTC, `peerjs.js`, MIT). `camera.js` i `camera/` obsługują śledzenie twarzy, `words.js` wykrywa muzykę |
| `apps/voice-dock/` | animacja „jak działa IX Voice Dock” na stronie projektu (w `content.json` wpis `"type":"anim"`); ekrany to klatki z programu stacji i breloka |
| `apps/voice-dock-studio/` | IX Voice Dock: zakładki Edytor, Demo i Montaż (`#edit`, `#demo`, `#build`, `?lang=`). Demo i montaż to oś czasu rysowana z czasu `t`, kroki są w `S`, płyty druku w `PL`, teksty w `SN`. Pokój, drukarka, narzędzia i dłonie są w `world.js` i `hand.bin` (rysowane w kodzie, bez obcych modeli). Siatki stacji bierze z `../voice-dock-3d/model.bin`, ekrany stacji z `../voice-dock/`. Po zmianie `app.js` podnieś `?v=` w `index.html` |
| `apps/voice-dock-3d/` | obudowa IX Voice Dock w 3D: rozstrzel (`E`), przekrój, telefon, światła, dźwięk, testy. `model.bin` to uproszczone siatki do podglądu, nie do druku. Pliki STL bierze z wpisu „Do pobrania” na hasło, gdy wgrany plik nazywa się jak `IX-Voice-Dock-STL.zip`: po wpisaniu hasła każdą część (`STL` w `app.js`, po numerze na początku nazwy) można pobrać osobno |
| `apps/rlcd-soft/` | cztery gry z IX RLCD Soft w jednym pliku (`?gra=1` platformówka, `2` IX HYPERDRIVE, `3` IX OFFROAD EXTREME, `4` rekordy, IX CITY SHIFT 3D z listy, bez parametru wybór gry); powstaje z `firmware/gry/web/buduj.sh` w repozytorium stacji, nie edytować ręcznie |
| `apps/mma-grochow/` | bijatyka MMA Grochów (`?lang=`). Kopia folderu `dist/` z repozytorium gry, nie edytować ręcznie; przy nowej wersji podnieś `?v=` w jej `index.html` |
| `apps/stair-drop/` | gra IX Stair Drop w jednym pliku (`?lang=`): przedmioty spadające ze schodów i tryb wieży. Plik jest budowany, nie edytować ręcznie. Dźwięki są na licencji CC0, lista autorów w grze |
| `apps/ix-docs/` | iX Docs: dokumenty, formularze i edycja PDF (`?lang=`, `?demo=1` od razu z przykładami). Kopia folderu `dist/` z prywatnego repozytorium `ix3d-viewer-dla-dokumentow-pdf` bez `_headers`, nie edytować ręcznie. `schemat.html` to cztery animowane schematy (`?s=1`…`4`). APK jest tylko na hasło: `files/ix-docs-apk-*.ixlock`; nie dodawać tu niezaszyfrowanego APK |
| `apps/heizung/` | IX Obudowy grzejników. Kopia gotowych plików z prywatnego repozytorium `ix-heizung-app` (bez `src/`), nie edytować ręcznie. Przy nowej wersji powtórz różnice kopii: w `index.html` czcionka z `/fonts/` zamiast Google Fonts, w `sw.js` bez `./index.html` na liście plików (serwer go przekierowuje), z czcionkami z `/fonts/` i z czyszczeniem tylko pamięci `ix-obudowy-*` |
| `apps/bikemount/` | IX BikeMount Pro: konfigurator uchwytu na telefon do roweru w jednym pliku (`?lang=`). Geometria, symulacja obciążeń i eksport STL/3MF działają w przeglądarce, bez serwera. Plik jest budowany, nie edytować ręcznie |
| `apps/bikemount/opis.html`, `schemat.html`, `zeichnungen/`, PDF | Dokumentacja IX BikeMount Pro w trzech językach: opis, animowane przekroje (`?lang=`, `?s=1…4`) i sześć arkuszy rysunków. Pliki są generowane, nie edytować ręcznie |
| `apps/ix-3d-frame/` | IX 3D Frame, adres `https://frame.ix-studio.de/` (projekt Cloudflare Pages `ix-3d-frame`, ten sam branch `main`, folder `apps/ix-3d-frame`; w `content.json` pole `dir`): ramka z trzema zdjęciami, pliki do druku i gilotyna IX Cut. Wszystko działa w przeglądarce, tylko po polsku. Zbudowana kopia z prywatnego repozytorium `ix-3d-frame-aplikacja-webowa` (`strona/buduj.mjs`, `strona/opis.py`), nie edytować ręcznie. `opis.html` i PDF to opis i instrukcja w trzech językach. Wersja offline jest tylko na hasło: `files/ix3dframe-*.ixlock` |
| `apps/cyberdeck-x07/` | obudowa CyberDeck X07 w 3D z pliku Blendera R06: `model.bin` (siatki, gzip), `drop.json` (klatki symulacji upadku), zakresy ruchów w tabeli `C`, kolejność ruchów w `target()`; `#explode` otwiera model rozsunięty. Bryły STL są w `files/cyberdeck-x07/` |
| `apps/cyberdeck/` | klikane menu IX CyberDeck (`?lang=`, `?folder=games`, `?shot=1` sam ekran); kafelki, teksty i kolory są z kodu programu (`ix_menu_language.cc`), przy nowej wersji trzeba je odświeżyć |
| `apps/touchbar/` | IX Touchbar Studio: `index.html` to okno programu (`window.js`, tłumaczenia `lang.js`) i Touch Bar (`bar.js`) przeniesione z `main.m` 0.9.3, dane przykładowe (`?view=fire`, `?tab=2`, `?style=0` CyberDeck, `1`/`2` Liquid Glass), `schemat.html` to cztery animowane schematy (`?s=1`…`4`). Program jest w `files/ix-touchbar-studio-WERSJA.zip`, kodu źródłowego tu nie ma |
| `apps/ix-call/` | strona iX Call 0.7.5: animacja, ekrany aplikacji na Maca, schematy, symulator klawiszy, instrukcja. Trzy paczki są tylko jako `files/ix-call-*.ixlock` na hasło, ich adresy są w `assets/lock.js` i w `content.json` (pole `hint` to własny tekst w oknie hasła). Nie dodawać tu niezaszyfrowanych plików APK i ZIP ani kodu źródłowego |
| `projekt/`, `pl/`, `en/`, `media/og/`, `sitemap.xml` | osobne strony projektów dla Google i podglądów linków. Tworzy je `tools/seiten.py` z `content.json`, po każdym zapisie w panelu robi to Cloudflare przy wdrożeniu (polecenie budowania w projekcie Pages `ix-studio`; gdy skrypt się nie uda, zostają pliki z repozytorium). GitHub (`.github/workflows/seiten.yml`) zapisuje je też w repozytorium, ale od stycznia 2027 nie startuje przez blokadę rozliczeń konta. Nie edytować ręcznie. Skrypt dopisuje też podgląd linku w `apps/*/index.html` między znacznikami `ix-share`. Które pliki do pobrania należą do projektu, mówi tabela `FILES` w skrypcie |
| `seiten.css`, `seiten.js`, `404.html`, `robots.txt` | wygląd i licznik stron projektów, strona błędu, wskazówka dla wyszukiwarek. Po zmianie CSS lub JS podnieś `CSSV` w `tools/seiten.py` |
| `media/`, `files/` | zdjęcia i filmy, pliki do pobrania |

## ESP Flasher: katalog gotowych programów
Lista jest w `apps/esp-flasher/firmware/index.json`, własne pliki `.bin` w tym samym folderze. Najprostszy wpis:
```json
{"id":"nazwa","cat":["cam"],"name":"Nazwa programu","version":"1.0","by":"IX AI Software","builds":[
  {"chipFamily":"ESP32-S3","parts":[{"path":"ix/program.bin","offset":0}]}
]}
```
- `cat`: `core`, `rlcd`, `cam`, `lcd`, `led`, `home`, `radio`, `test`. Pierwsza decyduje o ikonie, inną ustawia `icon` (`clock`, `media`, `games`, `lock`).
- `img`: podgląd ekranu z folderu `firmware/`, może być w językach. `link` zamiast `builds`: program na hasło (bezpłatne, na prośbę), przycisk prowadzi do strony (IX Voice Dock).
- Adresy: `index.html?cat=rlcd` pokazuje jeden rodzaj, `index.html?fw=ix-clock` od razu wybiera program.
- IX Clock, IX Media i IX Games to pakiety z programu stacji: `ix-smartdesk`, gałąź `firmware`, `firmware/tools/pakiety.sh`. Podglądy `ix/ix-*-{de,pl,en}.png` rysuje test `tools/host/pakiety.c`.
- `path`: plik z folderu `firmware/` albo pełny adres `https://…`. `offset` to liczba dziesiętna (0x10000 = 65536).
- `text`, `boards`, `after` (co dalej po wgraniu) i `name` mogą być w językach: `{"de":"…","pl":"…","en":"…"}`.
- `psram` w `builds`: 8 albo 2 (MB), gdy ten sam układ ma osobne pliki dla różnej pamięci PSRAM.
- `variants`: `[{"name":"Płytka","builds":[…]}]`, gdy każda płytka ma inny plik.
- Kod programów IX nie jest publiczny. Leży w prywatnym repozytorium `ix-smartdesk`, gałąź `firmware`, folder `esp-flasher/`. Tutaj są tylko gotowe pliki `.bin` w `firmware/ix/`. Nie dodawaj tu kodu ani linków do niego. `LICENSE-LovyanGFX.txt` (IX Ekran) i `LICENSE-IX-RLCD.txt` (IX Clock, Media, Games) muszą zostać obok plików.
- IX Core (`firmware/core/`): bazowy program do wgrywania przez Wi-Fi, jeden plik na układ. Buduje go `esp-flasher/ix-core/wydanie.sh` w `ix-smartdesk`, gałąź `firmware`. `LICENSE-IX-Core.txt` musi zostać obok plików. `smooth` w `index.json` wygładza podgląd (zrzut strony zamiast ekranu z pikselami).
- IX CyberDeck (`firmware/cyberdeck/`): pięć plików z `build/` projektu, adresy z `flash_args`. Ten sam program jako jeden obraz jest w `files/ix-cyberdeck-WERSJA.zip`. `LICENSE-xiaozhi-esp32.txt` musi zostać obok plików.
- Tasmota, Meshtastic, rejestrator wideo i demo LilyGO są pobierane od autorów z przypiętej wersji. Nową wersję wpisuje się w `index.json`. WLED (EUPL-1.2) leży w `firmware/wled/`.

## ESP Flasher: płytki, moduły i laboratorium
Strona `apps/esp-flasher/lab.html`, dane i kod w `apps/esp-flasher/lab/`.
- `boards.js`: układy i płytki (piny lewego i prawego rzędu, zajęte piny, prąd stabilizatora). `modules.js`: moduły (napięcie, prąd, adres I2C, piny, biblioteka, kod).
- `engine.js`: dobór pinów, test zgodności, naprawa i generator kodu. `texts.js`: teksty w trzech językach. `ui.js`: ekrany i symulacja.
- `waveshare.js`: lista wszystkich płytek Waveshare z docs.waveshare.com. Pole `lab` łączy wpis z płytką w `boards.js`. `modules2.js`: druga część modułów, `art.js` i `screens.js`: rysunki modułów, płytek i ekranów.
- Pole `ob` w `boards.js` to układy I2C wlutowane na płytce, `conn:1` oznacza piny ułożone według numerów, bo producent nie podaje kolejności.
- Nowy moduł to jeden wpis w `modules.js`. Rysunek dodaje się w `art.js` pod tym samym `id`. Pole `c` zawiera fragmenty kodu, które trafiają do szkicu Arduino.

Serwer każe przeglądarkom trzymać pliki `.js` i `.css` przez 4 godziny. Po każdej zmianie takiego pliku podnieś numer `?v=` tam, gdzie jest wczytywany (`index.html`, `apps/touchbar/index.html`), inaczej stali goście zobaczą nową stronę ze starym skryptem.

Podgląd lokalny: `python3 -m http.server`, potem `http://localhost:8000`.
