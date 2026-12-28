const admin = require('firebase-admin');

const API_URL = "https://script.google.com/macros/s/AKfycbxZJ7puqcpxna88EEC1AAhPMXAE1r_em3ip_e7OZ9hGT-YjZofifchxheEl05KcbsEL/exec";

if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
  console.error("FEHLER: Secret FIREBASE_SERVICE_ACCOUNT fehlt!");
  process.exit(1);
}

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

async function run() {
  const termin = process.env.TERMIN || "";
  const offenRaw = process.env.OFFEN || "";
  const offenSet = new Set(
    offenRaw.split(",").map(s => s.trim().toLowerCase()).filter(Boolean)
  );

  // Tokens aus deinem Google Sheet laden
  const res = await fetch(`${API_URL}?action=getPushTokens&_t=${Date.now()}`);
  const tokensData = await res.json();

  if (!Array.isArray(tokensData) || tokensData.length === 0) {
    console.log("Keine Push-Tokens im Sheet 'PushTokens' gefunden.");
    return;
  }

  // Wenn "offen" übergeben wurde, nur an diese Personen senden; sonst an alle
  const recipientTokens = [];
  for (const entry of tokensData) {
    const token = (entry.token || "").trim();
    const name = (entry.name || "").trim().toLowerCase();
    if (!token) continue;

    if (offenSet.size === 0 || offenSet.has(name)) {
      recipientTokens.push(token);
      console.log(`🔔 Empfänger: ${entry.name || "Unbekannt"}`);
    } else {
      console.log(`⏭️ Überspringe: ${entry.name} (hat bereits abgestimmt)`);
    }
  }

  if (recipientTokens.length === 0) {
    console.log("Keine passenden Empfänger-Tokens gefunden.");
    return;
  }

  const title = termin
    ? `📅 PR-Termin ${termin} – Rückmeldung offen`
    : "📅 PR-Planung – Erinnerung";
  const body = offenRaw
    ? `Es fehlt noch die Rückmeldung von: ${offenRaw}. Bitte in der App eintragen.`
    : "Bitte tragt eure Verfügbarkeit in der PR-Planungs-App ein.";

  const response = await admin.messaging().sendEachForMulticast({
    notification: { title, body },
    tokens: recipientTokens
  });

  console.log(`Ergebnis: ${response.successCount} erfolgreich, ${response.failureCount} fehlgeschlagen.`);
}

run().catch(err => {
  console.error("Ausführungsfehler:", err);
  process.exit(1);
});