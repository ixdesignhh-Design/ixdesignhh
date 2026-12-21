# IX Design Hamburg – strona

Strona statyczna na GitHub Pages, w stylu IX Design System (`ix-ui.css` i `ix-ui.js` bez zmian).

## Dodawanie zdjęć, filmów, aplikacji i plików
Otwórz `admin.html` na stronie (link „Panel” na dole). Przy pierwszym użyciu wklej klucz GitHub z dostępem **tylko** do tego repozytorium (Contents: Read and write). Panel pokazuje, jak go zrobić.

- **Galeria**: zdjęcia i filmy z telefonu albo link z YouTube, Instagrama lub TikToka. Zdjęcia są zmniejszane, a dane o miejscu zrobienia usuwane.
- **Aplikacje**: nazwa i adres aplikacji działającej w przeglądarce.
- **Do pobrania**: plik do 50 MB albo link, z wyborem systemu.
- **Kontakt**: adres e-mail pokazywany na stronie.

Każdy zapis to commit na `main`. Zmiana jest widoczna po około minucie.

## Pliki
| Plik | Co zawiera |
|---|---|
| `index.html`, `site.css`, `site.js` | strona |
| `texts.js` | teksty DE / PL / EN, usługi, lista produktów |
| `data/content.json` | galeria, aplikacje, pliki do pobrania, e-mail |
| `fx.js` | wibracje |
| `shared.js` | wspólne funkcje strony i panelu |
| `admin.html`, `admin.js`, `admin.css` | panel |
| `media/`, `files/` | zdjęcia i filmy, pliki do pobrania |

Podgląd lokalny: `python3 -m http.server`, potem `http://localhost:8000`.
