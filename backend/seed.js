require("dotenv").config({ quiet: true });
const fs = require("fs");
const bcrypt = require("bcryptjs");
const { pool } = require("./db");

function poly(coords) {
  // coords: array of [lon,lat] pairs, ring auto-closed
  const ring = [...coords, coords[0]];
  return { type: "Polygon", coordinates: [ring.map(([lon, lat]) => [lon, lat])] };
}

async function run() {
  const schema = fs.readFileSync(__dirname + "/schema.sql", "utf8");
  await pool.query(schema);
  console.log("Schéma appliqué.");

  // Nettoyage (idempotent pour rejouer le seed en démo)
  await pool.query(`TRUNCATE TABLE audit_log, phase_historique, certificats, factures, arbres, sites, utilisateurs, zones_reglementees, pme_clients, compteurs RESTART IDENTITY CASCADE`);

  // Zones réglementées réelles (démonstration géoréférencée région Nawa / Côte d'Ivoire)
  const zones = [
    { nom: "Forêt classée du Haut-Sassandra (démo SODEFOR)", type: "Forêt classée", statut: "interdit", source: "SODEFOR", geom: poly([[-6.70,5.70],[-6.60,5.70],[-6.60,5.80],[-6.70,5.80]]) },
    { nom: "Réserve naturelle intégrale de démonstration (OIPR)", type: "Parc / réserve", statut: "interdit-absolu", source: "OIPR", geom: poly([[-5.40,6.20],[-5.32,6.20],[-5.32,6.28],[-5.40,6.28]]) },
    { nom: "Périmètre de reboisement / pare-feu (démo)", type: "Reboisement", statut: "interdit-temp", source: "DREF Nawa", geom: poly([[-6.90,5.55],[-6.85,5.55],[-6.85,5.60],[-6.90,5.60]]) },
    { nom: "Zone tampon périphérique aire protégée (démo)", type: "Zone tampon", statut: "restreint", source: "OIPR", geom: poly([[-5.50,6.10],[-5.40,6.10],[-5.40,6.20],[-5.50,6.20]]) },
    { nom: "Servitude berges cours d'eau (bande démo)", type: "Servitude", statut: "interdit", source: "SIG DREF", geom: poly([[-6.554,5.60],[-6.546,5.60],[-6.546,5.90],[-6.554,5.90]]) },
    { nom: "Domaine public communal (démo Mairie Soubré)", type: "Domaine public", statut: "interdit-convention", source: "Mairie Soubré", geom: poly([[-6.65,5.85],[-6.60,5.85],[-6.60,5.90],[-6.65,5.90]]) },
  ];
  for (const z of zones) {
    await pool.query(
      `INSERT INTO zones_reglementees (nom, type, statut, source, geom) VALUES ($1,$2,$3,$4, ST_SetSRID(ST_GeomFromGeoJSON($5),4326))`,
      [z.nom, z.type, z.statut, z.source, JSON.stringify(z.geom)]
    );
  }
  console.log(`${zones.length} zones réglementées chargées (PostGIS).`);

  // Client pilote OUATTARA (dossier réel)
  const c1 = await pool.query(
    `INSERT INTO pme_clients (code, denomination, representant, piece_identite, rccm, contact, region, departement, sous_prefecture, localisation, formule, statut_convention, date_signature, diagnostic_date)
     VALUES ('GEC-CI-PME-CI-NAWA-0001','Menuiserie-Scierie OUATTARA','OUATTARA Mamadou','CI002458712 (CNI, Soubré)','CI-SBR-2026-A-00123','07 XX XX XX XX','Nawa','Soubré','Soubré','Grand-Zattry, Sous-préfecture de Soubré, Région de la Nawa','CROISSANCE','Actif','2026-08-13','2026-08-08') RETURNING *`
  );
  const c2 = await pool.query(
    `INSERT INTO pme_clients (code, denomination, representant, piece_identite, rccm, contact, region, departement, sous_prefecture, localisation, formule, statut_convention, date_signature, diagnostic_date)
     VALUES ('GEC-CI-PME-CI-INDE-0002','Atelier Koné Menuiserie','KONÉ Aboubakar','CI003321190 (CNI, Yamoussoukro)','CI-YAK-2026-A-00087','05 XX XX XX XX','Indénié-Djuablin','Abengourou','Abengourou','Abengourou, Région Indénié-Djuablin','ESSENTIEL','Actif','2026-07-02','2026-06-28') RETURNING *`
  );

  await pool.query(`INSERT INTO compteurs (cle, valeur) VALUES ('client_NAWA',1), ('client_INDE',1)`);

  const s1 = await pool.query(
    `INSERT INTO sites (code, client_id, nom, lieu_dit, proprietaire, piece_proprietaire, nature, montant, essences_autorisees, volume_convenu, reboisement, limites, date_accord, ref_accord, declaration_ref, declaration_statut)
     VALUES ('SITE-GEC-CI-PME-CI-NAWA-0001-01', $1, 'Parcelle Grand-Zattry n°1', 'Derrière l''école primaire', 'KOFFI N''Guessan Étienne', 'CI001887432', 'Achat sur pied', 650000, 'Framiré, Fraké', '15 arbres (≈ 40 m³)', '30 plants', 'Est : plantation cacao M. KOUAKOU · Ouest : bas-fond · Nord/Sud : brousse non exploitée', '2026-08-10', 'Accord GEC-CI n° SITE-GEC-CI-PME-CI-NAWA-0001-01-ACC du 10/08/2026', 'Dépôt Soubré du 13/08/2026', 'Validée') RETURNING *`,
    [c1.rows[0].id]
  );

  await pool.query(
    `INSERT INTO factures (client_id, libelle, montant, echeance, statut) VALUES
     ($1, 'Frais d''ouverture de dossier (CROISSANCE)', 350000, '2026-08-13', 'Payée'),
     ($1, 'Abonnement mensuel — Août 2026', 50000, '2026-09-13', 'À échoir'),
     ($2, 'Frais d''ouverture de dossier (ESSENTIEL)', 200000, '2026-07-02', 'Payée'),
     ($2, 'Abonnement mensuel — Juillet 2026', 20000, '2026-08-02', 'En retard')`,
    [c1.rows[0].id, c2.rows[0].id]
  );

  // Arbre pilote déjà tracé + certificat (illustration du dossier client)
  const a1 = await pool.query(
    `INSERT INTO arbres (code, site_id, client_id, essence, lat, lon, geom, date_abattage, phase_index, vendu, acheteur, volume_vente, statut_zone, motif_zone)
     VALUES ('ARB-SITE-GEC-CI-PME-CI-NAWA-0001-01-001', $1, $2, 'Framiré', 5.752000, -6.480000, ST_SetSRID(ST_MakePoint(-6.480000,5.752000),4326), '2026-08-13', 5, true, 'Ébénisterie Konan & Fils, Soubré', '1,8 m³', 'autorisable', 'Domaine rural coutumier') RETURNING *`,
    [s1.rows[0].id, c1.rows[0].id]
  );
  for (const p of [1, 2, 3, 4, 5]) {
    await pool.query(`INSERT INTO phase_historique (arbre_id, phase) VALUES ($1,$2)`, [a1.rows[0].id, p]);
  }
  await pool.query(`INSERT INTO compteurs (cle, valeur) VALUES ('certificat', 1)`);
  await pool.query(
    `INSERT INTO certificats (numero, arbre_id, client_id, code_transaction, date_emission, statut, volume, acheteur, signature)
     VALUES ('CERT-2026-000001', $1, $2, 'TRX-ARB-SITE-GEC-CI-PME-CI-NAWA-0001-01-001-VENTE-20260813', '2026-08-25', 'valide', '1,8 m³', 'Ébénisterie Konan & Fils, Soubré', 'demo-signature-000001')`,
    [a1.rows[0].id, c1.rows[0].id]
  );

  // Comptes utilisateurs (mot de passe démo : "gecci2026" pour tous)
  const hash = await bcrypt.hash("gecci2026", 10);
  await pool.query(
    `INSERT INTO utilisateurs (nom, email, password_hash, role, client_id, contact) VALUES
     ('Yao Bertin KONÉ', 'admin@gecci.ci', $1, 'admin', NULL, 'adm@gecci.ci'),
     ('Agent terrain — Zone Nawa/Soubré', 'agent.nawa@gecci.ci', $1, 'agent', NULL, 'agent.nawa@gecci.ci'),
     ('OUATTARA Mamadou', 'ouattara@gecci.ci', $1, 'pme', $2, '07 XX XX XX XX'),
     ('KONÉ Aboubakar', 'kone@gecci.ci', $1, 'pme', $3, '05 XX XX XX XX')`,
    [hash, c1.rows[0].id, c2.rows[0].id]
  );

  await pool.query(
    `INSERT INTO audit_log (acteur, action, cible) VALUES
     ('Agent GEC-CI', 'Diagnostic initial réalisé', 'Menuiserie-Scierie OUATTARA'),
     ('Agent GEC-CI', 'Accord de droit de coupe signé', 'SITE-GEC-CI-PME-CI-NAWA-0001-01'),
     ('OUATTARA Mamadou', 'Point GPS validé — zone autorisable — arbre créé', 'ARB-SITE-GEC-CI-PME-CI-NAWA-0001-01-001'),
     ('Agent GEC-CI', 'Déclaration sous-préfectorale déposée', 'Soubré'),
     ('Application', 'Certificat d''origine généré', 'CERT-2026-000001')`
  );

  console.log("Données pilote chargées : 2 clients, 1 site, 1 arbre tracé, 1 certificat, 4 comptes utilisateurs.");
  console.log("Comptes de démonstration (mot de passe : gecci2026) :");
  console.log("  admin@gecci.ci        -> Administrateur GEC-CI");
  console.log("  agent.nawa@gecci.ci   -> Agent GEC-CI");
  console.log("  ouattara@gecci.ci     -> Utilisateur PME (Menuiserie-Scierie OUATTARA)");
  console.log("  kone@gecci.ci         -> Utilisateur PME (Atelier Koné Menuiserie)");
  await pool.end();
}

run().catch((e) => { console.error(e); process.exit(1); });
