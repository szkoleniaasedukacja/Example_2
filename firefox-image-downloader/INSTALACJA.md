# Instalacja w Firefox 153 (tryb deweloperski)

## Wymagania

- Mozilla Firefox **109+** (w tym **153.0.1**), Manifest V3 dla rozszerzeń.

## Kroki

1. Otwórz **`about:debugging`** w pasku adresu.
2. W lewym menu wybierz **„Ten Firefox”** (This Firefox).
3. Kliknij **„Załaduj tymczasowe rozszerzenie…”** (Load Temporary Add-on…).
4. Wskaż plik **`manifest.json`** z folderu `firefox-image-downloader` (nie sam folder — wybierz manifest).
5. Ikona rozszerzenia pojawi się na pasku narzędzi (ew. przypnij ją z menu puzzla).

## Użycie

1. Wejdź na stronę ze zdjęciami (np. galeria).
2. Kliknij ikonę rozszerzenia — otworzy się popup ze skanem tagów `<img>`.
3. Zaznacz checkboxy przy miniaturach (lub „Zaznacz wszystkie”).
4. Kliknij **„Pobierz zaznaczone”** — pliki trafią do domyślnego folderu pobierań Firefoksa.

## Uwaga o tymczasowym ładowaniu

Rozszerzenie znika po zamknięciu Firefoksa. Po restarcie powtórz krok 4.

## Uprawnienia (manifest)

| Uprawnienie   | Po co |
|---------------|--------|
| `activeTab`   | Dostęp do aktywnej karty dopiero po kliknięciu ikony (bez stałego dostępu do wszystkich kart). |
| `scripting`   | Jednorazowe wstrzyknięcie skryptu skanującego DOM na bieżącej stronie. |
| `downloads`   | Zapis wybranych URL-i na dysk przez `browser.downloads`. |

Nie używamy `tabs` — przy wywołaniu z popupu wystarczy `activeTab` + `tabs.query` dla bieżącej karty.

## Ograniczenie MVP

Wykrywane są wyłącznie obrazy w tagach **`<img>`** (z obsługą `srcset` dla wyższej rozdzielczości). Obrazy z **CSS `background-image`** nie są skanowane.
