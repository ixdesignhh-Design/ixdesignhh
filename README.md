# IX Design Hamburg – strona

Strona statyczna na GitHub Pages, w stylu IX Design System (`ix-ui.css` i `ix-ui.js` bez zmian).

## Dodawanie zdjęć, filmów, aplikacji i plików
Otwórz `admin.html` na stronie (link „Panel” na dole). Przy pierwszym użyciu wklej klucz GitHub z dostępem **tylko** do tego repozytorium (Contents: Read and write). Panel pokazuje, jak go zrobić.

- **Projekty**: nazwa, opis, cechy, status, zdjęcia, filmy i linki. Każdy projekt ma własną stronę, a jego zdjęcia trafiają też do galerii.
- **Galeria**: pojedyncze zdjęcia i filmy bez projektu, z telefonu albo link z YouTube, Instagrama lub TikToka. Zdjęcia są zmniejszane, a dane o miejscu zrobienia usuwane.
- **Aplikacje**: nazwa i adres aplikacji działającej w przeglądarce, albo plik z „Do pobrania” (np. APK na Androida).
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
| `robot.js` | ekran „Robot X na żywo”; nowy model wstawia `python3 tools/robot-model.py PLIK.html` |
| `hero.js` | Robot X na stronie głównej: oczy, dymek, lista pokazywanych projektów (`FEAT`) |
| `frame.js` | ramka telefonu dla zrzutów ekranu; kilka naraz z okładką: `node tools/app-shots.js NAZWA zrzut1.png zrzut2.png` |
| `shared.js` | wspólne funkcje strony i panelu |
| `admin.html`, `admin.js`, `admin.css` | panel |
| `apps/` | zbudowane aplikacje: Klipper HMI, IX Analyzer, Mercury |
| `media/`, `files/` | zdjęcia i filmy, pliki do pobrania |

Podgląd lokalny: `python3 -m http.server`, potem `http://localhost:8000`.
