# Ereignisse & Venn-Diagramme – Folien-Methode

Interaktive Lernseite für den Stochastikunterricht. Die SuS sehen, wie Ereignisse und ihre Verknüpfungen im Venn-Diagramm dargestellt werden.

Die Darstellung folgt der **Folien-Methode**: Jedes Ereignis wird auf einer eigenen „Folie“ schraffiert (Folie 1 blau, Folie 2 orange). Die Folien werden übereinandergelegt, danach wird das Ergebnis grün markiert und die korrekte Schreibweise angezeigt.

## Funktionen

Die Seite zeigt drei Venn-Diagramme gleichzeitig nebeneinander:

1. **Einzelnes Ereignis:** A, B, Ā, B̄ sowie die Gegenereignisse von Ā und B̄ (doppelte Verneinung).
2. **Verknüpfung zweier Ereignisse:** frei wählbar über drei Auswahlmenüs: 1. Ereignis (A, Ā, B, B̄), Verknüpfung (∩, ∪, \\) und 2. Ereignis.
3. **Gegenereignis der ganzen Verknüpfung:** wie 2., aber mit Querstrich über dem gesamten Ausdruck (Verknüpfung ∩ oder ∪). Zuerst wird das Zwischenergebnis gezeigt, danach das Gegenereignis, jeweils mit der De-Morgan-Umformung.

Jedes Diagramm hat eine eigene Steuerung:

| Schaltfläche | Funktion |
|---|---|
| ◀ / Weiter ▶ | Schrittweise vor und zurück |
| ▶▶ | Animation automatisch abspielen |
| ↺ | Von vorn beginnen |
| ⓘ Erklärung | Schreibweise (mit gleichwertigen Schreibweisen), Formulierung im Beispiel, Ergebnismenge und Tipp |

Als Beispiel dient ein einmaliger **Würfelwurf** mit
Ω = { 1; 2; 3; 4; 5; 6 }, A: „Die Augenzahl ist gerade.“ und B: „Die Augenzahl ist größer als 3.“
Die Ergebnisse stehen direkt in den Bereichen des Diagramms.

### Ansichten

- **Übersicht** (Standard): alle drei Diagramme nebeneinander, ohne Scrollen auf iPad (quer und hochkant) und Laptop.
- **Ausführliche Ansicht:** die drei Abschnitte groß untereinander. Umschalten über die Schaltfläche oben rechts.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Aufbau der Seite |
| `style.css` | Gestaltung, inkl. Übersichts-Ansicht |
| `script.js` | Logik: Venn-Diagramme (SVG), Folien-Animation, Schreibweisen |

Die Seite braucht keine externen Bibliotheken und kein Internet.

## Benutzung

**Lokal:** Alle Dateien in einen Ordner legen und `index.html` im Browser öffnen.

**Über GitHub Pages:**

1. Neues Repository anlegen und die vier Dateien hochladen.
2. Im Repository unter **Settings → Pages** bei „Branch“ `main` und `/ (root)` auswählen und speichern.
3. Nach kurzer Zeit ist die Seite unter `https://<benutzername>.github.io/<repository>/` erreichbar. Den Link können die SuS auch auf dem iPad öffnen.

## Lizenz

Frei verwendbar für den Unterricht.
