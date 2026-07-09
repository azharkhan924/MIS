export interface ExportTemplateSettings {
  template: 'classic' | 'modern' | 'minimal'
  orientation: 'portrait' | 'landscape'
  showLogo: boolean
  headerAlignment: 'left' | 'center'
}

export const DEFAULT_EXPORT_SETTINGS: ExportTemplateSettings = {
  template: 'modern',
  orientation: 'landscape',
  showLogo: true,
  headerAlignment: 'center'
}

export function getExportSettings(): ExportTemplateSettings {
  const stored = localStorage.getItem('school_erp_export_settings')
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch (e) {
      return DEFAULT_EXPORT_SETTINGS
    }
  }
  return DEFAULT_EXPORT_SETTINGS
}

export function saveExportSettings(settings: ExportTemplateSettings) {
  localStorage.setItem('school_erp_export_settings', JSON.stringify(settings))
}

const TEMPLATE_STYLES = {
  classic: `
    body {
      font-family: 'Georgia', serif;
      color: #1a1a1a;
      margin: 0;
      padding: 20px;
    }
    .header-container {
      border-bottom: 3px double #1e293b;
      padding-bottom: 15px;
      margin-bottom: 25px;
    }
    .school-title {
      font-size: 24px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #0f172a;
    }
    .school-info {
      font-size: 12px;
      font-style: italic;
      color: #475569;
      margin-top: 5px;
    }
    .document-title {
      font-size: 18px;
      font-weight: bold;
      text-align: center;
      margin: 20px 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 15px;
    }
    th, td {
      border: 1px solid #1e293b;
      padding: 8px 12px;
      text-align: left;
      font-size: 12px;
    }
    th {
      background-color: #f1f5f9;
      font-weight: bold;
      text-transform: uppercase;
    }
    .grid-cell-empty {
      background-color: #fafafa;
    }
  `,
  modern: `
    body {
      font-family: 'Outfit', 'Inter', system-ui, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 30px;
      background-color: #fff;
    }
    .header-container {
      display: flex;
      flex-direction: column;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .school-title {
      font-size: 26px;
      font-weight: 800;
      color: #4f46e5;
      letter-spacing: -0.5px;
    }
    .school-info {
      font-size: 13px;
      color: #64748b;
      margin-top: 6px;
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
    }
    .document-title {
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
      margin: 15px 0 25px 0;
      border-left: 4px solid #4f46e5;
      padding-left: 12px;
    }
    table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      margin-top: 15px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid #e2e8f0;
    }
    th, td {
      padding: 12px 16px;
      text-align: left;
      font-size: 13px;
      border-bottom: 1px solid #e2e8f0;
      border-right: 1px solid #e2e8f0;
    }
    th:last-child, td:last-child {
      border-right: none;
    }
    tr:last-child td {
      border-bottom: none;
    }
    th {
      background-color: #f8fafc;
      font-weight: 600;
      color: #475569;
    }
    .grid-cell-occupied {
      background-color: #e0e7ff;
      border-left: 3px solid #4f46e5;
    }
    .grid-cell-empty {
      background-color: #ffffff;
      color: #94a3b8;
    }
  `,
  minimal: `
    body {
      font-family: monospace;
      color: #000;
      margin: 0;
      padding: 15px;
    }
    .header-container {
      border-bottom: 1px solid #000;
      padding-bottom: 10px;
      margin-bottom: 20px;
    }
    .school-title {
      font-size: 20px;
      font-weight: bold;
    }
    .school-info {
      font-size: 11px;
      color: #333;
      margin-top: 4px;
    }
    .document-title {
      font-size: 15px;
      font-weight: bold;
      margin: 15px 0;
      text-decoration: underline;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    th, td {
      border: 1px solid #000;
      padding: 6px 10px;
      text-align: left;
      font-size: 11px;
    }
    th {
      font-weight: bold;
      background-color: #f3f4f6;
    }
  `
}

export function printExportHTML(
  title: string,
  contentHtml: string,
  systemSettings?: Record<string, string>
) {
  const settings = getExportSettings()
  const schoolName = systemSettings?.schoolName || 'Minha International School'
  const schoolAddress = systemSettings?.schoolAddress || 'School Address, Main Campus'
  const schoolPhone = systemSettings?.schoolPhone || 'Contact: +91-XXXX-XXXX'
  const schoolEmail = systemSettings?.schoolEmail || 'info@minha-school.edu'

  const alignmentClass = settings.headerAlignment === 'center' ? 'text-align: center; justify-content: center;' : ''

  // Create printable page HTML
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    alert('Please allow popups to export PDFs')
    return
  }

  const logoHtml = settings.showLogo 
    ? `<div style="margin-bottom: 10px; display: inline-flex; align-items: center; justify-content: center; width: 45px; height: 45px; background: #4f46e5; color: white; font-weight: bold; border-radius: 8px; font-size: 20px;">M</div>`
    : ''

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          @media print {
            @page {
              size: ${settings.orientation};
              margin: 15mm;
            }
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .no-print {
              display: none !important;
            }
          }
          ${TEMPLATE_STYLES[settings.template]}
          
          /* Utility Styles */
          .flex-center {
            display: flex;
            flex-direction: column;
            align-items: ${settings.headerAlignment === 'center' ? 'center' : 'flex-start'};
            ${alignmentClass}
          }
          .meta-footer {
            margin-top: 40px;
            border-top: 1px dashed #cbd5e1;
            padding-top: 12px;
            font-size: 11px;
            color: #64748b;
            display: flex;
            justify-content: space-between;
          }
          .notice-badge {
            display: inline-block;
            padding: 4px 8px;
            font-size: 11px;
            font-weight: 600;
            border-radius: 4px;
            margin-bottom: 12px;
            text-transform: uppercase;
          }
          .badge-exam { background: #fee2e2; color: #991b1b; }
          .badge-general { background: #e0f2fe; color: #075985; }
          .badge-fee { background: #fef3c7; color: #92400e; }
          .badge-event { background: #f3e8ff; color: #6b21a8; }
          .badge-holiday { background: #ecfdf5; color: #065f46; }
        </style>
      </head>
      <body>
        <div class="header-container flex-center">
          ${logoHtml}
          <div class="school-title">${schoolName}</div>
          <div class="school-info" style="${alignmentClass}">
            <span>${schoolAddress}</span>
            <span>| ${schoolPhone}</span>
            <span>| ${schoolEmail}</span>
          </div>
        </div>

        <div class="document-title">${title}</div>

        <div class="content-body">
          ${contentHtml}
        </div>

        <div class="meta-footer">
          <span>Generated by Minha School ERP</span>
          <span>Date: ${new Date().toLocaleString()}</span>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          }
        </script>
      </body>
    </html>
  `

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
}
