const { useState, useEffect, useMemo, useCallback, useRef } = React;

/* ============================================================
   ICONES SVG
   ============================================================ */
function Icon({ name, className = "w-4 h-4", strokeWidth = 2 }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", className };
  const paths = {
    dashboard: <><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></>,
    users: <><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14a5 5 0 0 1 5.5 5"/></>,
    tree: <><path d="M12 22v-6"/><path d="M8 16l4-4 4 4"/><path d="M6 12l6-8 6 8"/></>,
    site: <><path d="M3 21h18"/><path d="M5 21V8l7-5 7 5v13"/><path d="M10 21v-6h4v6"/></>,
    filetext: <><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M9.5 13h5M9.5 16.5h5"/></>,
    mappin: <><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/></>,
    shield: <><path d="M12 3l7 3v6c0 4.6-3 8-7 9-4-1-7-4.4-7-9V6z"/><path d="M9 12l2 2 4-4"/></>,
    printer: <><path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="1.5"/><path d="M6 14h12v7H6z"/></>,
    qrcode: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20v.01"/></>,
    arrowleft: <><path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/></>,
    check: <><path d="M20 6L9 17l-5-5"/></>,
    checkcircle: <><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/></>,
    circle: <circle cx="12" cy="12" r="9"/>,
    x: <><path d="M18 6L6 18"/><path d="M6 6l12 12"/></>,
    xcircle: <><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></>,
    alert: <><path d="M12 3l10 18H2z"/><path d="M12 10v4"/><circle cx="12" cy="16.5" r=".6" fill="currentColor" stroke="none"/></>,
    lock: <><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></>,
    volume: <><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8a5 5 0 0 1 0 8"/></>,
    volumeoff: <><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8l5 8M22 8l-5 8"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    chevronright: <path d="M9 6l6 6-6 6"/>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></>,
    money: <><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
    layers: <><path d="M12 2l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 17l9 5 9-5"/></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6M9 15h6"/></>,
    megaphone: <><path d="M3 10v4h4l7 5V5l-7 5z"/><path d="M17 9a4 4 0 0 1 0 6"/></>,
    sparkles: <><path d="M12 3l1.5 4L18 8.5 13.5 10 12 14l-1.5-4L6 8.5 10.5 7z"/><path d="M19 14l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></>,
    loader: <><circle cx="12" cy="12" r="9" opacity=".25"/><path d="M21 12a9 9 0 0 0-9-9"/></>,
    download: <><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></>,
    upload: <><path d="M12 21V9"/><path d="M7 14l5-5 5 5"/><path d="M5 3h14"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></>,
    phone: <path d="M6.5 3h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.2 2 2 0 0 1 6.5 3z"/>,
    map: <><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></>,
    scale: <><path d="M12 3v18"/><path d="M5 8h14"/><path d="M5 8l-3 6a3 3 0 0 0 6 0z"/><path d="M19 8l-3 6a3 3 0 0 0 6 0z"/></>,
    wifi: <><path d="M2 8.5a16 16 0 0 1 20 0"/><path d="M5.5 12.5a11 11 0 0 1 13 0"/><path d="M9 16.5a5.5 5.5 0 0 1 6 0"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/></>,
    wifioff: <><path d="M2 2l20 20"/><path d="M8.5 16.5a5.5 5.5 0 0 1 6 0"/><path d="M5 12.7a11 11 0 0 1 4-2.4"/><path d="M15.5 10.3a11 11 0 0 1 3.5 2.2"/><path d="M2 8.5a16 16 0 0 1 5-3"/><path d="M17.5 5.5A16 16 0 0 1 22 8.5"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/></>,
    server: <><rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><circle cx="7" cy="7" r=".6" fill="currentColor" stroke="none"/><circle cx="7" cy="17" r=".6" fill="currentColor" stroke="none"/></>,
  };
  return <svg {...common}>{paths[name] || <circle cx="12" cy="12" r="9"/>}</svg>;
}

/* ============================================================
   FORMULES (miroir de la config backend, pour affichage instantané)
   ============================================================ */
const FORMULES = {
  ESSENTIEL: { label: "ESSENTIEL", cible: "Menuisier / scieur indépendant", ouverture: 200000, abonnement: 20000, quotaCert: 10, hcQuota: 1500, visite: "Trimestrielle", astreinte: "Option (+10 000 FCFA/mois)", mediation: "Sur devis (100 000 FCFA/dossier)", export: false },
  CROISSANCE: { label: "CROISSANCE", cible: "Atelier structuré, 3 à 15 employés", ouverture: 350000, abonnement: 50000, quotaCert: 40, hcQuota: 1000, visite: "Mensuelle", astreinte: "Incluse (réponse < 2h)", mediation: "1 dossier/an inclus, puis sur devis", export: false },
  PARTENAIRE: { label: "PARTENAIRE", cible: "Scierie / groupement export ou marchés publics", ouverture: 600000, abonnement: 120000, quotaCert: Infinity, hcQuota: 0, visite: "Bimensuelle", astreinte: "Incluse, prioritaire (< 1h)", mediation: "2 dossiers/an inclus, puis sur devis", export: true },
};
const PHASES_LABELS = [
  { titre: "Abattage", categorie: "Récolte" },
  { titre: "Sciage / Débit", categorie: "Transformation" },
  { titre: "Séchage", categorie: "Transformation" },
  { titre: "Rabotage & découpe finale", categorie: "Finition" },
  { titre: "Finition & vente", categorie: "Finition" },
];
function fcfa(n) { if (n === Infinity) return "Illimité"; return new Intl.NumberFormat("fr-FR").format(n) + " FCFA"; }
function fmtDateTime(iso) { try { return new Date(iso).toLocaleString("fr-FR"); } catch (e) { return iso; } }

/* ============================================================
   COUCHE API (réelle — backend Node/Express + PostgreSQL/PostGIS)
   avec file d'attente hors-ligne (IndexedDB — idb.js)
   ============================================================ */
function useApiBase() {
  const [base, setBase] = useState(localStorage.getItem("gecci_api_base") || window.GECCI_DEFAULT_API_BASE);
  const update = (v) => { localStorage.setItem("gecci_api_base", v); setBase(v); };
  return [base, update];
}

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return online;
}

async function apiCall(base, token, path, opts = {}) {
  const res = await fetch(base + path, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}), ...(opts.headers || {}) },
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* empty body */ }
  if (!res.ok) { const err = new Error((data && data.error) || res.statusText); err.status = res.status; err.data = data; throw err; }
  return data;
}

/* ============================================================
   UI GENERIQUE
   ============================================================ */
function Pill({ statut, small }) {
  const map = {
    autorisable: { c: "bg-green-50 text-green-800 border-green-300", label: "Autorisable", icon: "checkcircle" },
    interdit: { c: "bg-red-50 text-red-800 border-red-300", label: "Interdit", icon: "xcircle" },
    "interdit-absolu": { c: "bg-red-100 text-red-900 border-red-400", label: "Interdiction absolue", icon: "xcircle" },
    "interdit-temp": { c: "bg-orange-50 text-orange-800 border-orange-300", label: "Interdiction temporaire", icon: "alert" },
    "interdit-convention": { c: "bg-orange-50 text-orange-800 border-orange-300", label: "Sauf convention", icon: "alert" },
    restreint: { c: "bg-yellow-50 text-yellow-800 border-yellow-300", label: "Restreint / quota", icon: "alert" },
    "hors-zone": { c: "bg-gray-100 text-gray-700 border-gray-300", label: "Hors zone", icon: "alert" },
    "en-cours": { c: "bg-yellow-50 text-yellow-800 border-yellow-300", label: "En cours", icon: "loader" },
    termine: { c: "bg-green-50 text-green-800 border-green-300", label: "Terminé", icon: "checkcircle" },
    valide: { c: "bg-green-50 text-green-800 border-green-300", label: "Valide", icon: "checkcircle" },
    revoque: { c: "bg-red-50 text-red-800 border-red-300", label: "Révoqué", icon: "xcircle" },
    "Payée": { c: "bg-green-50 text-green-800 border-green-300", label: "Payée", icon: "checkcircle" },
    "En retard": { c: "bg-red-50 text-red-800 border-red-300", label: "En retard", icon: "alert" },
    "À échoir": { c: "bg-yellow-50 text-yellow-800 border-yellow-300", label: "À échoir", icon: "calendar" },
    Actif: { c: "bg-green-50 text-green-800 border-green-300", label: "Actif", icon: "checkcircle" },
    Suspendu: { c: "bg-red-50 text-red-800 border-red-300", label: "Suspendu", icon: "lock" },
    "en-attente-sync": { c: "bg-purple-50 text-purple-800 border-purple-300", label: "En attente de synchronisation", icon: "upload" },
  };
  const s = map[statut] || { c: "bg-gray-100 text-gray-700 border-gray-300", label: statut, icon: "circle" };
  return <span className={`tag ${s.c} ${small ? "text-[10px] px-2 py-0.5" : ""}`}><Icon name={s.icon} className="w-3.5 h-3.5" />{s.label}</span>;
}
function FormuleBadge({ f }) {
  const colors = { ESSENTIEL: "bg-gray-100 text-gray-800 border-gray-300", CROISSANCE: "bg-yellow-100 text-yellow-900 border-yellow-300", PARTENAIRE: "bg-green-100 text-green-900 border-green-300" };
  return <span className={`tag ${colors[f]}`}><Icon name="briefcase" className="w-3.5 h-3.5" />{f}</span>;
}
function Field({ label, children }) { return <label className="block space-y-1"><span className="label">{label}</span>{children}</label>; }
function StatCard({ label, value, icon, sub }) {
  return (
    <div className="card p-5 flex items-start justify-between bg-white">
      <div><p className="label">{label}</p><p className="text-3xl font-extrabold text-gray-900 mt-1">{value}</p>{sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}</div>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-900 bg-gray-100"><Icon name={icon} className="w-5 h-5" /></div>
    </div>
  );
}
function EmptyState({ icon, text }) {
  return <div className="p-10 text-center text-gray-400"><Icon name={icon} className="w-10 h-10 mx-auto mb-3 text-gray-300" /><p className="text-sm">{text}</p></div>;
}
function PseudoQR({ seed, size = 11 }) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const cells = [];
  for (let i = 0; i < size * size; i++) { h = (h * 1103515245 + 12345) >>> 0; cells.push((h >>> 16) % 2 === 0); }
  return <div className="grid gap-0.5 bg-gray-900 p-2 rounded" style={{ gridTemplateColumns: `repeat(${size}, minmax(0,1fr))`, width: 140, height: 140 }}>{cells.map((on, i) => <div key={i} className={on ? "bg-white" : "bg-gray-900"} />)}</div>;
}
function DocRow({ k, v }) { return <div className="flex justify-between border-b border-dashed border-gray-100 pb-1 text-sm"><dt className="text-gray-500">{k}</dt><dd className="font-semibold text-gray-800 text-right">{v || "—"}</dd></div>; }

/* ============================================================
   ECRAN DE CONNEXION
   ============================================================ */
function Login({ base, setBase, onLogin }) {
  const [email, setEmail] = useState("admin@gecci.ci");
  const [password, setPassword] = useState("gecci2026");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [showCfg, setShowCfg] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await apiCall(base, null, "/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      localStorage.setItem("gecci_token", r.token);
      localStorage.setItem("gecci_user", JSON.stringify(r.user));
      onLogin(r.token, r.user);
    } catch (e2) {
      setErr(e2.status ? e2.message : "Impossible de joindre le serveur GEC-CI Pro (" + base + "). Vérifiez la connexion ou l'adresse du serveur.");
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-5">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <p className="text-3xl font-extrabold text-white"><span className="text-yellow-400">GEC-CI</span> Pro</p>
          <p className="text-gray-400 text-sm mt-1">Plateforme de traçabilité &amp; conformité — Bois de brousse</p>
        </div>
        <form onSubmit={submit} className="bg-white rounded-2xl p-6 space-y-4 shadow-2xl">
          <Field label="Email"><input className="input" value={email} onChange={e => setEmail(e.target.value)} type="email" required /></Field>
          <Field label="Mot de passe"><input className="input" value={password} onChange={e => setPassword(e.target.value)} type="password" required /></Field>
          {err && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">{err}</p>}
          <button disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-50">{busy ? <Icon name="loader" className="w-4 h-4 animate-spin" /> : <Icon name="check" className="w-4 h-4" />}Se connecter</button>
          <button type="button" onClick={() => setShowCfg(v => !v)} className="text-xs text-gray-400 hover:text-gray-700 w-full text-center">Adresse du serveur : {base}</button>
          {showCfg && <input className="input text-xs" value={base} onChange={e => setBase(e.target.value)} placeholder="http://votre-serveur:4000/api" />}
        </form>
        <p className="text-center text-gray-500 text-xs mt-4">Comptes de démonstration (mot de passe <code className="text-gray-300">gecci2026</code>) : admin@gecci.ci · agent.nawa@gecci.ci · ouattara@gecci.ci</p>
      </div>
    </div>
  );
}

/* ============================================================
   TABLEAU DE BORD
   ============================================================ */
function Dashboard({ api, goTo, user }) {
  const [clients, setClients] = useState([]);
  const [certs, setCerts] = useState([]);
  const [audit, setAudit] = useState([]);
  const [factures, setFactures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [c, ce, a, f] = await Promise.all([api("/clients"), api("/certificats"), api("/audit"), api("/factures")]);
        setClients(c); setCerts(ce); setAudit(a); setFactures(f);
      } catch (e) { /* offline: écrans vides gracieux */ }
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="p-10 text-center text-gray-400"><Icon name="loader" className="w-8 h-8 mx-auto animate-spin" /></div>;
  const caMensuel = clients.reduce((s, c) => s + (FORMULES[c.formule] ? FORMULES[c.formule].abonnement : 0), 0);
  const impayes = factures.filter(f => f.statut === "En retard");

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="PME affiliées" value={clients.length} icon="users" />
        <StatCard label="Certificats émis" value={certs.length} icon="filetext" />
        <StatCard label="CA abonnements / mois" value={fcfa(caMensuel)} icon="money" />
        <StatCard label="Factures en retard" value={impayes.length} icon="alert" />
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card overflow-hidden lg:col-span-2 bg-white">
          <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <h3 className="font-bold text-gray-800 text-sm">Portefeuille clients GEC-CI</h3>
            <button onClick={() => goTo("clients")} className="text-xs font-semibold text-gray-500 hover:text-gray-900">Voir tout →</button>
          </div>
          {clients.length === 0 ? <EmptyState icon="users" text="Aucune donnée disponible (hors-ligne, aucun cache local pour l'instant)." /> : (
            <ul className="divide-y divide-gray-100">
              {clients.map(c => (
                <li key={c.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50 cursor-pointer" onClick={() => goTo("fiche-client", { clientId: c.id })}>
                  <div><p className="font-semibold text-gray-800 text-sm">{c.denomination}</p><p className="text-xs text-gray-500 font-mono">{c.code} — {c.localisation}</p></div>
                  <div className="flex items-center gap-2"><FormuleBadge f={c.formule} /><Pill statut={c.statut_convention} small /><Icon name="chevronright" className="w-4 h-4 text-gray-300" /></div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card overflow-hidden bg-white">
          <div className="px-5 py-3 border-b border-gray-100 bg-gray-50"><h3 className="font-bold text-gray-800 text-sm">Journal d'audit récent</h3></div>
          <ul className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
            {audit.slice(0, 8).map(l => <li key={l.id} className="px-4 py-3 text-xs"><p className="text-gray-700 font-medium">{l.action}</p><p className="text-gray-400 mt-0.5">{l.acteur} · {fmtDateTime(l.date)}</p></li>)}
          </ul>
        </div>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {(user.role === "admin" || user.role === "agent") && <button onClick={() => goTo("nouveau-client")} className="btn btn-primary justify-center py-4"><Icon name="plus" className="w-4 h-4" />Affilier une nouvelle PME</button>}
        <button onClick={() => goTo("nouvel-arbre")} className="btn btn-amber justify-center py-4"><Icon name="tree" className="w-4 h-4" />Déclarer un nouvel arbre</button>
        <button onClick={() => goTo("vente")} className="btn btn-green justify-center py-4"><Icon name="megaphone" className="w-4 h-4" />Argumentaire de vente</button>
      </div>
    </div>
  );
}

/* ============================================================
   CLIENTS
   ============================================================ */
function ClientsList({ api, goTo }) {
  const [clients, setClients] = useState([]); const [q, setQ] = useState(""); const [loading, setLoading] = useState(true);
  useEffect(() => { api("/clients").then(setClients).catch(() => {}).finally(() => setLoading(false)); }, []);
  const filtered = clients.filter(c => (c.denomination + c.code + (c.region || "")).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[240px]"><Icon name="search" className="w-4 h-4 absolute left-3 top-3 text-gray-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher…" className="input pl-9" /></div>
        <button onClick={() => goTo("nouveau-client")} className="btn btn-primary"><Icon name="plus" className="w-4 h-4" />Nouveau client</button>
      </div>
      <div className="card overflow-hidden bg-white">
        {loading ? <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div> : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase"><tr><th className="text-left px-5 py-3">PME</th><th className="text-left px-5 py-3">Formule</th><th className="text-left px-5 py-3">Localisation</th><th className="text-left px-5 py-3">Statut</th><th></th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => goTo("fiche-client", { clientId: c.id })}>
                  <td className="px-5 py-3.5"><p className="font-semibold text-gray-800">{c.denomination}</p><p className="text-xs text-gray-400 font-mono">{c.code}</p></td>
                  <td className="px-5 py-3.5"><FormuleBadge f={c.formule} /></td>
                  <td className="px-5 py-3.5 text-gray-600">{c.localisation}</td>
                  <td className="px-5 py-3.5"><Pill statut={c.statut_convention} small /></td>
                  <td className="px-5 py-3.5 text-right"><Icon name="chevronright" className="w-4 h-4 text-gray-300" /></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="5"><EmptyState icon="users" text="Aucun client trouvé." /></td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function NouveauClientWizard({ api, goTo }) {
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ denomination: "", representant: "", pieceIdentite: "", rccm: "", contact: "", region: "", departement: "", sousPrefecture: "", localisation: "", formule: "ESSENTIEL" });
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const steps = ["1. Diagnostic", "2. Identité PME", "3. Formule", "4. Récapitulatif"];

  const creer = async () => {
    setBusy(true); setErr("");
    try {
      const c = await api("/clients", { method: "POST", body: JSON.stringify(form) });
      goTo("fiche-client", { clientId: c.id });
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="max-w-3xl space-y-6 fade-in">
      <button onClick={() => goTo("clients")} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><Icon name="arrowleft" className="w-4 h-4" />Retour</button>
      <div className="flex gap-2">{steps.map((s, i) => <div key={i} className={`flex-1 h-1.5 rounded-full ${i + 1 <= step ? "bg-gray-900" : "bg-gray-200"}`} />)}</div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{steps[step - 1]}</p>
      <div className="card p-6 space-y-5 bg-white">
        {step === 1 && <p className="text-sm text-gray-600">Diagnostic initial (Manuel §5.1) réalisé — passez à l'identité du PME.</p>}
        {step === 2 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Dénomination du PME"><input className="input" value={form.denomination} onChange={e => upd("denomination", e.target.value)} /></Field>
            <Field label="Représentant légal"><input className="input" value={form.representant} onChange={e => upd("representant", e.target.value)} /></Field>
            <Field label="Pièce d'identité"><input className="input" value={form.pieceIdentite} onChange={e => upd("pieceIdentite", e.target.value)} /></Field>
            <Field label="N° RCCM"><input className="input" value={form.rccm} onChange={e => upd("rccm", e.target.value)} /></Field>
            <Field label="Contact"><input className="input" value={form.contact} onChange={e => upd("contact", e.target.value)} /></Field>
            <Field label="Région"><input className="input" value={form.region} onChange={e => upd("region", e.target.value)} /></Field>
            <Field label="Département"><input className="input" value={form.departement} onChange={e => upd("departement", e.target.value)} /></Field>
            <Field label="Sous-préfecture"><input className="input" value={form.sousPrefecture} onChange={e => upd("sousPrefecture", e.target.value)} /></Field>
            <div className="sm:col-span-2"><Field label="Localisation complète"><input className="input" value={form.localisation} onChange={e => upd("localisation", e.target.value)} /></Field></div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-3">
            {Object.entries(FORMULES).map(([key, f]) => (
              <label key={key} className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer ${form.formule === key ? "border-gray-900 bg-gray-50" : "border-gray-200"}`}>
                <input type="radio" checked={form.formule === key} onChange={() => upd("formule", key)} className="mt-1" />
                <div className="flex-1"><div className="flex items-center justify-between"><p className="font-bold text-gray-900">{f.label} <span className="font-normal text-gray-500 text-sm">— {f.cible}</span></p><FormuleBadge f={key} /></div>
                <p className="text-sm text-gray-600 mt-1">Ouverture {fcfa(f.ouverture)} · Abonnement {fcfa(f.abonnement)}/mois</p></div>
              </label>
            ))}
          </div>
        )}
        {step === 4 && (
          <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-1.5">
            <p><span className="text-gray-500">PME :</span> <b>{form.denomination || "—"}</b></p>
            <p><span className="text-gray-500">Formule :</span> <FormuleBadge f={form.formule} /></p>
            <p><span className="text-gray-500">Total dû à la signature :</span> <b>{fcfa(FORMULES[form.formule].ouverture)}</b></p>
          </div>
        )}
        {err && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">{err}</p>}
        <div className="flex justify-between pt-4 border-t border-gray-100">
          <button disabled={step === 1} onClick={() => setStep(s => s - 1)} className="btn btn-outline disabled:opacity-40">Précédent</button>
          {step < 4 ? <button onClick={() => setStep(s => s + 1)} disabled={step === 2 && !form.denomination} className="btn btn-primary disabled:opacity-40">Suivant</button>
            : <button disabled={busy} onClick={creer} className="btn btn-green disabled:opacity-50">{busy ? <Icon name="loader" className="w-4 h-4 animate-spin" /> : <Icon name="checkcircle" className="w-4 h-4" />}Valider l'affiliation</button>}
        </div>
      </div>
    </div>
  );
}

function FicheClient({ api, params, goTo }) {
  const [client, setClient] = useState(null);
  const [sites, setSites] = useState([]);
  const [certs, setCerts] = useState([]);
  const [factures, setFactures] = useState([]);
  const [edit, setEdit] = useState(false);
  const [formule, setFormule] = useState("");

  const load = () => {
    api(`/clients/${params.clientId}`).then((c) => { setClient(c); setFormule(c.formule); });
    api(`/sites?clientId=${params.clientId}`).then(setSites);
    api("/certificats").then(cs => setCerts(cs.filter(c => c.client_id == params.clientId)));
    api("/factures").then(fs => setFactures(fs.filter(f => f.client_id == params.clientId)));
  };
  useEffect(load, [params.clientId]);

  if (!client) return <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div>;
  const f = FORMULES[client.formule];

  const changerFormule = async () => { await api(`/clients/${client.id}`, { method: "PATCH", body: JSON.stringify({ formule }) }); setEdit(false); load(); };

  return (
    <div className="max-w-5xl space-y-6 fade-in">
      <button onClick={() => goTo("clients")} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><Icon name="arrowleft" className="w-4 h-4" />Retour</button>
      <div className="card p-6 bg-white">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div><p className="font-mono text-xs text-gray-400">{client.code}</p><h2 className="text-xl font-extrabold text-gray-900">{client.denomination}</h2><p className="text-sm text-gray-500 mt-1">{client.representant} · {client.localisation}</p></div>
          <div className="flex items-center gap-2"><FormuleBadge f={client.formule} /><Pill statut={client.statut_convention} /></div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-5 text-sm">
          <div><p className="label">RCCM</p><p className="font-semibold text-gray-800">{client.rccm}</p></div>
          <div><p className="label">Contact</p><p className="font-semibold text-gray-800">{client.contact}</p></div>
          <div><p className="label">Diagnostic initial</p><p className="font-semibold text-gray-800">{(client.diagnostic_date || "").slice(0, 10)}</p></div>
        </div>
        <div className="flex flex-wrap gap-2 mt-5">
          <button onClick={() => goTo("doc-convention", { clientId: client.id })} className="btn btn-outline text-xs py-2"><Icon name="filetext" className="w-3.5 h-3.5" />Convention d'accompagnement</button>
          <button onClick={() => setEdit(v => !v)} className="btn btn-outline text-xs py-2"><Icon name="edit" className="w-3.5 h-3.5" />Modifier la formule</button>
          <button onClick={() => goTo("nouveau-site", { clientId: client.id })} className="btn btn-outline text-xs py-2"><Icon name="plus" className="w-3.5 h-3.5" />Ajouter un site</button>
        </div>
        {edit && <div className="mt-4 flex items-center gap-3 bg-gray-50 rounded-lg p-3">
          <select className="input max-w-xs" value={formule} onChange={e => setFormule(e.target.value)}>{Object.keys(FORMULES).map(k => <option key={k}>{k}</option>)}</select>
          <button onClick={changerFormule} className="btn btn-primary text-xs py-2">Confirmer</button>
        </div>}
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Sites déclarés" value={sites.length} icon="site" />
        <StatCard label="Certificats émis" value={`${certs.length} / ${f.quotaCert === Infinity ? "∞" : f.quotaCert + " mois"}`} icon="filetext" />
        <StatCard label="Statut" value={client.statut_convention} icon="shield" />
      </div>
      <div className="card overflow-hidden bg-white">
        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50"><h3 className="font-bold text-gray-800 text-sm">Sites & parcelles</h3></div>
        {sites.length === 0 ? <EmptyState icon="site" text="Aucun site enregistré." /> : (
          <ul className="divide-y divide-gray-100">{sites.map(s => (
            <li key={s.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50 cursor-pointer" onClick={() => goTo("fiche-site", { siteId: s.id })}>
              <div><p className="font-semibold text-gray-800 text-sm">{s.nom}</p><p className="text-xs text-gray-400 font-mono">{s.code}</p></div>
              <div className="flex items-center gap-2"><Pill statut={s.declaration_statut === "Validée" ? "termine" : "en-cours"} small />{s.declaration_statut}<Icon name="chevronright" className="w-4 h-4 text-gray-300 ml-2" /></div>
            </li>))}</ul>
        )}
      </div>
      <div className="card overflow-hidden bg-white">
        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50"><h3 className="font-bold text-gray-800 text-sm">Facturation</h3></div>
        <table className="w-full text-sm"><tbody className="divide-y divide-gray-100">
          {factures.map(fac => <tr key={fac.id}><td className="px-5 py-3">{fac.libelle}</td><td className="px-5 py-3 font-semibold">{fcfa(Number(fac.montant))}</td><td className="px-5 py-3 text-gray-500">{(fac.echeance || "").slice(0, 10)}</td><td className="px-5 py-3"><Pill statut={fac.statut} small /></td></tr>)}
        </tbody></table>
      </div>
    </div>
  );
}

/* ============================================================
   SITES
   ============================================================ */
function NouveauSite({ api, params, goTo }) {
  const [client, setClient] = useState(null);
  const [form, setForm] = useState({ nom: "", lieuDit: "", proprietaire: "", pieceProprietaire: "", nature: "Achat sur pied", montant: "", essencesAutorisees: "", volumeConvenu: "", reboisement: "", limites: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => { api(`/clients/${params.clientId}`).then(setClient); }, [params.clientId]);
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));
  if (!client) return <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div>;

  const creer = async () => {
    setBusy(true);
    try {
      const s = await api("/sites", { method: "POST", body: JSON.stringify({ clientId: client.id, ...form }) });
      goTo("fiche-site", { siteId: s.id });
    } finally { setBusy(false); }
  };

  return (
    <div className="max-w-2xl space-y-6 fade-in">
      <button onClick={() => goTo("fiche-client", { clientId: client.id })} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><Icon name="arrowleft" className="w-4 h-4" />Retour</button>
      <div className="card p-6 space-y-4 bg-white">
        <h2 className="text-lg font-bold text-gray-900">Nouveau site / parcelle — {client.denomination}</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Nom du site"><input className="input" value={form.nom} onChange={e => upd("nom", e.target.value)} /></Field>
          <Field label="Lieu-dit"><input className="input" value={form.lieuDit} onChange={e => upd("lieuDit", e.target.value)} /></Field>
          <Field label="Propriétaire terrien"><input className="input" value={form.proprietaire} onChange={e => upd("proprietaire", e.target.value)} /></Field>
          <Field label="Pièce d'identité du propriétaire"><input className="input" value={form.pieceProprietaire} onChange={e => upd("pieceProprietaire", e.target.value)} /></Field>
          <Field label="Nature du droit cédé"><select className="input" value={form.nature} onChange={e => upd("nature", e.target.value)}><option>Achat sur pied</option><option>Droit de coupe temporaire</option><option>Partenariat de production</option></select></Field>
          <Field label="Montant convenu (FCFA)"><input className="input" type="number" value={form.montant} onChange={e => upd("montant", e.target.value)} /></Field>
          <Field label="Essences autorisées"><input className="input" value={form.essencesAutorisees} onChange={e => upd("essencesAutorisees", e.target.value)} /></Field>
          <Field label="Volume convenu"><input className="input" value={form.volumeConvenu} onChange={e => upd("volumeConvenu", e.target.value)} /></Field>
        </div>
        <Field label="Limites reconnues"><textarea className="input" rows="2" value={form.limites} onChange={e => upd("limites", e.target.value)} /></Field>
        <button disabled={busy || !form.nom} onClick={creer} className="btn btn-primary disabled:opacity-40">{busy ? <Icon name="loader" className="w-4 h-4 animate-spin" /> : <Icon name="checkcircle" className="w-4 h-4" />}Créer le site & générer l'accord</button>
      </div>
    </div>
  );
}

function FicheSite({ api, params, goTo }) {
  const [site, setSite] = useState(null);
  const [client, setClient] = useState(null);
  const [arbres, setArbres] = useState([]);
  useEffect(() => {
    api(`/sites/${params.siteId}`).then(s => { setSite(s); api(`/clients/${s.client_id}`).then(setClient); api(`/arbres?siteId=${s.id}`).then(setArbres); });
  }, [params.siteId]);
  if (!site || !client) return <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div>;
  return (
    <div className="max-w-3xl space-y-6 fade-in">
      <button onClick={() => goTo("fiche-client", { clientId: client.id })} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><Icon name="arrowleft" className="w-4 h-4" />Retour à {client.denomination}</button>
      <div className="card p-6 space-y-3 bg-white">
        <p className="font-mono text-xs text-gray-400">{site.code}</p>
        <h2 className="text-lg font-bold text-gray-900">{site.nom}</h2>
        <div className="grid sm:grid-cols-2 gap-3 text-sm mt-2">
          <div><p className="label">Propriétaire terrien</p><p className="font-semibold">{site.proprietaire}</p></div>
          <div><p className="label">Nature du droit</p><p className="font-semibold">{site.nature}</p></div>
          <div><p className="label">Montant convenu</p><p className="font-semibold">{fcfa(Number(site.montant) || 0)}</p></div>
          <div><p className="label">Essences autorisées</p><p className="font-semibold">{site.essences_autorisees}</p></div>
        </div>
        <div className="flex gap-2 pt-2">
          <button onClick={() => goTo("doc-declaration", { siteId: site.id })} className="btn btn-outline text-xs py-2"><Icon name="filetext" className="w-3.5 h-3.5" />Déclaration sous-préfectorale</button>
          <button onClick={() => goTo("doc-accord", { siteId: site.id })} className="btn btn-outline text-xs py-2"><Icon name="filetext" className="w-3.5 h-3.5" />Accord de droit de coupe</button>
        </div>
      </div>
      <div className="card overflow-hidden bg-white">
        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-800 text-sm">Arbres sur ce site</h3>
          <button onClick={() => goTo("nouvel-arbre", { siteId: site.id })} className="text-xs font-semibold text-gray-500 hover:text-gray-900">+ Nouvel arbre</button>
        </div>
        {arbres.length === 0 ? <EmptyState icon="tree" text="Aucun arbre déclaré sur ce site." /> : (
          <ul className="divide-y divide-gray-100">{arbres.map(a => (
            <li key={a.id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 cursor-pointer" onClick={() => goTo("phases", { arbreId: a.id })}>
              <p className="font-mono text-xs text-gray-600">{a.code}</p><Pill statut={a.phase_index >= 5 ? "termine" : "en-cours"} small />
            </li>))}</ul>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   NOUVEL ARBRE — GPS + moteur PostGIS + FILE D'ATTENTE HORS-LIGNE
   ============================================================ */
function NouvelArbre({ api, apiRaw, params, goTo, online, log }) {
  const [sites, setSites] = useState([]);
  const [siteId, setSiteId] = useState(params.siteId || "");
  const [lat, setLat] = useState("5.752000");
  const [lon, setLon] = useState("-6.480000");
  const [essence, setEssence] = useState("Framiré");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);
  const [gpsMsg, setGpsMsg] = useState("");
  const [savedOffline, setSavedOffline] = useState(false);

  useEffect(() => { api("/sites").then(s => { setSites(s); if (!siteId && s[0]) setSiteId(String(s[0].id)); }).catch(() => {}); }, []);

  const capterGPS = () => {
    setGpsMsg("Recherche du signal GPS…");
    if (!navigator.geolocation) { setGpsMsg("GPS non disponible — saisissez manuellement."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLat(pos.coords.latitude.toFixed(6)); setLon(pos.coords.longitude.toFixed(6)); setGpsMsg("Position capturée avec précision décamétrique (horodatage automatique)."); },
      () => setGpsMsg("Position indisponible — saisissez manuellement ou testez une zone démonstrative."),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const zonesTest = [
    { label: "Zone autorisable", lat: "5.752000", lon: "-6.480000" },
    { label: "Forêt classée (interdit)", lat: "5.752000", lon: "-6.640000" },
    { label: "Réserve OIPR (absolu)", lat: "6.240000", lon: "-5.360000" },
    { label: "Zone tampon (restreint)", lat: "6.150000", lon: "-5.450000" },
  ];

  const verifier = async () => {
    setChecking(true); setResult(null); setSavedOffline(false);
    try {
      if (online) {
        const r = await api("/zones/verifier", { method: "POST", body: JSON.stringify({ lat, lon }) });
        setResult(r);
      } else {
        setResult({ statut: "hors-ligne", motif: "Hors-ligne : la vérification finale sera effectuée par le serveur au moment de la synchronisation. Une pré-vérification locale n'est pas disponible dans cette version pilote — l'enregistrement sera mis en file d'attente." });
      }
    } catch (e) {
      setResult({ statut: "hors-ligne", motif: "Connexion au serveur impossible. L'enregistrement sera mis en file d'attente et vérifié à la synchronisation." });
    } finally { setChecking(false); }
  };

  const enregistrer = async () => {
    const site = sites.find(s => String(s.id) === String(siteId));
    if (online) {
      try {
        const r = await api("/arbres", { method: "POST", body: JSON.stringify({ siteId, lat, lon, essence }) });
        if (r.blocked) { setResult(r); return; }
        goTo("phases", { arbreId: r.arbre.id });
        return;
      } catch (e) {
        // bascule hors-ligne si le réseau tombe pendant la requête
      }
    }
    // Chemin hors-ligne : file d'attente IndexedDB (Annexe F.1 — synchronisation différée)
    const cUuid = uuid();
    await idbSet("outbox", cUuid, { uuid: cUuid, type: "arbre", clientUuid: cUuid, ts: new Date().toISOString(), payload: { siteId: Number(siteId), lat, lon, essence } });
    setSavedOffline(true);
    log && log("outbox+1");
  };

  return (
    <div className="max-w-2xl space-y-6 fade-in">
      <button onClick={() => goTo("dashboard")} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><Icon name="arrowleft" className="w-4 h-4" />Retour</button>
      {!online && <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-xs text-purple-800 flex items-center gap-2"><Icon name="wifioff" className="w-4 h-4" />Mode hors-ligne — l'arbre sera enregistré localement puis synchronisé automatiquement au retour du réseau (Annexe F.1).</div>}
      <div className="card p-6 space-y-5 bg-white">
        <h2 className="text-lg font-bold text-gray-900">1. Localisation de l'arbre</h2>
        <Field label="Site / parcelle">
          <select className="input" value={siteId} onChange={e => setSiteId(e.target.value)}>
            {sites.map(s => <option key={s.id} value={s.id}>{s.code} — {s.nom}</option>)}
          </select>
        </Field>
        <div className="flex flex-wrap gap-2">
          <button onClick={capterGPS} className="btn btn-primary text-sm"><Icon name="mappin" className="w-4 h-4" />Utiliser ma position GPS</button>
          {zonesTest.map(z => <button key={z.label} onClick={() => { setLat(z.lat); setLon(z.lon); setGpsMsg(`Simulation : ${z.label}.`); setResult(null); }} className="btn btn-outline text-xs">{z.label}</button>)}
        </div>
        {gpsMsg && <p className="text-sm text-gray-500">{gpsMsg}</p>}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Latitude"><input className="input" value={lat} onChange={e => setLat(e.target.value)} /></Field>
          <Field label="Longitude"><input className="input" value={lon} onChange={e => setLon(e.target.value)} /></Field>
        </div>
        <Field label="Essence"><select className="input" value={essence} onChange={e => setEssence(e.target.value)}><option>Framiré</option><option>Fraké</option><option>Samba</option><option>Iroko</option><option>Teck</option></select></Field>
        <button onClick={verifier} disabled={checking || !siteId} className="btn btn-amber disabled:opacity-60">{checking ? <Icon name="loader" className="w-4 h-4 animate-spin" /> : <Icon name="shield" className="w-4 h-4" />}Vérifier la conformité de la zone (moteur PostGIS)</button>

        {result && (
          <div className={`rounded-lg border p-4 space-y-3 ${result.statut === "autorisable" || result.statut === "hors-ligne" ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"}`}>
            <Pill statut={result.statut === "hors-ligne" ? "en-attente-sync" : result.statut} />
            <p className="text-sm text-gray-700">{result.motif}</p>
            {(result.statut === "autorisable" || result.statut === "hors-ligne") && !savedOffline && (
              <button onClick={enregistrer} className="btn btn-green w-full justify-center mt-2"><Icon name="checkcircle" className="w-5 h-5" />Confirmer l'abattage et créer l'arbre</button>
            )}
            {savedOffline && <div className="bg-white rounded-lg p-3 border border-purple-200 text-sm text-purple-800 flex items-center gap-2"><Icon name="upload" className="w-4 h-4" />Enregistré localement. Il apparaîtra dans le registre après synchronisation (voir Paramètres → File d'attente).</div>}
            {result.statut !== "autorisable" && result.statut !== "hors-ligne" && <div className="flex items-center gap-2 text-sm text-red-700 font-semibold"><Icon name="lock" className="w-4 h-4" />Enregistrement bloqué — coupe non autorisable. Tentative journalisée côté serveur.</div>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   SUIVI DES PHASES
   ============================================================ */
function SuiviPhases({ api, params, goTo }) {
  const [arbre, setArbre] = useState(null);
  const [site, setSite] = useState(null);
  const load = () => api(`/arbres/${params.arbreId}`).then(a => { setArbre(a); api(`/sites/${a.site_id}`).then(setSite); });
  useEffect(load, [params.arbreId]);
  if (!arbre || !site) return <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div>;

  const conformites = {
    0: ["Déclaration sous-préfectorale de coupe déposée", "Accord de droit de coupe signé", "Point GPS vérifié en zone autorisée"],
    1: ["Dimensions de débit conformes à la commande", "Marquage du Code Lot sur chaque pièce sciée", "Taux de récupération contrôlé"],
    2: ["Taux d'humidité cible atteint (≤ 18 %)", "Durée de séchage respectée", "Stockage à l'abri de l'humidité"],
    3: ["Dimensions finales conformes à la commande client", "Contrôle qualité visuel (nœuds, fentes, gerces)"],
    4: ["Finition réalisée selon le cahier des charges", "Transaction enregistrée dans l'application", "Certificat d'origine généré et remis à l'acheteur"],
  };
  const valider = async (idx) => { await api(`/arbres/${arbre.id}/phases/valider`, { method: "POST", body: JSON.stringify({ phaseIndex: idx }) }); load(); };

  return (
    <div className="max-w-2xl space-y-6 fade-in">
      <button onClick={() => goTo("fiche-site", { siteId: site.id })} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><Icon name="arrowleft" className="w-4 h-4" />Retour</button>
      <div className="card p-6 bg-white"><p className="font-mono text-xs text-gray-500">{arbre.code}</p><h2 className="text-lg font-bold text-gray-900">{arbre.essence} — {site.nom}</h2><p className="text-xs text-gray-400 mt-1">GPS {arbre.lat}, {arbre.lon}</p></div>
      <ol className="space-y-3">
        {PHASES_LABELS.map((p, idx) => {
          const done = idx < arbre.phase_index, active = idx === arbre.phase_index, locked = idx > arbre.phase_index;
          return (
            <li key={idx} className={`card p-5 bg-white ${active ? "border-yellow-400 ring-1 ring-yellow-300" : ""} ${locked ? "opacity-50" : ""}`}>
              <div className="flex items-start gap-3">
                <Icon name={done ? "checkcircle" : locked ? "lock" : "circle"} className={`w-6 h-6 flex-shrink-0 ${done ? "text-green-600" : locked ? "text-gray-300" : "text-yellow-500"}`} />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Phase {idx + 1} — {p.titre} <span className="text-xs font-normal text-gray-400">({p.categorie})</span></p>
                  {active && <div className="mt-3 space-y-2">
                    <p className="text-xs font-bold text-gray-500 uppercase">Conformités requises</p>
                    <ul className="text-sm text-gray-700 space-y-1">{conformites[idx].map(c => <li key={c} className="flex items-center gap-2"><Icon name="checkcircle" className="w-3.5 h-3.5 text-green-500" />{c}</li>)}</ul>
                    <button onClick={() => valider(idx)} className="btn btn-primary mt-2"><Icon name="checkcircle" className="w-4 h-4" />Marquer « Terminé »</button>
                  </div>}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {arbre.phase_index >= 5 && !arbre.vendu && <button onClick={() => goTo("nouvelle-transaction", { arbreId: arbre.id })} className="btn btn-amber w-full justify-center py-3"><Icon name="filetext" className="w-5 h-5" />Enregistrer la vente & générer le certificat</button>}
      {arbre.vendu && <button onClick={() => goTo("registre-certificats")} className="btn btn-outline w-full justify-center py-3"><Icon name="qrcode" className="w-5 h-5" />Voir le certificat émis</button>}
    </div>
  );
}

function NouvelleTransaction({ api, params, goTo }) {
  const [arbre, setArbre] = useState(null);
  const [acheteur, setAcheteur] = useState("");
  const [volume, setVolume] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api(`/arbres/${params.arbreId}`).then(setArbre); }, [params.arbreId]);
  if (!arbre) return <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div>;

  const enregistrer = async () => {
    setBusy(true);
    try { const cert = await api("/transactions", { method: "POST", body: JSON.stringify({ arbreId: arbre.id, acheteur, volume }) }); goTo("certificat", { numero: cert.numero }); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-lg space-y-6 fade-in">
      <button onClick={() => goTo("phases", { arbreId: arbre.id })} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><Icon name="arrowleft" className="w-4 h-4" />Retour</button>
      <div className="card p-6 space-y-4 bg-white">
        <h2 className="text-lg font-bold text-gray-900">Enregistrer la vente — {arbre.code}</h2>
        <Field label="Acheteur / destinataire"><input className="input" value={acheteur} onChange={e => setAcheteur(e.target.value)} /></Field>
        <Field label="Volume / quantité vendue"><input className="input" value={volume} onChange={e => setVolume(e.target.value)} placeholder="ex. 1,8 m³" /></Field>
        <button disabled={busy || !acheteur || !volume} onClick={enregistrer} className="btn btn-green w-full justify-center disabled:opacity-40">{busy ? <Icon name="loader" className="w-4 h-4 animate-spin" /> : <Icon name="filetext" className="w-4 h-4" />}Générer le certificat d'origine</button>
      </div>
    </div>
  );
}

/* ============================================================
   DOCUMENTS
   ============================================================ */
function DocShell({ title, sub, onBack, children }) {
  return (
    <div className="max-w-xl space-y-4 fade-in">
      <button onClick={onBack} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 no-print"><Icon name="arrowleft" className="w-4 h-4" />Retour</button>
      <div className="print-area bg-white rounded-xl border-2 border-gray-900 p-8 space-y-4">
        <div className="text-center border-b border-gray-200 pb-4">
          <p className="font-bold text-gray-900 tracking-wide text-sm">GROUPE EXPERTISE CONSULTING – CI</p>
          <p className="text-lg font-extrabold text-gray-900 mt-2">{title}</p>
          {sub && <p className="text-yellow-600 font-mono font-semibold mt-1 text-sm">{sub}</p>}
        </div>
        {children}
      </div>
      <button onClick={() => window.print()} className="btn btn-primary w-full justify-center no-print"><Icon name="printer" className="w-4 h-4" />Imprimer / Exporter en PDF</button>
    </div>
  );
}

function DocDeclaration({ api, params, goTo }) {
  const [site, setSite] = useState(null); const [client, setClient] = useState(null);
  useEffect(() => { api(`/sites/${params.siteId}`).then(s => { setSite(s); api(`/clients/${s.client_id}`).then(setClient); }); }, [params.siteId]);
  if (!site || !client) return <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div>;
  return (
    <DocShell title="DÉCLARATION DE COUPE DE BOIS HORS FORÊT CLASSÉE" onBack={() => goTo("fiche-site", { siteId: site.id })}>
      <p className="text-center text-xs text-gray-500">RÉPUBLIQUE DE CÔTE D'IVOIRE — Union · Discipline · Travail</p>
      <dl className="space-y-2">
        <DocRow k="Sous-préfecture de" v={client.sous_prefecture} />
        <DocRow k="Déclarant" v={`${client.representant}, représenté par GEC-CI`} />
        <DocRow k="N° RCCM" v={client.rccm} />
        <DocRow k="Dénomination du PME" v={client.denomination} />
        <DocRow k="Localisation de la parcelle" v={`${site.nom} — ${site.lieu_dit}`} />
        <DocRow k="Propriétaire terrien" v={site.proprietaire} />
        <DocRow k="Référence accord de droit de coupe" v={site.ref_accord} />
        <DocRow k="Essence(s) concernée(s)" v={site.essences_autorisees} />
        <DocRow k="Volume estimé" v={site.volume_convenu} />
      </dl>
    </DocShell>
  );
}
function DocAccord({ api, params, goTo }) {
  const [site, setSite] = useState(null); const [client, setClient] = useState(null);
  useEffect(() => { api(`/sites/${params.siteId}`).then(s => { setSite(s); api(`/clients/${s.client_id}`).then(setClient); }); }, [params.siteId]);
  if (!site || !client) return <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div>;
  return (
    <DocShell title="ACCORD DE DROIT DE COUPE DE BOIS" onBack={() => goTo("fiche-site", { siteId: site.id })}>
      <dl className="space-y-2">
        <DocRow k="Cédant (propriétaire terrien)" v={site.proprietaire} />
        <DocRow k="Preneur (PME)" v={`${client.denomination}, représenté par ${client.representant}`} />
        <DocRow k="Localité / lieu-dit" v={`${site.nom} — ${site.lieu_dit}`} />
        <DocRow k="Nature du droit cédé" v={site.nature} />
        <DocRow k="Essences et volume" v={`${site.essences_autorisees} — ${site.volume_convenu}`} />
        <DocRow k="Montant convenu" v={fcfa(Number(site.montant) || 0)} />
      </dl>
    </DocShell>
  );
}
function DocConvention({ api, params, goTo }) {
  const [client, setClient] = useState(null);
  useEffect(() => { api(`/clients/${params.clientId}`).then(setClient); }, [params.clientId]);
  if (!client) return <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div>;
  const f = FORMULES[client.formule];
  return (
    <DocShell title="CONVENTION D'ACCOMPAGNEMENT" sub={`Formule ${client.formule}`} onBack={() => goTo("fiche-client", { clientId: client.id })}>
      <dl className="space-y-2">
        <DocRow k="Client" v={`${client.denomination} (${client.representant})`} />
        <DocRow k="Frais d'ouverture" v={fcfa(f.ouverture)} />
        <DocRow k="Abonnement mensuel" v={`${fcfa(f.abonnement)}/mois`} />
        <DocRow k="Certificats inclus / mois" v={f.quotaCert === Infinity ? "Illimités" : `${f.quotaCert}, puis ${fcfa(f.hcQuota)}/unité`} />
        <DocRow k="Visite terrain" v={f.visite} />
      </dl>
    </DocShell>
  );
}
function Certificat({ api, params, goTo, user }) {
  const [cert, setCert] = useState(null);
  useEffect(() => { api(`/certificats`).then(cs => setCert(cs.find(c => c.numero === params.numero))); }, [params.numero]);
  if (!cert) return <div className="p-10 text-center"><Icon name="loader" className="w-6 h-6 mx-auto animate-spin text-gray-400" /></div>;
  const revoquer = async () => { await api(`/certificats/${cert.numero}/revoquer`, { method: "POST" }); goTo("registre-certificats"); };
  return (
    <div className="max-w-xl space-y-4 fade-in">
      <button onClick={() => goTo("registre-certificats")} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 no-print"><Icon name="arrowleft" className="w-4 h-4" />Retour</button>
      <div className="print-area bg-white rounded-xl border-2 border-gray-900 p-8 space-y-5">
        <div className="text-center border-b border-gray-200 pb-4">
          <p className="font-bold text-gray-900 tracking-wide">GROUPE EXPERTISE CONSULTING – CI</p>
          <p className="text-xl font-extrabold text-gray-900 mt-1">CERTIFICAT D'ORIGINE DU BOIS</p>
          <p className="text-yellow-600 font-mono font-semibold mt-1">{cert.numero}</p>
          <div className="mt-2"><Pill statut={cert.statut} /></div>
        </div>
        <dl className="space-y-2">
          <DocRow k="Code transaction" v={cert.code_transaction} />
          <DocRow k="Volume / quantité" v={cert.volume} />
          <DocRow k="Destinataire" v={cert.acheteur} />
          <DocRow k="Date d'émission" v={(cert.date_emission || "").slice(0, 10)} />
          <DocRow k="Signature numérique" v={cert.signature} />
        </dl>
        <div className="flex flex-col items-center gap-2 pt-2"><PseudoQR seed={cert.numero} /><p className="text-[11px] text-gray-400">Scan → vérification publique via /api/certificats/{cert.numero}/verifier</p></div>
      </div>
      <div className="flex gap-2 no-print">
        <button onClick={() => window.print()} className="btn btn-primary flex-1 justify-center"><Icon name="printer" className="w-4 h-4" />Imprimer / PDF</button>
        {cert.statut === "valide" && user.role === "admin" && <button onClick={revoquer} className="btn btn-red"><Icon name="lock" className="w-4 h-4" />Révoquer</button>}
      </div>
    </div>
  );
}

function RegistreCertificats({ api, goTo }) {
  const [certs, setCerts] = useState([]); const [q, setQ] = useState("");
  useEffect(() => { api("/certificats").then(setCerts); }, []);
  const rows = certs.filter(c => (c.numero + c.code_transaction + (c.acheteur || "")).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4 fade-in">
      <div className="relative max-w-md"><Icon name="search" className="w-4 h-4 absolute left-3 top-3 text-gray-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher…" className="input pl-9" /></div>
      <div className="card overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase"><tr><th className="text-left px-5 py-3">N° Certificat</th><th className="text-left px-5 py-3">Destinataire</th><th className="text-left px-5 py-3">Émission</th><th className="text-left px-5 py-3">Statut</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map(c => <tr key={c.numero} className="hover:bg-gray-50 cursor-pointer" onClick={() => goTo("certificat", { numero: c.numero })}>
              <td className="px-5 py-3 font-mono text-xs">{c.numero}</td><td className="px-5 py-3">{c.acheteur}</td><td className="px-5 py-3 text-gray-500">{(c.date_emission || "").slice(0, 10)}</td><td className="px-5 py-3"><Pill statut={c.statut} small /></td>
            </tr>)}
            {rows.length === 0 && <tr><td colSpan="4"><EmptyState icon="qrcode" text="Aucun certificat." /></td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================
   ZONES REGLEMENTEES (lecture PostGIS réelle)
   ============================================================ */
function ZonesReglementees({ api }) {
  const [zones, setZones] = useState([]); const [version, setVersion] = useState("");
  useEffect(() => { api("/zones").then(setZones); api("/zones/version").then(v => setVersion(v.version)); }, []);
  return (
    <div className="space-y-6 fade-in">
      <div className="card p-5 bg-white"><p className="font-bold text-gray-900">Cartographie des zones réglementées (PostGIS)</p><p className="text-xs text-gray-500 mt-1">Dernière mise à jour : {version ? String(version).slice(0, 10) : "—"}</p></div>
      <div className="card overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase"><tr><th className="text-left px-5 py-3">Zone</th><th className="text-left px-5 py-3">Type</th><th className="text-left px-5 py-3">Statut</th><th className="text-left px-5 py-3">Source</th></tr></thead>
          <tbody className="divide-y divide-gray-100">{zones.map(z => <tr key={z.id}><td className="px-5 py-3 font-medium">{z.nom}</td><td className="px-5 py-3 text-gray-500">{z.type}</td><td className="px-5 py-3"><Pill statut={z.statut} small /></td><td className="px-5 py-3 text-gray-500">{z.source}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400">Géométries stockées en PostgreSQL/PostGIS (colonnes GEOMETRY, index GIST) — vérification par ST_Contains en temps réel à chaque déclaration d'arbre.</p>
    </div>
  );
}

/* ============================================================
   FACTURATION
   ============================================================ */
function Facturation({ api, goTo }) {
  const [factures, setFactures] = useState([]); const [clients, setClients] = useState([]);
  const load = () => { api("/factures").then(setFactures); api("/clients").then(setClients); };
  useEffect(load, []);
  const payer = async (id) => { await api(`/factures/${id}/payer`, { method: "POST" }); load(); };
  const suspendre = async (clientId) => { await api(`/clients/${clientId}/suspendre`, { method: "POST" }); load(); };
  return (
    <div className="space-y-8 fade-in">
      <div>
        <h3 className="font-bold text-gray-800 mb-3">Grille tarifaire — 3 formules</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {Object.entries(FORMULES).map(([key, f]) => (
            <div key={key} className="card p-5 space-y-2 bg-white">
              <FormuleBadge f={key} /><p className="text-xs text-gray-500">{f.cible}</p>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">{fcfa(f.abonnement)}<span className="text-sm font-normal text-gray-400">/mois</span></p>
              <p className="text-xs text-gray-500">+ {fcfa(f.ouverture)} d'ouverture</p>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-bold text-gray-800 mb-3">Suivi des factures</h3>
        <div className="card overflow-hidden bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase"><tr><th className="text-left px-5 py-3">Client</th><th className="text-left px-5 py-3">Libellé</th><th className="text-left px-5 py-3">Montant</th><th className="text-left px-5 py-3">Statut</th><th></th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {factures.map(fac => {
                const client = clients.find(c => c.id === fac.client_id);
                return <tr key={fac.id}>
                  <td className="px-5 py-3 cursor-pointer hover:underline" onClick={() => client && goTo("fiche-client", { clientId: client.id })}>{client ? client.denomination : "—"}</td>
                  <td className="px-5 py-3 text-gray-600">{fac.libelle}</td>
                  <td className="px-5 py-3 font-semibold">{fcfa(Number(fac.montant))}</td>
                  <td className="px-5 py-3"><Pill statut={fac.statut} small /></td>
                  <td className="px-5 py-3 text-right">
                    {fac.statut !== "Payée" && <button onClick={() => payer(fac.id)} className="text-xs font-semibold text-green-700 hover:underline mr-3">Marquer payée</button>}
                    {fac.statut === "En retard" && client && <button onClick={() => suspendre(client.id)} className="text-xs font-semibold text-red-700 hover:underline">{client.statut_convention === "Suspendu" ? "Réactiver" : "Suspendre"}</button>}
                  </td>
                </tr>;
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   UTILISATEURS / AUDIT / VENTE / PARAMETRES
   ============================================================ */
function Utilisateurs({ api }) {
  const [users, setUsers] = useState([]); const [clients, setClients] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ nom: "", email: "", password: "", role: "pme", clientId: "", contact: "" });
  const load = () => { api("/utilisateurs").then(setUsers).catch(() => {}); api("/clients").then(setClients); };
  useEffect(load, []);
  const ajouter = async () => { await api("/utilisateurs", { method: "POST", body: JSON.stringify(form) }); setShowAdd(false); load(); };
  const roleLabel = { admin: "Administrateur GEC-CI", agent: "Agent GEC-CI", pme: "Utilisateur PME" };
  const roleColor = { admin: "bg-red-100 text-red-800 border-red-300", agent: "bg-yellow-100 text-yellow-800 border-yellow-300", pme: "bg-gray-100 text-gray-700 border-gray-300" };
  return (
    <div className="space-y-6 fade-in">
      <div className="flex justify-between items-center"><h3 className="font-bold text-gray-800">Comptes utilisateurs</h3><button onClick={() => setShowAdd(v => !v)} className="btn btn-primary text-sm"><Icon name="plus" className="w-4 h-4" />Nouvel utilisateur</button></div>
      {showAdd && <div className="card p-5 grid sm:grid-cols-2 gap-3 bg-white">
        <Field label="Nom"><input className="input" value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} /></Field>
        <Field label="Email"><input className="input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></Field>
        <Field label="Mot de passe"><input className="input" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} /></Field>
        <Field label="Rôle"><select className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}><option value="admin">Administrateur GEC-CI</option><option value="agent">Agent GEC-CI</option><option value="pme">Utilisateur PME</option></select></Field>
        <Field label="PME rattachée"><select className="input" value={form.clientId} onChange={e => setForm(f => ({ ...f, clientId: e.target.value }))}><option value="">—</option>{clients.map(c => <option key={c.id} value={c.id}>{c.denomination}</option>)}</select></Field>
        <Field label="Contact"><input className="input" value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value }))} /></Field>
        <button onClick={ajouter} className="btn btn-primary text-sm sm:col-span-2">Créer le compte</button>
      </div>}
      <div className="card overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase"><tr><th className="text-left px-5 py-3">Nom</th><th className="text-left px-5 py-3">Rôle</th><th className="text-left px-5 py-3">PME</th><th className="text-left px-5 py-3">Contact</th></tr></thead>
          <tbody className="divide-y divide-gray-100">{users.map(u => { const c = clients.find(cl => cl.id === u.client_id); return <tr key={u.id}><td className="px-5 py-3 font-medium">{u.nom}</td><td className="px-5 py-3"><span className={`tag ${roleColor[u.role]}`}>{roleLabel[u.role]}</span></td><td className="px-5 py-3 text-gray-500">{c ? c.denomination : "—"}</td><td className="px-5 py-3 text-gray-500">{u.contact}</td></tr>; })}</tbody>
        </table>
      </div>
    </div>
  );
}

function Audit({ api }) {
  const [logs, setLogs] = useState([]);
  useEffect(() => { api("/audit").then(setLogs); }, []);
  return (
    <div className="space-y-4 fade-in">
      <div className="card overflow-hidden bg-white">
        <ul className="divide-y divide-gray-100">{logs.map(l => <li key={l.id} className="px-5 py-3.5 flex items-start gap-3"><Icon name="clipboard" className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" /><div className="flex-1"><p className="text-sm font-medium text-gray-800">{l.action}</p><p className="text-xs text-gray-400 mt-0.5">{l.acteur} · {l.cible} · {fmtDateTime(l.date)}</p></div></li>)}</ul>
      </div>
    </div>
  );
}

function Vente() {
  const [valeurLot, setValeurLot] = useState(800000);
  const [probaSaisie, setProbaSaisie] = useState(15);
  const [formuleROI, setFormuleROI] = useState("CROISSANCE");
  const f = FORMULES[formuleROI];
  const coutAnnuelAbo = f.abonnement * 12 + f.ouverture;
  const perteAttendueSansGECCI = valeurLot * (probaSaisie / 100) * 12;
  const gainNet = perteAttendueSansGECCI - coutAnnuelAbo;
  return (
    <div className="space-y-8 fade-in max-w-4xl">
      <div className="card p-6 bg-gray-900 text-white">
        <p className="text-yellow-400 text-xs font-bold uppercase tracking-wide mb-2">Pitch DG / coopérative</p>
        <p className="text-lg leading-relaxed">« Aujourd'hui, chaque planche que tu vends sans papier, c'est une planche que la Gendarmerie peut saisir demain matin. GEC-CI ne te vend pas un document : on sécurise ton bois du premier coup de tronçonneuse jusqu'à la vente, avec une application qui parle même si tu ne sais pas lire, et qui marche même sans réseau en brousse. »</p>
      </div>
      <div className="card p-5 bg-white">
        <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Icon name="scale" className="w-4 h-4" />Simulateur ROI</h3>
        <Field label={`Valeur moyenne d'un lot saisi : ${fcfa(valeurLot)}`}><input type="range" min="100000" max="3000000" step="50000" value={valeurLot} onChange={e => setValeurLot(Number(e.target.value))} className="w-full" /></Field>
        <Field label={`Probabilité de saisie/mois sans GEC-CI : ${probaSaisie}%`}><input type="range" min="1" max="40" value={probaSaisie} onChange={e => setProbaSaisie(Number(e.target.value))} className="w-full" /></Field>
        <Field label="Formule proposée"><select className="input" value={formuleROI} onChange={e => setFormuleROI(e.target.value)}>{Object.keys(FORMULES).map(k => <option key={k}>{k}</option>)}</select></Field>
        <div className="mt-4 bg-gray-50 rounded-lg p-4 text-sm space-y-1.5">
          <p className="flex justify-between"><span className="text-gray-500">Coût annuel GEC-CI</span><b>{fcfa(coutAnnuelAbo)}</b></p>
          <p className="flex justify-between"><span className="text-gray-500">Perte annuelle estimée sans GEC-CI</span><b className="text-red-600">{fcfa(Math.round(perteAttendueSansGECCI))}</b></p>
          <p className="flex justify-between border-t border-gray-200 pt-1.5 mt-1.5"><span className="font-bold text-gray-800">Gain net estimé / an</span><b className={gainNet > 0 ? "text-green-700" : "text-red-600"}>{fcfa(Math.round(gainNet))}</b></p>
        </div>
      </div>
    </div>
  );
}

function Parametres({ base, setBase, user, onLogout }) {
  const [outbox, setOutbox] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const online = useOnline();

  const load = () => idbAll("outbox").then(setOutbox);
  useEffect(() => { load(); const t = setInterval(load, 3000); return () => clearInterval(t); }, []);

  const synchroniser = async () => {
    setSyncing(true); setSyncMsg("");
    try {
      const items = await idbAll("outbox");
      if (items.length === 0) { setSyncMsg("Rien à synchroniser."); setSyncing(false); return; }
      const token = localStorage.getItem("gecci_token");
      const r = await apiCall(base, token, "/sync", { method: "POST", body: JSON.stringify({ outbox: items }) });
      for (const res of r.results) if (res.ok) await idbDelete("outbox", res.clientUuid);
      setSyncMsg(`${r.results.filter(x => x.ok).length}/${r.results.length} éléments synchronisés.`);
      load();
    } catch (e) { setSyncMsg("Échec de synchronisation : " + e.message); }
    setSyncing(false);
  };

  return (
    <div className="max-w-xl space-y-6 fade-in">
      <div className="card p-6 space-y-3 bg-white">
        <h3 className="font-bold text-gray-800">Session</h3>
        <p className="text-sm text-gray-600">{user.nom} — {user.role}</p>
        <button onClick={onLogout} className="btn btn-outline text-sm"><Icon name="logout" className="w-4 h-4" />Se déconnecter</button>
      </div>
      <div className="card p-6 space-y-3 bg-white">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">{online ? <Icon name="wifi" className="w-4 h-4 text-green-600" /> : <Icon name="wifioff" className="w-4 h-4 text-red-600" />}Connectivité & synchronisation hors-ligne</h3>
        <p className="text-sm text-gray-600">Statut réseau : <b className={online ? "text-green-700" : "text-red-700"}>{online ? "En ligne" : "Hors-ligne"}</b></p>
        <p className="text-sm text-gray-600">File d'attente locale (IndexedDB) : <b>{outbox.length}</b> élément(s) en attente de synchronisation.</p>
        <button disabled={syncing || !online} onClick={synchroniser} className="btn btn-primary text-sm disabled:opacity-40">{syncing ? <Icon name="loader" className="w-4 h-4 animate-spin" /> : <Icon name="upload" className="w-4 h-4" />}Synchroniser maintenant</button>
        {syncMsg && <p className="text-xs text-gray-500">{syncMsg}</p>}
      </div>
      <div className="card p-6 space-y-3 bg-white">
        <h3 className="font-bold text-gray-800 flex items-center gap-2"><Icon name="server" className="w-4 h-4" />Serveur GEC-CI Pro</h3>
        <Field label="Adresse de l'API backend"><input className="input" value={base} onChange={e => setBase(e.target.value)} /></Field>
        <p className="text-xs text-gray-400">Backend Node.js/Express + PostgreSQL/PostGIS. Modifiez cette adresse pour pointer vers votre serveur de production.</p>
      </div>
    </div>
  );
}

/* ============================================================
   APP PRINCIPALE
   ============================================================ */
function App() {
  const [base, setBase] = useApiBase();
  const [token, setToken] = useState(localStorage.getItem("gecci_token"));
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("gecci_user")); } catch (e) { return null; } });
  const [screen, setScreen] = useState("dashboard");
  const [params, setParams] = useState({});
  const [navOpen, setNavOpen] = useState(false);
  const online = useOnline();
  const [outboxCount, setOutboxCount] = useState(0);

  useEffect(() => { idbAll("outbox").then(o => setOutboxCount(o.length)); const t = setInterval(() => idbAll("outbox").then(o => setOutboxCount(o.length)), 4000); return () => clearInterval(t); }, []);

  const goTo = (s, p = {}) => { setScreen(s); setParams(p); setNavOpen(false); window.scrollTo(0, 0); };
  const api = useCallback((path, opts) => apiCall(base, token, path, opts), [base, token]);
  const onLogin = (t, u) => { setToken(t); setUser(u); };
  const onLogout = () => { localStorage.removeItem("gecci_token"); localStorage.removeItem("gecci_user"); setToken(null); setUser(null); };

  if (!token || !user) return <Login base={base} setBase={setBase} onLogin={onLogin} />;

  const NAV = [
    { group: "Pilotage", items: [
      { id: "dashboard", label: "Tableau de bord", icon: "dashboard" },
      ...(user.role !== "pme" ? [{ id: "clients", label: "Clients (PME)", icon: "users" }] : []),
      { id: "vente", label: "Vente & argumentaire", icon: "megaphone" },
    ]},
    { group: "Traçabilité", items: [
      { id: "nouvel-arbre", label: "Nouvel arbre", icon: "tree" },
      { id: "registre-certificats", label: "Registre certificats", icon: "qrcode" },
      { id: "zones", label: "Zones réglementées", icon: "map" },
    ]},
    { group: "Gestion GEC-CI", items: [
      ...(user.role !== "pme" ? [{ id: "facturation", label: "Facturation", icon: "money" }, { id: "utilisateurs", label: "Utilisateurs & rôles", icon: "users" }, { id: "audit", label: "Journal d'audit", icon: "clipboard" }] : []),
      { id: "parametres", label: "Paramètres & sync", icon: "settings" },
    ]},
  ];

  const activeGroup = (id) => screen === id || (id === "clients" && ["fiche-client","nouveau-client","fiche-site","nouveau-site","nouvelle-transaction","doc-declaration","doc-accord","doc-convention","certificat"].includes(screen));

  let ScreenComp = null;
  switch (screen) {
    case "dashboard": ScreenComp = <Dashboard api={api} goTo={goTo} user={user} />; break;
    case "clients": ScreenComp = <ClientsList api={api} goTo={goTo} />; break;
    case "nouveau-client": ScreenComp = <NouveauClientWizard api={api} goTo={goTo} />; break;
    case "fiche-client": ScreenComp = <FicheClient api={api} params={params} goTo={goTo} />; break;
    case "nouveau-site": ScreenComp = <NouveauSite api={api} params={params} goTo={goTo} />; break;
    case "fiche-site": ScreenComp = <FicheSite api={api} params={params} goTo={goTo} />; break;
    case "nouvel-arbre": ScreenComp = <NouvelArbre api={api} params={params} goTo={goTo} online={online} />; break;
    case "phases": ScreenComp = <SuiviPhases api={api} params={params} goTo={goTo} />; break;
    case "nouvelle-transaction": ScreenComp = <NouvelleTransaction api={api} params={params} goTo={goTo} />; break;
    case "doc-declaration": ScreenComp = <DocDeclaration api={api} params={params} goTo={goTo} />; break;
    case "doc-accord": ScreenComp = <DocAccord api={api} params={params} goTo={goTo} />; break;
    case "doc-convention": ScreenComp = <DocConvention api={api} params={params} goTo={goTo} />; break;
    case "certificat": ScreenComp = <Certificat api={api} params={params} goTo={goTo} user={user} />; break;
    case "registre-certificats": ScreenComp = <RegistreCertificats api={api} goTo={goTo} />; break;
    case "zones": ScreenComp = <ZonesReglementees api={api} />; break;
    case "facturation": ScreenComp = <Facturation api={api} goTo={goTo} />; break;
    case "utilisateurs": ScreenComp = <Utilisateurs api={api} />; break;
    case "audit": ScreenComp = <Audit api={api} />; break;
    case "vente": ScreenComp = <Vente />; break;
    case "parametres": ScreenComp = <Parametres base={base} setBase={setBase} user={user} onLogout={onLogout} />; break;
    default: ScreenComp = <Dashboard api={api} goTo={goTo} user={user} />;
  }

  const titles = { dashboard: "Tableau de bord GEC-CI", clients: "Clients affiliés (PME)", "nouveau-client": "Affiliation d'un nouveau client", "fiche-client": "Fiche client", "nouveau-site": "Nouveau site", "fiche-site": "Fiche site", "nouvel-arbre": "Nouvel arbre — capture GPS", phases: "Suivi des phases", "nouvelle-transaction": "Nouvelle transaction", "doc-declaration": "Déclaration sous-préfectorale", "doc-accord": "Accord de droit de coupe", "doc-convention": "Convention d'accompagnement", certificat: "Certificat d'origine", "registre-certificats": "Registre des certificats", zones: "Zones réglementées", facturation: "Facturation", utilisateurs: "Utilisateurs & rôles", audit: "Journal d'audit", vente: "Vente & argumentaire", parametres: "Paramètres & synchronisation" };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <aside className={`no-print bg-gray-900 text-white w-72 flex-shrink-0 fixed lg:sticky top-0 h-screen overflow-y-auto z-40 transition-transform ${navOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-5 border-b border-gray-800"><p className="font-extrabold text-lg tracking-tight"><span className="text-yellow-400">GEC-CI</span> Pro</p><p className="text-[11px] text-gray-400 mt-0.5">Backend Node.js + PostgreSQL/PostGIS</p></div>
        <nav className="p-3 space-y-5">
          {NAV.map(g => (
            <div key={g.group}>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider px-3 mb-1.5">{g.group}</p>
              <div className="space-y-0.5">{g.items.map(it => (
                <button key={it.id} onClick={() => goTo(it.id)} className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeGroup(it.id) ? "bg-yellow-500 text-gray-900 font-semibold" : "text-gray-300 hover:bg-gray-800"}`}><Icon name={it.icon} className="w-4 h-4" />{it.label}</button>
              ))}</div>
            </div>
          ))}
        </nav>
        <div className="p-4 mt-4 mx-3 rounded-xl bg-gray-800 text-[11px] text-gray-400">
          {user.nom}<br/>{user.role}
          {outboxCount > 0 && <div className="mt-2 text-purple-300 flex items-center gap-1"><Icon name="upload" className="w-3.5 h-3.5" />{outboxCount} en attente</div>}
        </div>
      </aside>
      {navOpen && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden no-print" onClick={() => setNavOpen(false)} />}
      <div className="flex-1 min-w-0">
        <header className="no-print bg-white border-b border-gray-200 sticky top-0 z-20">
          <div className="px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button className="lg:hidden text-gray-500" onClick={() => setNavOpen(true)}><Icon name="dashboard" className="w-5 h-5" /></button>
              <h1 className="font-bold text-gray-900 text-lg truncate">{titles[screen] || "GEC-CI Pro"}</h1>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {!online && <span className="tag bg-red-50 text-red-700 border-red-300"><Icon name="wifioff" className="w-3.5 h-3.5" />Hors-ligne</span>}
              {outboxCount > 0 && <button onClick={() => goTo("parametres")} className="tag bg-purple-50 text-purple-700 border-purple-300"><Icon name="upload" className="w-3.5 h-3.5" />{outboxCount}</button>}
            </div>
          </div>
        </header>
        <main className="p-5 lg:p-8 max-w-7xl">{ScreenComp}</main>
        <footer className="no-print text-center text-[11px] text-gray-400 py-8">GEC-CI Pro — Backend Node.js/Express + PostgreSQL/PostGIS. Application pilote conforme au Manuel Opérationnel et aux Annexes A à F.</footer>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
