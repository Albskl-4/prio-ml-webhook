const express = require("express");
const Sentiment = require("sentiment");

const app = express();
app.use(express.json());

const sentiment = new Sentiment();

// Health check for Render
app.get("/", (req, res) => res.send("OK"));

app.post("/webhook", (req, res) => {
  const qr = req.body?.queryResult || {};
  const userText = qr.queryText || "";
  const lang = qr.languageCode || "sv";

  const score = sentiment.analyze(userText).score;

  const empathetic = lang.startsWith("en")
    ? "I understand this is frustrating."
    : "Jag förstår att det här är frustrerande.";

  const neutral = lang.startsWith("en") ? "Got it." : "Okej.";

  const hasFrustrationSignals =
  score < 0 ||
  /!{2,}/.test(userText) || // "!!" eller mer
   /(funka inte|fungerar inte|funkar inte|fel|problem|frustrerad|arg|tokig|hatar)/i.test(userText);

const opener = hasFrustrationSignals ? empathetic : neutral;

  const fulfillmentText = lang.startsWith("en")
    ? `${opener} Please tell me which PRIO area this relates to (login, access, invoices/approval, purchasing) and what error you see (no sensitive info).`
    : `${opener} Säg gärna vilken del av PRIO det gäller (inloggning, behörighet, fakturor/attest, inköp) och vilket fel du ser (inga känsliga uppgifter).`;

  return res.json({ fulfillmentText });
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log("Listening on", port));