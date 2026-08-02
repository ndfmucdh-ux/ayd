// AYD Health — canonical rich HTML email template (table-based, 600px, ES primary).
// Brand: forest #0A3D33, cream #FAF7F0, gold #C9A24B.
// Shared by: stripeWebhook (purchase), welcomeNewUser (welcome), sendTestEmail (test).

export const SITE_BASE = 'https://aydsupplements.com';
export const LOGO_URL = 'https://media.base44.com/images/public/69f847987f81cbbdb38ba23b/0025ab6ee_IMG_1879.jpeg';

const FOREST = '#0A3D33';
const CREAM = '#FAF7F0';
const GOLD = '#C9A24B';
const SAGE_BG = '#E7F0EA';
const MUTED = '#8A968F';
const TEXT_DARK = '#12241F';
const BORDER = '#E4DFD2';
const PAGE_BG = '#EDEAE0';

// Serve product images through the Base44 media CDN with resizing so they get a
// proper image/* content-type and small payload (Gmail/Outlook render reliably).
export function cdnImage(url, w = 400, h = 400) {
  if (!url) return '';
  if (url.includes('media.base44.com')) {
    return url.replace(
      /^(https:\/\/media\.base44\.com\/images\/public\/[^/]+\/)([^/?]+)(\?.*)?$/,
      `$1v1/fill/w_${w},h_${h}/$2`
    );
  }
  // S3 (pe56d) URLs serve binary/octet-stream and may not render in all clients;
  // pass through as-is until migrated to base44 media.
  return url;
}

export function formatOrderNumber(id) {
  const tail = String(id || '').slice(-6).toUpperCase();
  return `AYD-${tail}`;
}

function money(n) {
  return (Math.round((Number(n) || 0) * 100) / 100).toFixed(2);
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function lineItemRow(item) {
  const img = cdnImage(item.image, 96, 96) || LOGO_URL;
  return `<table role="presentation" width="100%"><tbody><tr>
<td width="56" valign="top"><img src="${esc(img)}" width="48" height="48" alt="" style="border-radius:10px;background:#F1EEE4;display:block;"></td>
<td valign="middle" style="padding-left:12px;">
<div style="color:${TEXT_DARK};font-size:14px;font-weight:600;">${esc(item.name)}</div>
<div style="color:${MUTED};font-size:12px;margin-top:2px;">Cantidad: ${item.qty}</div>
</td>
<td align="right" valign="middle" style="color:${TEXT_DARK};font-size:14px;font-weight:700;">$${money(item.price * item.qty)}</td>
</tr></tbody></table>`;
}

function suggestionCard(s) {
  const img = cdnImage(s.image, 400, 300) || LOGO_URL;
  return `<td width="50%" valign="top" style="padding:0 6px;">
<table role="presentation" width="100%" style="background:#FFFFFF;border:1px solid ${BORDER};border-radius:14px;overflow:hidden;">
<tbody><tr><td style="padding:0;"><a href="${esc(s.url)}"><img src="${esc(img)}" width="100%" alt="${esc(s.name)}" style="display:block;width:100%;height:150px;object-fit:cover;background:#F1EEE4;"></a></td></tr>
<tr><td style="padding:14px 14px 16px 14px;">
<div style="color:${MUTED};font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">${esc(s.category)}</div>
<div style="color:${TEXT_DARK};font-size:14px;font-weight:700;margin:4px 0 8px 0;line-height:1.3;">${esc(s.name)}</div>
<table role="presentation" width="100%"><tbody><tr>
<td style="color:${FOREST};font-size:15px;font-weight:800;">$${money(s.price)}</td>
<td align="right"><a href="${esc(s.url)}" style="display:inline-block;background:${SAGE_BG};color:${FOREST};font-size:12px;font-weight:700;text-decoration:none;padding:8px 14px;border-radius:999px;">Ver</a></td>
</tr></tbody></table>
</td></tr></tbody></table>
</td>`;
}

function suggestionsGrid(items) {
  const rows = [];
  for (let i = 0; i < items.length; i += 2) {
    const pair = items.slice(i, i + 2);
    rows.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${i > 0 ? 'margin-top:12px;' : ''}"><tbody><tr>
${pair[0] ? suggestionCard(pair[0]) : '<td width="50%"></td>'}
${pair[1] ? suggestionCard(pair[1]) : '<td width="50%"></td>'}
</tr></tbody></table>`);
  }
  return rows.join('');
}

function header() {
  return `<tr><td style="background-color:${FOREST};padding:32px 40px;text-align:center;">
<img src="${LOGO_URL}" width="64" height="64" alt="AYD Health" style="display:inline-block;border-radius:50%;border:2px solid ${GOLD};">
<div style="color:#FFFFFF;font-size:22px;font-weight:700;letter-spacing:0.5px;margin-top:12px;">AYD Health</div>
<div style="color:${GOLD};font-size:11px;font-weight:600;letter-spacing:3px;text-transform:uppercase;margin-top:4px;">Natural Supplements</div>
</td></tr>`;
}

function subscribeBanner(subscribeUrl) {
  return `<tr><td style="padding:24px 40px 8px 40px;">
<table role="presentation" width="100%" style="background-color:${FOREST};border-radius:14px;"><tbody><tr>
<td style="padding:22px 24px;">
<div style="color:${GOLD};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Subscribe &amp; Save</div>
<div style="color:#FFFFFF;font-size:16px;font-weight:700;margin:6px 0 2px 0;">Ahorra 15% en cada entrega</div>
<div style="color:#B9C9C1;font-size:13px;line-height:1.5;">Nunca te quedes sin tus esenciales. Pausa o cancela cuando quieras.</div>
</td>
<td align="right" style="padding:22px 24px;" valign="middle">
<a href="${esc(subscribeUrl)}" style="display:inline-block;background:${GOLD};color:${TEXT_DARK};font-size:13px;font-weight:800;text-decoration:none;padding:12px 20px;border-radius:999px;white-space:nowrap;">Activar</a>
</td>
</tr></tbody></table>
</td></tr>`;
}

function footer(d) {
  return `<tr><td style="padding:32px 40px 36px 40px;text-align:center;">
<div style="height:1px;background-color:${BORDER};margin-bottom:24px;"></div>
<div style="color:${FOREST};font-size:15px;font-weight:700;">AYD Health</div>
<div style="color:${MUTED};font-size:12px;margin:6px 0 16px 0;">Bienestar natural, respaldado por la ciencia.</div>
<a href="${esc(d.shopUrl)}" style="color:${FOREST};font-size:12px;font-weight:600;text-decoration:none;margin:0 10px;">Tienda</a>
<a href="${esc(d.learnUrl)}" style="color:${FOREST};font-size:12px;font-weight:600;text-decoration:none;margin:0 10px;">Aprende</a>
<a href="${esc(d.accountUrl)}" style="color:${FOREST};font-size:12px;font-weight:600;text-decoration:none;margin:0 10px;">Mi cuenta</a>
<p style="color:#A9B3AD;font-size:11px;line-height:1.6;margin:20px auto 0 auto;max-width:420px;">Las declaraciones no han sido evaluadas por la FDA y no están destinadas a diagnosticar, tratar, curar o prevenir ninguna enfermedad.<br>© 2026 AYD Health · aydsupplements.com</p>
</td></tr>`;
}

function shell(inner) {
  return `<!DOCTYPE html><html lang="es"><body style="margin:0;padding:0;background-color:${PAGE_BG};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${PAGE_BG};padding:24px 0;">
<tbody><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background-color:${CREAM};border-radius:20px;overflow:hidden;box-shadow:0 8px 30px rgba(10,61,51,0.12);">
<tbody>${inner}</tbody></table>
</td></tr></tbody></table>
</body></html>`;
}

// ── PURCHASE THANK-YOU ──
export function renderPurchaseEmail(d) {
  const preheader = '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Tu pedido está confirmado. Gracias por elegir bienestar natural con AYD Health.</div>';
  const itemRows = (d.items || []).map(lineItemRow).join('<div style="height:1px;background-color:#EEE9DD;margin:14px 0;"></div>');

  const inner =
    preheader +
    header() +
    `<tr><td style="padding:40px 40px 24px 40px;text-align:center;">
<div style="display:inline-block;background-color:${SAGE_BG};color:${FOREST};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:7px 16px;border-radius:999px;">Pedido confirmado</div>
<h1 style="color:${TEXT_DARK};font-size:28px;font-weight:700;margin:20px 0 10px 0;line-height:1.25;">¡Gracias por tu compra, ${esc(d.firstName)}!</h1>
<p style="color:#4A5A54;font-size:15px;line-height:1.6;margin:0 auto;max-width:440px;">Tu bienestar está en camino. Hemos recibido tu pedido y lo estamos preparando con el mismo cuidado con el que formulamos cada suplemento: pureza sin concesiones.</p>
</td></tr>` +
    `<tr><td style="padding:0 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#FFFFFF;border:1px solid ${BORDER};border-radius:14px;">
<tbody><tr><td style="padding:20px 22px;">
<table role="presentation" width="100%"><tbody><tr>
<td style="color:${MUTED};font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Pedido</td>
<td align="right" style="color:${FOREST};font-size:13px;font-weight:700;">#${esc(d.orderNumber)}</td>
</tr></tbody></table>
<div style="height:1px;background-color:#EEE9DD;margin:14px 0;"></div>
${itemRows}
<table role="presentation" width="100%"><tbody>
<tr><td style="color:#4A5A54;font-size:13px;padding:2px 0;">Subtotal</td><td align="right" style="color:#4A5A54;font-size:13px;">$${money(d.subtotal)}</td></tr>
<tr><td style="color:#4A5A54;font-size:13px;padding:2px 0;">Envío</td><td align="right" style="color:#4A5A54;font-size:13px;">${d.shipping ? '$' + money(d.shipping) : 'Gratis'}</td></tr>
<tr><td style="color:${TEXT_DARK};font-size:15px;font-weight:700;padding-top:8px;">Total</td><td align="right" style="color:${FOREST};font-size:17px;font-weight:800;padding-top:8px;">$${money(d.total)}</td></tr>
</tbody></table>
</td></tr></tbody></table>
</td></tr>` +
    `<tr><td style="padding:24px 40px 8px 40px;text-align:center;">
<a href="${esc(d.orderUrl)}" style="display:inline-block;background-color:${FOREST};color:#FFFFFF;font-size:15px;font-weight:700;text-decoration:none;padding:15px 40px;border-radius:999px;">Ver mi pedido</a>
</td></tr>` +
    (d.suggestions && d.suggestions.length
      ? `<tr><td style="padding:28px 40px 8px 40px;">
<div style="text-align:center;">
<div style="color:${GOLD};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Continúa tu bienestar</div>
<h2 style="color:${TEXT_DARK};font-size:19px;font-weight:700;margin:8px 0 4px 0;">También te puede gustar</h2>
<p style="color:${MUTED};font-size:13px;margin:0 0 20px 0;">Suplementos naturales respaldados por la ciencia</p>
</div>
${suggestionsGrid(d.suggestions)}
</td></tr>`
      : '') +
    subscribeBanner(d.subscribeUrl) +
    footer(d);

  const text = `¡Gracias por tu compra, ${d.firstName}!

Pedido #${d.orderNumber}
${(d.items || []).map(i => `• ${i.name} ×${i.qty} — $${money(i.price * i.qty)}`).join('\n')}

Subtotal: $${money(d.subtotal)}
Envío: ${d.shipping ? '$' + money(d.shipping) : 'Gratis'}
Total: $${money(d.total)}

Ver mi pedido: ${d.orderUrl}

También te puede gustar:
${(d.suggestions || []).map(s => `• ${s.name} (${s.category}) — $${money(s.price)} → ${s.url}`).join('\n')}

Subscribe & Save — Ahorra 15% en cada entrega: ${d.subscribeUrl}

AYD Health · Bienestar natural, respaldado por la ciencia.
Las declaraciones no han sido evaluada por la FDA.
© 2026 AYD Health · aydsupplements.com`;

  return { html: shell(inner), text };
}

// ── WELCOME / REGISTRATION ──
export function renderWelcomeEmail(d) {
  const preheader = '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Bienvenido a AYD Health. Tu viaje de bienestar natural comienza aquí.</div>';
  const inner =
    preheader +
    header() +
    `<tr><td style="padding:40px 40px 16px 40px;text-align:center;">
<div style="display:inline-block;background-color:${SAGE_BG};color:${FOREST};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:7px 16px;border-radius:999px;">Bienvenido</div>
<h1 style="color:${TEXT_DARK};font-size:28px;font-weight:700;margin:20px 0 10px 0;line-height:1.25;">Hola, ${esc(d.firstName)} 👋</h1>
<p style="color:#4A5A54;font-size:15px;line-height:1.6;margin:0 auto;max-width:440px;">Bienvenido a AYD Health. Tu viaje hacia el bienestar natural comienza aquí. Descubre suplementos formulados con respaldo científico, diseñados para tu biología única.</p>
</td></tr>` +
    `<tr><td style="padding:0 40px 20px 40px;text-align:center;">
<p style="color:#4A5A54;font-size:15px;line-height:1.6;margin:0 auto;max-width:440px;"><strong style="color:${FOREST};">Comienza aquí:</strong> explora la tienda, completa tu cuestionario de salud y desbloquea tu Harmony Stack personalizado con IA.</p>
</td></tr>` +
    `<tr><td style="padding:8px 40px 8px 40px;text-align:center;">
<a href="${esc(d.shopUrl)}" style="display:inline-block;background-color:${FOREST};color:#FFFFFF;font-size:15px;font-weight:700;text-decoration:none;padding:15px 40px;border-radius:999px;">Explorar la tienda</a>
</td></tr>` +
    (d.suggestions && d.suggestions.length
      ? `<tr><td style="padding:28px 40px 8px 40px;">
<div style="text-align:center;">
<div style="color:${GOLD};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Comienza con lo mejor</div>
<h2 style="color:${TEXT_DARK};font-size:19px;font-weight:700;margin:8px 0 4px 0;">Lo más vendido</h2>
<p style="color:${MUTED};font-size:13px;margin:0 0 20px 0;">Favoritos de nuestra comunidad</p>
</div>
${suggestionsGrid(d.suggestions)}
</td></tr>`
      : '') +
    subscribeBanner(d.subscribeUrl) +
    footer(d);

  const text = `Hola, ${d.firstName} 👋

Bienvenido a AYD Health. Tu viaje hacia el bienestar natural comienza aquí.

Comienza aquí: explora la tienda, completa tu cuestionario de salud y desbloquea tu Harmony Stack personalizado.

Explorar la tienda: ${d.shopUrl}

Lo más vendido:
${(d.suggestions || []).map(s => `• ${s.name} (${s.category}) — $${money(s.price)} → ${s.url}`).join('\n')}

Subscribe & Save — Ahorra 15% en cada entrega: ${d.subscribeUrl}

AYD Health · Bienestar natural, respaldado por la ciencia.
© 2026 AYD Health · aydsupplements.com`;

  return { html: shell(inner), text };
}