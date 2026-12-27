# Stadt-Land-Fluss Trainer

Ein browserbasierter MVP-Trainer nach dem Konzept „Duolingo für Stadt-Land-Fluss“.
Die App trainiert schnelle Begriffsfunde mit Buchstaben-Challenges, Kategorien, Timer,
Auswertung und einer einfachen Schwächenanalyse.

## MVP starten

Die Anwendung benötigt keine Installation von Abhängigkeiten:

```powershell
python -m http.server 8080
```

Danach `http://localhost:8080` öffnen.

## Enthaltene MVP-Funktionen

- Buchstaben-Challenge mit 60-Sekunden-Timer
- Stadt, Land, Fluss, Beruf, Tier und Pflanze
- Umschaltbarer Trainingsmodus mit Auswahl von Buchstabe und Kategorie sowie bis zu 20 Beispielen
- Lokaler Trainingswortschatz aus `Stadt_Land_Fluss_A-Z.txt`; seltene Kombinationen zeigen alle vorhandenen Beispiele
- Wissenschaftliche Namen sind mit `*` markiert
- Automatische lokale Antwortauswertung
- Punkte- und Wortschatzanzeige
- Trainingskarten für typische Schwächenbereiche
- Hell-/Dunkelmodus
- Responsives Layout für Desktop und Smartphone
