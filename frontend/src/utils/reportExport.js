/**
 * Helpers d'exportation (Excel/CSV et PDF) pour le Registre Phytosanitaire.
 */

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return String(dateStr).split('T')[0];
};

const escapeHtml = (value) => {
  return String(value ?? '-')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const computeRowData = (app) => {
  const dateAff = formatDate(app.date_application);
  const cultureNom = app.culture?.nom || '-';
  const cultureType = app.culture?.type || '-';
  const cultureSurface = app.culture?.superficie || app.culture?.surface || '-';
  const trtNom = app.traitement?.nom_commercial || app.traitement?.nom || '-';
  const trtMatiere = app.traitement?.matiere_active || app.traitement?.produit || '-';
  const trtDose = app.dose_reelle || app.traitement?.dose_recommandee || app.traitement?.dosage || '-';
  const trtDar = app.traitement?.delai_avant_recolte ?? 7;
  const obs = app.controle_remarques || app.observations || app.remarques || '-';

  let statusText = 'En attente DAR';
  let statusVariant = 'amber';

  if (app.controle_valide) {
    statusText = app.resultat ? `Validé (${app.resultat})` : 'Validé';
    statusVariant = app.resultat === 'inefficace' ? 'red' : app.resultat === 'partiel' ? 'amber' : 'green';
  } else if (dateAff !== '-') {
    const dueDate = new Date(`${dateAff}T00:00:00`);
    dueDate.setDate(dueDate.getDate() + Number(trtDar));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) {
      statusText = 'À contrôler (DAR échu)';
      statusVariant = 'amber';
    } else {
      statusText = `DAR en cours (${diffDays}j)`;
      statusVariant = 'blue';
    }
  }

  return {
    id: app.id,
    dateAff,
    cultureNom,
    cultureType,
    cultureSurface,
    trtNom,
    trtMatiere,
    trtDose,
    trtDar,
    statusText,
    statusVariant,
    obs,
    isValidated: Boolean(app.controle_valide),
  };
};

export const exportHistoriquesExcel = (applications = []) => {
  const headers = [
    'ID',
    "Date d'intervention",
    'Culture traitée',
    'Type de culture',
    'Superficie (ha)',
    'Traitement appliqué',
    'Matière active',
    'Dose réelle',
    'DAR (jours)',
    'Statut du contrôle',
    'Observations',
  ];

  const escapeCsv = (val) => {
    const str = String(val ?? '-').replace(/\r?\n/g, ' ');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = applications.map((app) => {
    const r = computeRowData(app);
    return [
      `#${r.id}`,
      r.dateAff,
      r.cultureNom,
      r.cultureType,
      r.cultureSurface,
      r.trtNom,
      r.trtMatiere,
      r.trtDose,
      r.trtDar,
      r.statusText,
      r.obs,
    ]
      .map(escapeCsv)
      .join(';');
  });

  // BOM UTF-8 pour ouverture directe dans Excel avec les accents français intacts
  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(';'), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const todayStr = new Date().toISOString().split('T')[0];
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `registre-phytosanitaire-${todayStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportHistoriquesPdf = (applications = []) => {
  const rows = applications.map(computeRowData);
  const totalCount = rows.length;
  const validatedCount = rows.filter((r) => r.isValidated).length;
  const pendingCount = totalCount - validatedCount;
  const totalSurface = rows.reduce((sum, r) => {
    const num = parseFloat(r.cultureSurface);
    return Number.isFinite(num) ? sum + num : sum;
  }, 0);

  const generatedAt = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const tableRowsHtml =
    rows.length === 0
      ? `<tr><td colspan="11" style="text-align:center;padding:24px;color:#64748b;">Aucune intervention enregistrée.</td></tr>`
      : rows
          .map(
            (r) => `
      <tr>
        <td class="col-id">#${escapeHtml(r.id)}</td>
        <td>${escapeHtml(r.dateAff)}</td>
        <td><strong>${escapeHtml(r.cultureNom)}</strong></td>
        <td>${escapeHtml(r.cultureType)}</td>
        <td>${r.cultureSurface !== '-' ? `${escapeHtml(r.cultureSurface)} ha` : '-'}</td>
        <td><strong>${escapeHtml(r.trtNom)}</strong></td>
        <td>${escapeHtml(r.trtMatiere)}</td>
        <td>${escapeHtml(r.trtDose)}</td>
        <td><span class="pill blue">${escapeHtml(r.trtDar)} j</span></td>
        <td><span class="pill ${r.statusVariant}">${escapeHtml(r.statusText)}</span></td>
        <td class="col-obs">${escapeHtml(r.obs)}</td>
      </tr>`
          )
          .join('');

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>Registre Phytosanitaire Officiel</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 12mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      font-family: 'Segoe UI', Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
    }
    .pdf-header {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #f8fafc;
      border: 1px solid #dbe4f0;
      border-radius: 16px;
      padding: 18px 24px 18px 118px;
      margin-bottom: 16px;
      overflow: hidden;
      min-height: 92px;
    }
    .pdf-corner {
      position: absolute;
      top: 0;
      left: 0;
      width: 106px;
      height: 100%;
    }
    .pdf-logo-badge {
      position: absolute;
      top: 50%;
      left: 18px;
      transform: translateY(-50%);
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: #0b2347;
      border: 2px solid rgba(132, 204, 22, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .pdf-title-wrap {
      border-left: 2.5px solid #07162c;
      padding-left: 14px;
    }
    .pdf-eyebrow {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #65a30d;
      margin-bottom: 3px;
    }
    .pdf-title {
      font-size: 20px;
      font-weight: 800;
      color: #07162c;
      margin: 0 0 3px 0;
    }
    .pdf-sub {
      font-size: 11.5px;
      color: #475569;
      margin: 0;
    }
    .pdf-meta {
      text-align: right;
      font-size: 11px;
      color: #334155;
      z-index: 1;
    }
    .pdf-meta strong {
      display: block;
      color: #07162c;
      font-size: 12px;
      margin-bottom: 2px;
    }
    .pdf-leaf-bg {
      position: absolute;
      right: 14px;
      bottom: -8px;
      opacity: 0.12;
      pointer-events: none;
    }
    .kpi-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 16px;
    }
    .kpi-box {
      background: #ffffff;
      border: 1px solid #dbe4f0;
      border-top: 3px solid #84cc16;
      border-radius: 10px;
      padding: 10px 14px;
    }
    .kpi-box.blue { border-top-color: #2563eb; }
    .kpi-box.amber { border-top-color: #ea580c; }
    .kpi-val {
      font-size: 18px;
      font-weight: 800;
      color: #07162c;
    }
    .kpi-lbl {
      font-size: 10.5px;
      font-weight: 600;
      color: #64748b;
      margin-top: 2px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5px;
      border: 1px solid #dbe4f0;
      border-radius: 10px;
      overflow: hidden;
    }
    thead th {
      background: #07162c;
      color: #ffffff;
      text-align: left;
      padding: 9px 8px;
      font-weight: 700;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }
    tbody td {
      padding: 8px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: middle;
    }
    tbody tr:nth-child(even) {
      background: #f8fafc;
    }
    .col-id {
      font-weight: 700;
      color: #475569;
      white-space: nowrap;
    }
    .col-obs {
      max-width: 180px;
      color: #334155;
    }
    .pill {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 700;
      white-space: nowrap;
      border: 1px solid transparent;
    }
    .pill.green { background: #dcfce7; color: #166534; border-color: #86efac; }
    .pill.blue { background: #dbeafe; color: #1e40af; border-color: #93c5fd; }
    .pill.amber { background: #fef3c7; color: #92400e; border-color: #fcd34d; }
    .pill.red { background: #fee2e2; color: #991b1b; border-color: #fca5a5; }
    .pdf-footer {
      margin-top: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
      padding-top: 8px;
    }
  </style>
</head>
<body>
  <div class="pdf-header">
    <svg class="pdf-corner" viewBox="0 0 110 100" preserveAspectRatio="none" fill="none">
      <path d="M0,0 L94,0 C106,45 92,82 54,100 L0,100 Z" fill="#84cc16" />
      <path d="M0,0 L86,0 C98,44 84,78 48,96 L0,96 Z" fill="#07162c" />
    </svg>
    <div class="pdf-logo-badge">
      <!-- Logo Plante Gestion Phytosanitaire -->
      <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
        <path d="M6 26C6 26 8 10 22 6C22 6 23 16 14 22C11 24 8 25 6 26Z" fill="#84cc16" />
        <path d="M15 25C15 25 18 14 28 11C28 11 28.5 19 21 23C19 24 16.5 24.8 15 25Z" fill="#bef264" />
      </svg>
    </div>
    <div class="pdf-title-wrap">
      <div class="pdf-eyebrow">Gestion Phytosanitaire • Document Officiel</div>
      <h1 class="pdf-title">Registre Phytosanitaire &amp; Suivi des Interventions</h1>
      <p class="pdf-sub">Traçabilité des cultures traitées, matières actives, doses appliquées et contrôles DAR</p>
    </div>
    <div class="pdf-meta">
      <strong>Édité le ${escapeHtml(generatedAt)}</strong>
      <span>${totalCount} intervention(s) enregistrée(s)</span>
    </div>
    <svg class="pdf-leaf-bg" width="90" height="70" viewBox="0 0 32 32" fill="none">
      <path d="M6 26C6 26 8 10 22 6C22 6 23 16 14 22C11 24 8 25 6 26Z" fill="#84cc16" />
      <path d="M15 25C15 25 18 14 28 11C28 11 28.5 19 21 23C19 24 16.5 24.8 15 25Z" fill="#22c55e" />
    </svg>
  </div>

  <div class="kpi-row">
    <div class="kpi-box blue">
      <div class="kpi-val">${totalCount}</div>
      <div class="kpi-lbl">Total Interventions</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-val">${validatedCount}</div>
      <div class="kpi-lbl">Contrôles Validés</div>
    </div>
    <div class="kpi-box amber">
      <div class="kpi-val">${pendingCount}</div>
      <div class="kpi-lbl">DAR En cours / À contrôler</div>
    </div>
    <div class="kpi-box blue">
      <div class="kpi-val">${totalSurface.toFixed(1)} ha</div>
      <div class="kpi-lbl">Surface cumulée traitée</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Date</th>
        <th>Culture</th>
        <th>Type</th>
        <th>Surface</th>
        <th>Traitement</th>
        <th>Matière active</th>
        <th>Dose réelle</th>
        <th>DAR</th>
        <th>Statut</th>
        <th>Observations</th>
      </tr>
    </thead>
    <tbody>
      ${tableRowsHtml}
    </tbody>
  </table>

  <div class="pdf-footer">
    <span>Application de Gestion Phytosanitaire — Registre de traçabilité</span>
    <span>Généré automatiquement le ${escapeHtml(generatedAt)}</span>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();

  iframe.onload = () => {
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1000);
    }, 150);
  };
};

