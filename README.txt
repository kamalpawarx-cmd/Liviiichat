NEONANON 3.0 — MOBILE UI REDESIGN

This redesign follows the supplied ChatiX screenshots' mobile layout: compact top bar, purple accent palette, prominent random-connect screen, profile page, people/topic discovery, chats, rooms, and fixed bottom navigation.

Included:
- Nickname profile and self-selected age band
- 1-on-1 text matching within the same age band
- Next / Leave / Report / Block controls
- Five topic rooms and real-time room messages
- Mobile-first responsive UI
- Basic server-side message filtering and rate limiting

Run:
1. Install Node.js 18+
2. Run `npm install`
3. Run `npm start`
4. Open http://localhost:3000

Deploy as one Node web service, not static Netlify hosting. Example Render settings:
Build: npm install
Start: npm start

IMPORTANT: This is a prototype, not production-ready. Age bands are self-selected and not verified. Reports and blocks are held in memory only and are lost when the server restarts. There is no persistent moderation dashboard, abuse-response team, or robust age assurance. Do not open unrestricted public matching until safeguards, persistent reporting/blocking, human moderation, privacy review and an incident response process are implemented. Public profile browsing, adult rooms and voice chat are intentionally not included.
