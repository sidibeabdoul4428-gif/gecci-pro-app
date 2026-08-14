-- GEC-CI Pro — Schéma PostgreSQL/PostGIS (Annexe F.3)
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS pme_clients (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  denomination TEXT NOT NULL,
  representant TEXT,
  piece_identite TEXT,
  rccm TEXT,
  contact TEXT,
  region TEXT,
  departement TEXT,
  sous_prefecture TEXT,
  localisation TEXT,
  formule TEXT NOT NULL DEFAULT 'ESSENTIEL' CHECK (formule IN ('ESSENTIEL','CROISSANCE','PARTENAIRE')),
  statut_convention TEXT NOT NULL DEFAULT 'Actif',
  date_signature DATE,
  diagnostic_date DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS utilisateurs (
  id SERIAL PRIMARY KEY,
  nom TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','agent','pme')),
  client_id INTEGER REFERENCES pme_clients(id) ON DELETE SET NULL,
  contact TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sites (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  client_id INTEGER NOT NULL REFERENCES pme_clients(id) ON DELETE CASCADE,
  nom TEXT NOT NULL,
  lieu_dit TEXT,
  proprietaire TEXT,
  piece_proprietaire TEXT,
  nature TEXT,
  montant NUMERIC,
  essences_autorisees TEXT,
  volume_convenu TEXT,
  reboisement TEXT,
  limites TEXT,
  date_accord DATE,
  ref_accord TEXT,
  declaration_ref TEXT,
  declaration_statut TEXT DEFAULT 'En préparation',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS zones_reglementees (
  id SERIAL PRIMARY KEY,
  nom TEXT NOT NULL,
  type TEXT NOT NULL,
  statut TEXT NOT NULL CHECK (statut IN ('interdit','interdit-absolu','interdit-temp','interdit-convention','restreint')),
  source TEXT,
  geom GEOMETRY(Polygon, 4326) NOT NULL,
  maj DATE DEFAULT CURRENT_DATE,
  actif BOOLEAN DEFAULT true
);
CREATE INDEX IF NOT EXISTS idx_zones_geom ON zones_reglementees USING GIST (geom);

CREATE TABLE IF NOT EXISTS arbres (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  client_id INTEGER NOT NULL REFERENCES pme_clients(id) ON DELETE CASCADE,
  essence TEXT,
  lat NUMERIC NOT NULL,
  lon NUMERIC NOT NULL,
  geom GEOMETRY(Point, 4326),
  date_abattage DATE DEFAULT CURRENT_DATE,
  phase_index INTEGER NOT NULL DEFAULT 1,
  phases_custom JSONB NOT NULL DEFAULT '[]',
  vendu BOOLEAN DEFAULT false,
  acheteur TEXT,
  volume_vente TEXT,
  statut_zone TEXT,
  motif_zone TEXT,
  client_uuid TEXT, -- identifiant local généré hors-ligne, pour idempotence de synchronisation
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_arbres_geom ON arbres USING GIST (geom);

CREATE TABLE IF NOT EXISTS phase_historique (
  id SERIAL PRIMARY KEY,
  arbre_id INTEGER NOT NULL REFERENCES arbres(id) ON DELETE CASCADE,
  phase INTEGER NOT NULL,
  date TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS certificats (
  id SERIAL PRIMARY KEY,
  numero TEXT UNIQUE NOT NULL,
  arbre_id INTEGER NOT NULL REFERENCES arbres(id),
  client_id INTEGER NOT NULL REFERENCES pme_clients(id),
  code_transaction TEXT NOT NULL,
  date_emission DATE DEFAULT CURRENT_DATE,
  statut TEXT NOT NULL DEFAULT 'valide' CHECK (statut IN ('valide','revoque')),
  volume TEXT,
  acheteur TEXT,
  signature TEXT
);

CREATE TABLE IF NOT EXISTS factures (
  id SERIAL PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES pme_clients(id) ON DELETE CASCADE,
  libelle TEXT,
  montant NUMERIC,
  echeance DATE,
  statut TEXT DEFAULT 'À échoir'
);

CREATE TABLE IF NOT EXISTS audit_log (
  id SERIAL PRIMARY KEY,
  date TIMESTAMPTZ DEFAULT now(),
  acteur TEXT,
  action TEXT,
  cible TEXT
);

CREATE TABLE IF NOT EXISTS compteurs (
  cle TEXT PRIMARY KEY,
  valeur INTEGER NOT NULL DEFAULT 0
);
