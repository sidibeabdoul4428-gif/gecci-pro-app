require("dotenv").config({ quiet: true });
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { pool } = require("./db");

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));

const JWT_SECRET = process.env.JWT_SECRET || "gecci-pro-secret-pilote-2026";
const PORT = process.env.PORT || 4000;

const FORMULES = {
  ESSENTIEL: { ouverture: 200000, abonnement: 20000, quotaCert: 10, hcQuota: 1500 },
  CROISSANCE: { ouverture: 350000, abonnement: 50000, quotaCert: 40, hcQuota: 1000 },
  PARTENAIRE: { ouverture: 600000, abonnement: 120000, quotaCert: Infinity, hcQuota: 0 },
};

/* ---------- Helpers ---------- */
async function nextSeq(client, key) {
  const r = await client.query(
    `INSERT INTO compteurs (cle, valeur) VALUES ($1, 1)
     ON CONFLICT (cle) DO UPDATE SET valeur = compteurs.valeur + 1
     RETURNING valeur`,
    [key]
  );
  return r.rows[0].valeur;
}

async function logAudit(client, acteur, action, cible) {
  await client.query(`INSERT INTO audit_log (acteur, action, cible) VALUES ($1,$2,$3)`, [acteur, action, cible]);
}

function auth(requiredRoles) {
  return (req, res, next) => {
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Authentification requise." });
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.user = payload;
      if (requiredRoles && !requiredRoles.includes(payload.role)) {
        return res.status(403).json({ error: "Accès refusé pour ce rôle (RBAC — Annexe F.8)." });
      }
      next();
    } catch (e) {
      return res.status(401).json({ error: "Token invalide ou expiré." });
    }
  };
}

// Scope query to own client for role "pme"
function scopeClientId(req) {
  return req.user.role === "pme" ? req.user.clientId : null;
}

/* ============================================================
   AUTH
   ============================================================ */
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const r = await pool.query(`SELECT * FROM utilisateurs WHERE email = $1`, [email]);
  const u = r.rows[0];
  if (!u || !(await bcrypt.compare(password, u.password_hash))) {
    return res.status(401).json({ error: "Identifiants incorrects." });
  }
  const token = jwt.sign({ id: u.id, nom: u.nom, role: u.role, clientId: u.client_id }, JWT_SECRET, { expiresIn: "12h" });
  res.json({ token, user: { id: u.id, nom: u.nom, role: u.role, clientId: u.client_id, email: u.email } });
});

app.get("/api/me", auth(), async (req, res) => res.json(req.user));

/* ============================================================
   ZONES REGLEMENTEES (moteur géospatial PostGIS — Annexe F.5)
   ============================================================ */
app.get("/api/zones", auth(), async (req, res) => {
  const r = await pool.query(
    `SELECT id, nom, type, statut, source, maj, ST_AsGeoJSON(geom) as geojson FROM zones_reglementees WHERE actif = true ORDER BY id`
  );
  res.json(r.rows);
});

app.get("/api/zones/version", auth(), async (req, res) => {
  const r = await pool.query(`SELECT COALESCE(MAX(maj), CURRENT_DATE) as version FROM zones_reglementees`);
  res.json({ version: r.rows[0].version });
});

app.post("/api/zones", auth(["admin"]), async (req, res) => {
  const { nom, type, statut, source, geojson } = req.body;
  const r = await pool.query(
    `INSERT INTO zones_reglementees (nom, type, statut, source, geom) VALUES ($1,$2,$3,$4, ST_SetSRID(ST_GeomFromGeoJSON($5),4326)) RETURNING id`,
    [nom, type, statut, source, JSON.stringify(geojson)]
  );
  await logAudit(pool, req.user.nom, `Nouvelle zone réglementée ajoutée à la cartographie`, nom);
  res.json({ id: r.rows[0].id });
});

// Vérification ponctuelle d'un point GPS (utilisée aussi en interne par POST /api/arbres)
async function verifierZoneSQL(lat, lon) {
  const r = await pool.query(
    `SELECT id, nom, type, statut, source
     FROM zones_reglementees
     WHERE actif = true AND ST_Contains(geom, ST_SetSRID(ST_MakePoint($1,$2),4326))
     LIMIT 1`,
    [lon, lat]
  );
  if (r.rows[0]) {
    const z = r.rows[0];
    const motifs = {
      "interdit": `Point situé dans le périmètre « ${z.nom} » (${z.type}, source ${z.source}). Blocage automatique — autorisation spéciale ${z.source} requise avant toute coupe.`,
      "interdit-absolu": `Point situé en « ${z.nom} » (${z.type}). Interdiction ABSOLUE et non contournable — tentative journalisée.`,
      "interdit-temp": `Point situé dans « ${z.nom} » (${z.type}) — interdiction temporaire selon arrêté en vigueur.`,
      "restreint": `Point situé en « ${z.nom} » (${z.type}). Coupe autorisée sous restrictions renforcées (quotas/essences).`,
      "interdit-convention": `Point situé en « ${z.nom} » (${z.type}). Interdit sauf convention spécifique avec ${z.source}.`,
    };
    const statutFinal = z.statut === "restreint" ? "restreint" : "interdit";
    return { statut: statutFinal, motif: motifs[z.statut], zone: z.nom };
  }
  const dansCI = lat >= 4.0 && lat <= 10.8 && lon >= -8.6 && lon <= -2.4;
  if (!dansCI) return { statut: "hors-zone", motif: "Coordonnées hors du périmètre de démonstration (Côte d'Ivoire).", zone: null };
  return { statut: "autorisable", motif: "Point situé en domaine rural coutumier. Coupe autorisable sous réserve de la déclaration sous-préfectorale et de l'accord foncier signé (Manuel §3).", zone: null };
}

app.post("/api/zones/verifier", auth(), async (req, res) => {
  const { lat, lon } = req.body;
  const r = await verifierZoneSQL(parseFloat(lat), parseFloat(lon));
  res.json(r);
});

/* ============================================================
   CLIENTS (PME)
   ============================================================ */
app.get("/api/clients", auth(), async (req, res) => {
  const cid = scopeClientId(req);
  const r = cid
    ? await pool.query(`SELECT * FROM pme_clients WHERE id = $1`, [cid])
    : await pool.query(`SELECT * FROM pme_clients ORDER BY id`);
  res.json(r.rows);
});

app.get("/api/clients/:id", auth(), async (req, res) => {
  const r = await pool.query(`SELECT * FROM pme_clients WHERE id = $1`, [req.params.id]);
  if (!r.rows[0]) return res.status(404).json({ error: "Client introuvable." });
  res.json(r.rows[0]);
});

app.post("/api/clients", auth(["admin", "agent"]), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const b = req.body;
    const regionKey = (b.region || "DEFAULT").slice(0, 4).toUpperCase();
    const seq = await nextSeq(client, `client_${regionKey}`);
    const code = `GEC-CI-PME-CI-${regionKey}-${String(seq).padStart(4, "0")}`;
    const r = await client.query(
      `INSERT INTO pme_clients (code, denomination, representant, piece_identite, rccm, contact, region, departement, sous_prefecture, localisation, formule, date_signature, diagnostic_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, CURRENT_DATE, CURRENT_DATE) RETURNING *`,
      [code, b.denomination, b.representant, b.pieceIdentite, b.rccm || "En cours de régularisation", b.contact, b.region, b.departement, b.sousPrefecture, b.localisation, b.formule || "ESSENTIEL"]
    );
    const newClient = r.rows[0];
    const f = FORMULES[newClient.formule];
    await client.query(
      `INSERT INTO factures (client_id, libelle, montant, echeance, statut) VALUES ($1,$2,$3,CURRENT_DATE,'Payée')`,
      [newClient.id, `Frais d'ouverture de dossier (${newClient.formule})`, f.ouverture]
    );
    await logAudit(client, req.user.nom, `Diagnostic + affiliation réalisés — nouvelle PME (formule ${newClient.formule})`, code);
    await client.query("COMMIT");
    res.json(newClient);
  } catch (e) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: e.message });
  } finally {
    client.release();
  }
});

app.patch("/api/clients/:id", auth(["admin"]), async (req, res) => {
  const { formule, statutConvention } = req.body;
  const fields = [];
  const vals = [];
  let i = 1;
  if (formule) { fields.push(`formule = $${i++}`); vals.push(formule); }
  if (statutConvention) { fields.push(`statut_convention = $${i++}`); vals.push(statutConvention); }
  vals.push(req.params.id);
  const r = await pool.query(`UPDATE pme_clients SET ${fields.join(", ")} WHERE id = $${i} RETURNING *`, vals);
  await logAudit(pool, req.user.nom, `Fiche client modifiée`, r.rows[0].code);
  res.json(r.rows[0]);
});

/* ============================================================
   SITES / PARCELLES (Annexe B)
   ============================================================ */
app.get("/api/sites", auth(), async (req, res) => {
  const cid = scopeClientId(req);
  const clientId = req.query.clientId || cid;
  const r = clientId
    ? await pool.query(`SELECT * FROM sites WHERE client_id = $1 ORDER BY id`, [clientId])
    : await pool.query(`SELECT * FROM sites ORDER BY id`);
  res.json(r.rows);
});

app.get("/api/sites/:id", auth(), async (req, res) => {
  const r = await pool.query(`SELECT * FROM sites WHERE id = $1`, [req.params.id]);
  if (!r.rows[0]) return res.status(404).json({ error: "Site introuvable." });
  res.json(r.rows[0]);
});

app.post("/api/sites", auth(["admin", "agent"]), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const b = req.body;
    const cr = await client.query(`SELECT code FROM pme_clients WHERE id = $1`, [b.clientId]);
    if (!cr.rows[0]) throw new Error("Client introuvable.");
    const countR = await client.query(`SELECT COUNT(*) FROM sites WHERE client_id = $1`, [b.clientId]);
    const idx = parseInt(countR.rows[0].count, 10) + 1;
    const code = `SITE-${cr.rows[0].code}-${String(idx).padStart(2, "0")}`;
    const refAccord = `Accord GEC-CI n° ${code}-ACC du ${new Date().toISOString().slice(0, 10)}`;
    const r = await client.query(
      `INSERT INTO sites (code, client_id, nom, lieu_dit, proprietaire, piece_proprietaire, nature, montant, essences_autorisees, volume_convenu, reboisement, limites, date_accord, ref_accord, declaration_statut)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,CURRENT_DATE,$13,'En préparation') RETURNING *`,
      [code, b.clientId, b.nom, b.lieuDit, b.proprietaire, b.pieceProprietaire, b.nature, b.montant || 0, b.essencesAutorisees, b.volumeConvenu, b.reboisement, b.limites, refAccord]
    );
    await logAudit(client, req.user.nom, `Nouveau site créé + accord de droit de coupe rédigé (Annexe B)`, code);
    await client.query("COMMIT");
    res.json(r.rows[0]);
  } catch (e) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: e.message });
  } finally {
    client.release();
  }
});

/* ============================================================
   ARBRES — capture GPS + moteur de règles (Annexe F.5, Manuel §7.2)
   ============================================================ */
app.get("/api/arbres", auth(), async (req, res) => {
  const cid = scopeClientId(req);
  const { siteId, clientId } = req.query;
  let q = `SELECT * FROM arbres WHERE 1=1`;
  const vals = [];
  if (siteId) { vals.push(siteId); q += ` AND site_id = $${vals.length}`; }
  if (clientId || cid) { vals.push(clientId || cid); q += ` AND client_id = $${vals.length}`; }
  q += ` ORDER BY id`;
  const r = await pool.query(q, vals);
  res.json(r.rows);
});

app.get("/api/arbres/:id", auth(), async (req, res) => {
  const r = await pool.query(`SELECT * FROM arbres WHERE id = $1`, [req.params.id]);
  if (!r.rows[0]) return res.status(404).json({ error: "Arbre introuvable." });
  const hist = await pool.query(`SELECT phase, date FROM phase_historique WHERE arbre_id = $1 ORDER BY id`, [req.params.id]);
  res.json({ ...r.rows[0], historique: hist.rows });
});

app.post("/api/arbres", auth(["admin", "agent", "pme"]), async (req, res) => {
  const client = await pool.connect();
  try {
    const b = req.body;
    const lat = parseFloat(b.lat), lon = parseFloat(b.lon);
    const zoneResult = await verifierZoneSQL(lat, lon);

    if (zoneResult.statut !== "autorisable") {
      await logAudit(pool, req.user.nom, `Tentative de coupe BLOQUÉE (zone ${zoneResult.statut}) — journalisée (Manuel §7.5)`, `Site ${b.siteId} — GPS ${lat},${lon}`);
      return res.status(403).json({ blocked: true, ...zoneResult });
    }

    await client.query("BEGIN");
    const sr = await client.query(`SELECT code, client_id FROM sites WHERE id = $1`, [b.siteId]);
    if (!sr.rows[0]) throw new Error("Site introuvable.");
    const site = sr.rows[0];
    const countR = await client.query(`SELECT COUNT(*) FROM arbres WHERE site_id = $1`, [b.siteId]);
    const idx = parseInt(countR.rows[0].count, 10) + 1;
    const code = `ARB-${site.code}-${String(idx).padStart(3, "0")}`;
    const r = await client.query(
      `INSERT INTO arbres (code, site_id, client_id, essence, lat, lon, geom, phase_index, statut_zone, motif_zone, client_uuid)
       VALUES ($1,$2,$3,$4,$5,$6, ST_SetSRID(ST_MakePoint($10::float8,$11::float8),4326), 1, $7, $8, $9) RETURNING *`,
      [code, b.siteId, site.client_id, b.essence, lat, lon, zoneResult.statut, zoneResult.motif, b.clientUuid || null, lon, lat]
    );
    await client.query(`INSERT INTO phase_historique (arbre_id, phase) VALUES ($1, 1)`, [r.rows[0].id]);
    await logAudit(client, req.user.nom, `Point GPS validé (zone autorisable) — arbre créé, traçabilité horodatée`, code);
    await client.query("COMMIT");
    res.json({ blocked: false, ...zoneResult, arbre: r.rows[0] });
  } catch (e) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: e.message });
  } finally {
    client.release();
  }
});

app.post("/api/arbres/:id/phases/valider", auth(["admin", "agent", "pme"]), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { phaseIndex } = req.body; // index de la phase qu'on vient de valider (0-based)
    const nextIndex = phaseIndex + 1;
    const r = await client.query(`UPDATE arbres SET phase_index = $1 WHERE id = $2 RETURNING *`, [nextIndex, req.params.id]);
    await client.query(`INSERT INTO phase_historique (arbre_id, phase) VALUES ($1,$2)`, [req.params.id, nextIndex]);
    await logAudit(client, req.user.nom, `Phase validée — déverrouillage de la phase suivante (verrouillage séquentiel Manuel §7.5)`, r.rows[0].code);
    await client.query("COMMIT");
    res.json(r.rows[0]);
  } catch (e) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: e.message });
  } finally {
    client.release();
  }
});

app.post("/api/arbres/:id/phases/custom", auth(["admin", "agent"]), async (req, res) => {
  const { titre, categorie, description, conformites } = req.body;
  const r = await pool.query(
    `UPDATE arbres SET phases_custom = phases_custom || $1::jsonb WHERE id = $2 RETURNING *`,
    [JSON.stringify([{ titre, categorie, description, conformites }]), req.params.id]
  );
  await logAudit(pool, req.user.nom, `Phase personnalisée ajoutée au moteur paramétrable (Annexe F.4)`, r.rows[0].code);
  res.json(r.rows[0]);
});

/* ============================================================
   TRANSACTIONS & CERTIFICATS (Annexe C — anti-fraude)
   ============================================================ */
app.post("/api/transactions", auth(["admin", "agent", "pme"]), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { arbreId, acheteur, volume } = req.body;
    const ar = await client.query(`SELECT * FROM arbres WHERE id = $1`, [arbreId]);
    if (!ar.rows[0]) throw new Error("Arbre introuvable.");
    const arbre = ar.rows[0];

    const seq = await nextSeq(client, "certificat");
    const numero = `CERT-${new Date().getFullYear()}-${String(seq).padStart(6, "0")}`;
    const codeTransaction = `TRX-${arbre.code}-VENTE-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`;
    const signature = require("crypto").createHash("sha256").update(`${numero}|${arbre.code}|${codeTransaction}|${JWT_SECRET}`).digest("hex").slice(0, 32);

    await client.query(`UPDATE arbres SET vendu = true, acheteur = $1, volume_vente = $2 WHERE id = $3`, [acheteur, volume, arbreId]);
    const cert = await client.query(
      `INSERT INTO certificats (numero, arbre_id, client_id, code_transaction, volume, acheteur, signature)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [numero, arbreId, arbre.client_id, codeTransaction, volume, acheteur, signature]
    );
    await logAudit(client, req.user.nom, `Transaction enregistrée + certificat d'origine généré (numérotation séquentielle centralisée, Annexe C.4)`, numero);
    await client.query("COMMIT");
    res.json(cert.rows[0]);
  } catch (e) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: e.message });
  } finally {
    client.release();
  }
});

app.get("/api/certificats", auth(), async (req, res) => {
  const cid = scopeClientId(req);
  const r = cid
    ? await pool.query(`SELECT * FROM certificats WHERE client_id = $1 ORDER BY id DESC`, [cid])
    : await pool.query(`SELECT * FROM certificats ORDER BY id DESC`);
  res.json(r.rows);
});

app.get("/api/certificats/:numero/verifier", async (req, res) => {
  // Endpoint PUBLIC (scan QR sans authentification) — Annexe C.5
  const r = await pool.query(
    `SELECT c.numero, c.statut, c.date_emission, c.volume, cl.denomination as exploitant, a.essence, a.code as code_arbre
     FROM certificats c JOIN pme_clients cl ON cl.id = c.client_id JOIN arbres a ON a.id = c.arbre_id
     WHERE c.numero = $1`,
    [req.params.numero]
  );
  if (!r.rows[0]) return res.status(404).json({ error: "Certificat inconnu — vérification manuelle requise (Annexe C.5)." });
  res.json(r.rows[0]);
});

app.post("/api/certificats/:numero/revoquer", auth(["admin"]), async (req, res) => {
  const r = await pool.query(`UPDATE certificats SET statut = 'revoque' WHERE numero = $1 RETURNING *`, [req.params.numero]);
  await logAudit(pool, req.user.nom, `Certificat révoqué par l'administrateur`, req.params.numero);
  res.json(r.rows[0]);
});

/* ============================================================
   FACTURATION
   ============================================================ */
app.get("/api/factures", auth(), async (req, res) => {
  const cid = scopeClientId(req);
  const r = cid
    ? await pool.query(`SELECT * FROM factures WHERE client_id = $1 ORDER BY id`, [cid])
    : await pool.query(`SELECT * FROM factures ORDER BY id`);
  res.json(r.rows);
});

app.post("/api/factures/:id/payer", auth(["admin", "agent"]), async (req, res) => {
  const r = await pool.query(`UPDATE factures SET statut = 'Payée' WHERE id = $1 RETURNING *`, [req.params.id]);
  await logAudit(pool, req.user.nom, `Paiement enregistré (Mobile Money) — reçu généré automatiquement`, r.rows[0].libelle);
  res.json(r.rows[0]);
});

app.post("/api/clients/:id/suspendre", auth(["admin"]), async (req, res) => {
  const cur = await pool.query(`SELECT statut_convention, code FROM pme_clients WHERE id = $1`, [req.params.id]);
  const next = cur.rows[0].statut_convention === "Suspendu" ? "Actif" : "Suspendu";
  const r = await pool.query(`UPDATE pme_clients SET statut_convention = $1 WHERE id = $2 RETURNING *`, [next, req.params.id]);
  await logAudit(pool, req.user.nom, `${next === "Suspendu" ? "Suspension" : "Réactivation"} de l'accès (Annexe E.6)`, cur.rows[0].code);
  res.json(r.rows[0]);
});

/* ============================================================
   UTILISATEURS (RBAC — Annexe F.8)
   ============================================================ */
app.get("/api/utilisateurs", auth(["admin", "agent"]), async (req, res) => {
  const r = await pool.query(`SELECT id, nom, email, role, client_id, contact FROM utilisateurs ORDER BY id`);
  res.json(r.rows);
});

app.post("/api/utilisateurs", auth(["admin"]), async (req, res) => {
  const { nom, email, password, role, clientId, contact } = req.body;
  const hash = await bcrypt.hash(password || "gecci2026", 10);
  const r = await pool.query(
    `INSERT INTO utilisateurs (nom, email, password_hash, role, client_id, contact) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, nom, email, role, client_id, contact`,
    [nom, email, hash, role, clientId || null, contact]
  );
  await logAudit(pool, req.user.nom, `Nouvel utilisateur créé avec le rôle "${role}"`, nom);
  res.json(r.rows[0]);
});

/* ============================================================
   AUDIT
   ============================================================ */
app.get("/api/audit", auth(), async (req, res) => {
  const r = await pool.query(`SELECT * FROM audit_log ORDER BY id DESC LIMIT 300`);
  res.json(r.rows);
});

/* ============================================================
   SYNCHRONISATION HORS-LIGNE (Annexe F.7 — POST /api/sync)
   File d'attente ("outbox") produite par le client mobile pendant une
   période sans réseau ; rejouée dans l'ordre dès reconnexion.
   ============================================================ */
app.post("/api/sync", auth(["admin", "agent", "pme"]), async (req, res) => {
  const { outbox } = req.body; // [{type:'arbre'|'phase'|'transaction', payload, clientUuid, ts}]
  const results = [];
  for (const item of outbox || []) {
    try {
      if (item.type === "arbre") {
        const zoneResult = await verifierZoneSQL(parseFloat(item.payload.lat), parseFloat(item.payload.lon));
        if (zoneResult.statut !== "autorisable") {
          results.push({ clientUuid: item.clientUuid, ok: false, blocked: true, ...zoneResult });
          continue;
        }
        const client = await pool.connect();
        try {
          await client.query("BEGIN");
          const sr = await client.query(`SELECT code, client_id FROM sites WHERE id = $1`, [item.payload.siteId]);
          const site = sr.rows[0];
          const countR = await client.query(`SELECT COUNT(*) FROM arbres WHERE site_id = $1`, [item.payload.siteId]);
          const idx = parseInt(countR.rows[0].count, 10) + 1;
          const code = `ARB-${site.code}-${String(idx).padStart(3, "0")}`;
          const r = await client.query(
            `INSERT INTO arbres (code, site_id, client_id, essence, lat, lon, geom, phase_index, statut_zone, motif_zone, client_uuid, created_at)
             VALUES ($1,$2,$3,$4,$5,$6, ST_SetSRID(ST_MakePoint($11::float8,$12::float8),4326), 1, $7,$8,$9,$10) RETURNING *`,
            [code, item.payload.siteId, site.client_id, item.payload.essence, item.payload.lat, item.payload.lon, zoneResult.statut, zoneResult.motif, item.clientUuid, item.ts || new Date(), item.payload.lon, item.payload.lat]
          );
          await client.query(`INSERT INTO phase_historique (arbre_id, phase) VALUES ($1,1)`, [r.rows[0].id]);
          await logAudit(client, req.user.nom, `Synchronisation différée — arbre créé hors-ligne puis rejoué (Annexe F.1)`, code);
          await client.query("COMMIT");
          results.push({ clientUuid: item.clientUuid, ok: true, serverId: r.rows[0].id, code: r.rows[0].code });
        } catch (e) {
          await client.query("ROLLBACK");
          results.push({ clientUuid: item.clientUuid, ok: false, error: e.message });
        } finally {
          client.release();
        }
      } else if (item.type === "phase") {
        const r = await pool.query(`UPDATE arbres SET phase_index = $1 WHERE id = $2 RETURNING code`, [item.payload.phaseIndex + 1, item.payload.arbreId]);
        await pool.query(`INSERT INTO phase_historique (arbre_id, phase) VALUES ($1,$2)`, [item.payload.arbreId, item.payload.phaseIndex + 1]);
        results.push({ clientUuid: item.clientUuid, ok: true, code: r.rows[0] && r.rows[0].code });
      }
    } catch (e) {
      results.push({ clientUuid: item.clientUuid, ok: false, error: e.message });
    }
  }
  res.json({ synced: results.length, results });
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "connected" });
  } catch (e) {
    res.status(500).json({ status: "error", error: e.message });
  }
});

app.listen(PORT, () => console.log(`GEC-CI Pro API — backend démarré sur le port ${PORT}`));
