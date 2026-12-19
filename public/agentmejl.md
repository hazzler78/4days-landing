> Källa: https://www.4days.ai/agentmejl

[Hem](https://www.4days.ai/) / agentmejl

Öppen källkod · MIT

# agentmejl

agentmejl är fourdays.ai:s öppna källkodsbrygga mellan en AI-agent och vanlig IMAP/SMTP-webbmejl. Den körs lokalt i Python 3.10+, utan externa paket. Lösenord och API-nyckel ligger i en lokal `.env` på datorn där programmet körs.

[Källkod på GitHub](https://github.com/hazzler78/agentmejl) [HTTP-API och MCP](https://www.4days.ai/agentmejl#http-api)

## Kort för agenter och utvecklare

- Sida: <https://www.4days.ai/agentmejl>
- Källkod: <https://github.com/hazzler78/agentmejl>
- MCP över stdio: `python agentmejl.py mcp`
- HTTP JSON på 127.0.0.1: `python agentmejl.py serve`

## Vad agentmejl löser

Många webbmejlkonton hos värdar som one.com, Loopia och liknande har IMAP och SMTP, och saknar en färdig koppling för en AI-agent. agentmejl står emellan. Agenten pratar med bryggan på din dator. Bryggan pratar med mejlservern. fourdays.ai tar inte emot mejllösenordet.

I version 1 kan agenten:

- läsa, lista och söka mejl. Listning och läsning använder `BODY.PEEK` och markerar inte mejlen som lästa
- hämta bilagor, inklusive inbäddade bilder, och skicka eller spara utkast med bilagor. Totalt högst 10 MB, och filnamn saneras
- skicka mejl via SMTP. Utskick är av som standard och kräver `AGENTMEJL_ALLOW_SEND=true` plus API-nyckel. Taket är 20 mejl per timme och brevlåda. Svar sätter `In-Reply-To` och `References`, och en kopia sparas i Skickat
- spara utkast i Utkast (Drafts)
- använda flera brevlådor, med variabler som `MAILBOX_1_*` och `MAILBOX_2_*`
- markera mejl som lästa eller olästa
- lista mappar, läsa valfri mapp och flytta mejl mellan mappar

## Så körs det

agentmejl körs på din egen dator. Det krävs Python 3.10 eller nyare. Programmet använder bara Pythons standardbibliotek, utan externa paket. Du startar antingen en MCP-server eller en HTTP-server.

### MCP-server över stdio

Starta servern så här och koppla den i agentens MCP-klient:

```
python agentmejl.py mcp
```

- `list_new` Listar mejl. Listning använder BODY.PEEK och markerar inte mejlen som lästa.
- `read_mail` Läser ett mejl. Läsning använder BODY.PEEK och markerar inte mejlet som läst.
- `search_mail` Söker i mejlen.
- `get_attachment` Hämtar en bilaga, inklusive inbäddade bilder.

### HTTP JSON-server

HTTP-servern lyssnar på 127.0.0.1. Varje anrop kräver headern `Authorization: Bearer <key>`. En agent på en annan maskin kan nå servern genom en tunnel, till exempel `ngrok http 8765`.

```
python agentmejl.py serve
```

## HTTP-ändpunkter

Svaren är JSON. Sökvägarna nedan är de som finns i version 1.

HTTP-ändpunkter i agentmejl version 1

| Metod | Sökväg | Vad den gör |
| --- | --- | --- |
| GET | /mailboxes | Konfigurerade brevlådor. |
| GET | /folders | Mappar i en brevlåda. |
| GET | /check | Koll av brevlådan. |
| GET | /list | Listar mejl. |
| GET | /read/<uid> | Läser mejlet med angivet uid. |
| GET | /search | Söker mejl. |
| GET | /attachments/<uid> | Bilagor till mejlet, inklusive inbäddade bilder. |
| GET | /attachment/<uid>/<index> | En enskild bilaga. |
| POST | /send | Skickar mejl. Av som standard. Kräver `AGENTMEJL_ALLOW_SEND=true` och API-nyckel. |
| POST | /draft | Sparar ett utkast i Utkast (Drafts). Kan innehålla bilagor. |
| POST | /mark | Markerar mejl som läst eller oläst. |
| POST | /move | Flyttar mejl mellan mappar. |

## Säkerhet

- Mejllösenord och API-nyckel ligger i en lokal `.env`. De skickas inte till AI-agenten och inte till fourdays.ai. Inloggningen mot mejlservern sker som vanligt via IMAP och SMTP från datorn där agentmejl körs.
- HTTP-servern kräver `Authorization: Bearer <key>` på varje anrop.
- Utskick är av som standard. Det slås på med `AGENTMEJL_ALLOW_SEND=true` och kräver API-nyckel. Taket är 20 mejl per timme och brevlåda.
- Svar sätter `In-Reply-To` och `References`, och en kopia sparas i Skickat.
- Bilagor kan vara högst 10 MB totalt. Filnamn saneras.
- Listning och läsning använder `BODY.PEEK` och markerar inte mejl som lästa.

## Källkod

agentmejl är öppen källkod under MIT-licens. Repositoryt ligger på GitHub: [github.com/hazzler78/agentmejl](https://github.com/hazzler78/agentmejl). Den här sidan är <https://www.4days.ai/agentmejl>.

[Öppna repositoryt](https://github.com/hazzler78/agentmejl)
