# Musikplattform – zwei Node.js-/Express-Microservices

Das Projekt besteht aus genau zwei getrennten Microservices:

- `bands-service`: Bands erfassen und alle Bands anzeigen.
- `albums-service`: Alben erfassen und alle Alben anzeigen. Vor dem Speichern prüft dieser Service die Band über den HTTP-Endpoint des Bands-Service.

Beide Services besitzen eine eigene SQLite-Datenbank. Der Albums-Service liest niemals direkt aus der Bands-Datenbank.

## Wichtig: ZIP korrekt entpacken

Entpacke den ZIP-Inhalt im Hauptordner eures Gruppenprojekts, also dort, wo der Ordner `Code` liegen soll. Wenn Windows fragt, ob der vorhandene Ordner `Code` ersetzt bzw. Dateien überschrieben werden sollen, bestätige das. Achte darauf, dass am Schluss diese Struktur besteht:

```text
M324-Gruppe3/
└── Code/
    ├── bands-service/
    └── albums-service/
```

Es darf nicht versehentlich `Code/Code/bands-service` entstehen.

## Voraussetzungen

- Node.js 20 oder neuer
- npm

## Installation

Öffne ein Terminal im Ordner `Code/bands-service` und führe aus:

```bash
npm install
```

Öffne ein zweites Terminal im Ordner `Code/albums-service` und führe dort ebenfalls aus:

```bash
npm install
```

Die Installation muss für beide Services separat erfolgen.

## Starten

Lasse beide Terminals geöffnet.

**Terminal 1 – Bands-Service:**

```bash
cd Code/bands-service
npm start
```

**Terminal 2 – Albums-Service:**

```bash
cd Code/albums-service
npm start
```

Wenn du bereits im Ordner `Code/bands-service` bzw. `Code/albums-service` bist, genügt jeweils `npm start`.

Nach dem Start sollten die Terminals Folgendes melden:

```text
Bands-Service läuft auf http://localhost:3001
Albums-Service läuft auf http://localhost:3002
```

## Benutzeroberflächen und API

- Bands-Verwaltung: http://localhost:3001
- Alben-Verwaltung: http://localhost:3002
- Bands-API: http://localhost:3001/bands
- Alben-API: http://localhost:3002/albums

Die Startseiten `/` liefern die jeweilige `public/index.html` ausdrücklich aus. Der Bands-Service erlaubt ausserdem den Browserzugriff der Alben-Oberfläche auf den Bands-Endpoint (CORS für localhost:3002).

## Funktion

### Bands-Service

`POST /bands` erfasst eine Band mit Name, Genre, Gründungsdatum, Anzahl Bandmitglieder und optionalem Auflösungsdatum. Die ID wird automatisch erzeugt. Ohne Auflösungsdatum wird `NULL` gespeichert und der Status als `aktiv` angezeigt.

`GET /bands` liefert die erfassten Bands mit allen Feldern und Status zurück. Die Liste ist paginiert (`page`, `limit`; Standardwerte 1 und 50, maximal 100). Bei leerem Bestand wird eine Meldung zurückgegeben.

### Albums-Service

`POST /albums` erfasst Veröffentlichungsdatum, Titel, Band-ID, Label und Verkaufspreis. Der Service ruft zur Validierung der Band den Endpoint `GET /bands` des Bands-Service auf. Eine unbekannte Band oder ein nicht erreichbarer Bands-Service führt zu einer verständlichen Fehlermeldung.

`GET /albums` liefert die erfassten Alben inklusive Bandname, Datum, Label und Preis zurück. Auch diese Liste ist paginiert.

## Datenbanken

Die Datenbanken werden beim ersten Start automatisch erstellt:

- `bands-service/data/bands.sqlite`
- `albums-service/data/albums.sqlite`

## Tests

In jedem Service separat im jeweiligen Terminal:

```bash
npm test
```

Der Integrationstest im Albums-Service prüft die Kommunikation mit dem Bands-Service über HTTP.

## Beispiel für eine Band (API)

`POST http://localhost:3001/bands`

```json
{
  "name": "Ghost DX",
  "genre": "Nu Metal",
  "foundingDate": "2021-05-15",
  "memberCount": 5,
  "dissolutionDate": null
}
```

## Beispiel für ein Album (API)

`POST http://localhost:3002/albums`

```json
{
  "releaseDate": "2024-06-21",
  "title": "School Rocks",
  "bandId": "ID-EINER-BESTEHENDEN-BAND",
  "label": "Zurich Musics AG",
  "price": 19.9
}
```

Datumsformat der API: `YYYY-MM-DD`. In den Weboberflächen können die Daten über Datumseingabefelder gewählt werden.
