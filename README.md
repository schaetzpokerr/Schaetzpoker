# Spieleabend

Sammlung von Partyspielen fürs Handy. `index.html` ist die Startseite, `schaetzpoker.html` das erste Spiel.

## Schätz-Poker

Partyspiel aus Schätzfragen und Poker, direkt im Browser. Es geht nur um Spiel-Coins, nicht um echtes Geld.

- **Ein Handy:** Ein Gerät wird herumgereicht.
- **Eigene Handys:** Einer eröffnet eine Runde, die anderen treten per QR-Code, Link oder Code bei.

## Einrichtung

1. In Firebase eine Realtime Database anlegen und den Inhalt von `datenbank-regeln.json` als Regeln eintragen.
2. Die Adresse der Datenbank in `config.js` eintragen.

## Verwendete Bibliotheken

- Firebase JavaScript SDK (Google, Apache-2.0)
- qrcode-generator (Kazuhiko Arase, MIT)
- Schrift Titan One (Rodrigo Fuenzalida, SIL Open Font License)
