/**
 * Shield Electrical: website lead alerts
 *
 * The booking form and the chat on shieldelectrical.com send each new request here.
 * This script emails the whole Shield team a branded "New service request" message,
 * and keeps a row for every lead in a Google Sheet if SHEET_ID is set in Script properties.
 *
 * Setup steps are in README.md next to this file. Nothing secret lives in this file.
 */

const CONFIG = {
  toEmail: [
    'ap@shieldelectrical.com',
    'admin@shieldelectrical.com',
    'info@shieldelectrical.com',
    'jasonk@shieldelectrical.com',
    'matthewr@shieldelectrical.com',
    'spencerr@shieldelectrical.com',
  ].join(', '),
  site: 'https://shieldelectrical.com/',
  senderName: 'Shield Electrical Website',
  timeZone: 'America/Phoenix',
};

const BRAND = { black: '#0E0E0D', ink: '#141414', gold: '#F2CF4A', paper: '#F4F3EF', rule: '#E2E0DA', muted: '#5C5B57' };

/* ---------- entry points ---------- */

function doPost(e) {
  let d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return reply({ ok: false, error: 'bad_json' }); }

  /* the hidden "website" field is a spam trap: people never fill it, bots do */
  if (d.website) return reply({ ok: true });

  const lead = tidy(d);
  if (!lead.name || lead.phone.length !== 10) return reply({ ok: false, error: 'missing_fields' });

  /* the same phone sending the same request twice within two minutes is a double tap, not a new lead */
  const cache = CacheService.getScriptCache(), key = 'lead_' + lead.phone + '_' + lead.kind;
  if (cache.get(key)) return reply({ ok: true, duplicate: true });
  cache.put(key, '1', 120);

  const result = { ok: true, email: false };
  try { sendEmail(lead); result.email = true; } catch (err) { console.error('email', err); result.ok = false; }
  try { logRow(lead, result); } catch (err) { console.error('sheet', err); }
  return reply(result);
}

/* open the web app URL in a browser to check it is running */
function doGet() {
  return ContentService.createTextOutput('Shield lead alerts are running.');
}

/* Run this from the editor (select sendTestLead, press Run) to send a test email to the whole team */
function sendTestLead() {
  sendEmail(tidy({
    kind: 'form', name: 'Test Lead', phone: '4805550123', email: 'test@example.com',
    service: 'Troubleshooting and repairs', zip: '85226', city: 'Chandler',
    page: '/contact/', utm_source: 'test',
  }));
  console.log('Test email sent to ' + CONFIG.toEmail);
}

/* ---------- lead clean up ---------- */

function tidy(d) {
  const s = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
  const phone = String(d.phone || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  const kinds = { form: 'Booking form', chat: 'Website chat' };
  const kind = d.kind in kinds ? d.kind : 'form';
  return {
    kind: kind,
    source: kinds[kind],
    name: s(d.name, 80),
    phone: phone,
    phonePretty: phone.length === 10 ? '(' + phone.slice(0, 3) + ') ' + phone.slice(3, 6) + ' ' + phone.slice(6) : phone,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s(d.email, 120)) ? s(d.email, 120) : '',
    service: s(d.service || d.topic, 80),
    zip: s(d.zip, 10),
    city: s(d.city, 60),
    msg: String(d.message || d.msg || '').trim().slice(0, 2000),
    page: s(d.page, 120),
    utm: [s(d.utm_source, 60), s(d.utm_campaign, 60), s(d.lead_source_tag, 60)].filter(String).join(' / '),
    when: Utilities.formatDate(new Date(), CONFIG.timeZone, "EEE, MMM d 'at' h:mm a"),
    whenShort: Utilities.formatDate(new Date(), CONFIG.timeZone, 'MMM d, h:mm a'),
  };
}

/* ---------- email ---------- */

function sendEmail(lead) {
  const subject = 'New service request: ' + lead.name + (lead.service ? ', ' + lead.service : '');
  const opts = { name: CONFIG.senderName, htmlBody: emailHtml(lead) };
  try { opts.inlineImages = { logo: logoBlob() }; } catch (err) { console.error('logo', err); }
  if (lead.email) opts.replyTo = lead.email;
  MailApp.sendEmail(CONFIG.toEmail, subject, emailText(lead), opts);
}

function emailText(lead) {
  return [
    'New service request from the website', '',
    'Name: ' + lead.name,
    'Phone: ' + lead.phonePretty,
    lead.email && 'Email: ' + lead.email,
    lead.service && 'Service: ' + lead.service,
    (lead.city || lead.zip) && 'Location: ' + [lead.city, lead.zip].filter(String).join(' '),
    lead.msg && '\nWhat is going on:\n' + lead.msg,
    '', 'Came in through: ' + lead.source + (lead.page ? ', ' + lead.page : ''),
    lead.utm && 'Source tag: ' + lead.utm,
    'Received: ' + lead.when,
    '', 'Call: tel:+1' + lead.phone,
  ].filter((x) => x !== false && x !== '').join('\n');
}

function emailHtml(lead) {
  const e = esc, B = BRAND, first = esc(lead.name.split(' ')[0]);
  const sans = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  const label = (t) => `<td style="padding:14px 0;border-top:1px solid ${B.rule};font:400 12px/18px ${sans};color:${B.muted};width:112px;vertical-align:top">${t}</td>`;
  const val = (v) => `<td style="padding:14px 0;border-top:1px solid ${B.rule};font:400 15px/22px ${sans};color:${B.ink};vertical-align:top">${v}</td>`;
  const row = (t, v) => v ? `<tr>${label(t)}${val(v)}</tr>` : '';
  const link = (href, text) => `<a href="${href}" style="color:${B.ink};text-decoration:underline;text-decoration-color:#C9C6BD;text-underline-offset:3px">${text}</a>`;
  const where = [lead.city, lead.zip].filter(String).join(' ');
  const came = [lead.source, lead.page, lead.utm].filter(String).join(', ');
  const note = lead.msg ? `
      <tr><td style="padding:0 32px 32px">
        <div style="font:400 12px/18px ${sans};color:${B.muted};padding-bottom:8px">What is going on</div>
        <div style="border-left:2px solid ${B.gold};padding:4px 0 4px 16px;font:400 16px/26px ${sans};color:${B.ink}">${e(lead.msg).replace(/\n/g, '<br>')}</div>
      </td></tr>` : '';
  const actions = [
    lead.email && link('mailto:' + e(lead.email) + '?subject=' + encodeURIComponent('Your Shield Electrical service request'), 'Email ' + first),
    link('sms:+1' + lead.phone, 'Text ' + first),
  ].filter(Boolean).join('<span style="color:#C9C6BD">&nbsp;&nbsp;/&nbsp;&nbsp;</span>');
  return `<!doctype html><html><head><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"></head>
<body style="margin:0;padding:0;background:${B.paper}">
  <div style="display:none;max-height:0;overflow:hidden">${e(lead.name)}${lead.service ? ', ' + e(lead.service) : ''}. ${e(lead.phonePretty)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${B.paper}"><tr><td align="center" style="padding:32px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF">
      <tr><td style="background:${B.black};padding:20px 32px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td width="40" style="vertical-align:middle"><img src="cid:logo" width="28" height="28" alt="Shield Electrical" style="display:block;border:0"></td>
          <td style="vertical-align:middle;font:500 12px/16px ${sans};letter-spacing:.22em;color:#FFFFFF;white-space:nowrap">SHIELD ELECTRICAL</td>
          <td align="right" style="vertical-align:middle;font:400 12px/16px ${sans};color:#A3A19B;white-space:nowrap">${e(lead.whenShort)}</td>
        </tr></table>
      </td></tr>
      <tr><td style="height:2px;background:${B.gold};font-size:0;line-height:0">&nbsp;</td></tr>
      <tr><td style="padding:44px 32px 8px">
        <div style="font:400 13px/20px ${sans};color:${B.muted}">New service request from the website</div>
        <div style="padding-top:12px;font:500 32px/38px ${sans};color:${B.ink}">${e(lead.name)}</div>
        ${lead.service ? `<div style="padding-top:8px;font:400 16px/24px ${sans};color:${B.muted}">${e(lead.service)}</div>` : ''}
      </td></tr>
      <tr><td style="padding:28px 32px 32px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${row('Phone', link('tel:+1' + lead.phone, e(lead.phonePretty)))}
          ${row('Email', lead.email && link('mailto:' + e(lead.email), e(lead.email)))}
          ${row('Service', e(lead.service))}
          ${row('Location', e(where))}
          ${row('Came from', e(came))}
          <tr><td colspan="2" style="border-top:1px solid ${B.rule};font-size:0;line-height:0">&nbsp;</td></tr>
        </table>
      </td></tr>
      ${note}
      <tr><td style="padding:0 32px 44px">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="background:${B.black}"><a href="tel:+1${lead.phone}" style="display:inline-block;padding:15px 28px;font:500 15px/18px ${sans};color:#FFFFFF;text-decoration:none;white-space:nowrap">Call ${first}</a></td>
        </tr></table>
        <div style="padding-top:20px;font:400 15px/22px ${sans}">${actions}</div>
      </td></tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px"><tr>
      <td style="padding:20px 32px 0;font:400 12px/18px ${sans};color:#8C8A84">${lead.email ? 'Reply to this email to answer ' + first + ' directly.' : first + ' left no email, so call or text.'} Sent from the ${lead.kind === 'form' ? 'booking form' : 'chat'} on <a href="${CONFIG.site}" style="color:#8C8A84">shieldelectrical.com</a></td>
    </tr></table>
  </td></tr></table></body></html>`;
}

function logoBlob() {
  return UrlFetchApp.fetch(CONFIG.site + 'brand/email-logo.png').getBlob().setName('logo.png');
}

/* ---------- backup sheet (optional) ---------- */

function logRow(lead, result) {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) return;
  const sh = SpreadsheetApp.openById(id).getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(['Received', 'Name', 'Phone', 'Email', 'Service', 'City', 'ZIP', 'Details', 'Came in through', 'Page', 'Source', 'Emailed']);
  sh.appendRow([lead.when, lead.name, lead.phonePretty, lead.email, lead.service, lead.city, lead.zip, lead.msg, lead.source, lead.page, lead.utm, result.email ? 'Yes' : 'No']);
}

/* ---------- helpers ---------- */

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
