import type { MemberPublic } from '../types.ts';

const LOGO_URL = '/assets/aistudio/______________________________________a19d7be5.png';
const FONT = '"Hind Siliguri", "Noto Sans Bengali", sans-serif';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    const timer = window.setTimeout(() => resolve(null), 4000);
    img.onload = () => { window.clearTimeout(timer); resolve(img); };
    img.onerror = () => { window.clearTimeout(timer); resolve(null); };
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = String(text || '—').split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? line + ' ' + word : word;
    if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

export async function downloadMemberFormPdf(member: MemberPublic): Promise<void> {
  const { default: jsPDF } = await import('jspdf');
  try { await document.fonts.ready; } catch { /* use fallback font */ }
  const canvas = document.createElement('canvas');
  canvas.width = 1240; canvas.height = 1754;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const [logo, photo] = await Promise.all([
    loadImage(LOGO_URL),
    member.avatarDataUrl ? loadImage(member.avatarDataUrl) : Promise.resolve(null),
  ]);

  // Page background and border
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1240, 1754);
  ctx.strokeStyle = '#0B6B3A'; ctx.lineWidth = 4;
  roundRect(ctx, 28, 28, 1184, 1698, 26); ctx.stroke();
  ctx.strokeStyle = '#F5C518'; ctx.lineWidth = 2;
  roundRect(ctx, 40, 40, 1160, 1674, 20); ctx.stroke();

  // Faint watermark logo
  if (logo) {
    ctx.save(); ctx.globalAlpha = 0.055;
    ctx.drawImage(logo, 330, 620, 580, 580);
    ctx.restore();
  }

  // Green-blue header
  const header = ctx.createLinearGradient(40, 40, 1200, 250);
  header.addColorStop(0, '#052E16');
  header.addColorStop(0.45, '#0B7A3E');
  header.addColorStop(1, '#0B3B8E');
  ctx.save();
  roundRect(ctx, 40, 40, 1160, 215, 20); ctx.clip();
  ctx.fillStyle = header; ctx.fillRect(40, 40, 1160, 215);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath(); ctx.arc(1120, 30, 190, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1010, 270, 150, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#F5C518'; ctx.fillRect(40, 255, 1160, 8);

  // Logo in a white/gold circle
  ctx.save();
  ctx.beginPath(); ctx.arc(150, 148, 78, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#F5C518'; ctx.stroke();
  ctx.clip();
  if (logo) ctx.drawImage(logo, 76, 74, 148, 148);
  else {
    ctx.fillStyle = '#064E2B'; ctx.textAlign = 'center';
    ctx.font = 'bold 42px ' + FONT; ctx.fillText('HNS', 150, 163);
  }
  ctx.restore();

  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px ' + FONT;
  ctx.fillText('হ্যালো নোয়াখালী সঞ্চয় ও বিনিয়োগ সমিতি', 690, 118);
  ctx.font = '600 27px ' + FONT; ctx.fillStyle = '#D9F99D';
  ctx.fillText('Hello Noakhali Savings and Investment Society', 690, 162);
  ctx.font = '26px ' + FONT; ctx.fillStyle = '#E0F2FE';
  ctx.fillText('“একতায় সঞ্চয়, একতায় উন্নয়ন”', 690, 205);

  // Title pill
  const pill = ctx.createLinearGradient(320, 285, 920, 345);
  pill.addColorStop(0, '#0B7A3E'); pill.addColorStop(1, '#0B3B8E');
  ctx.fillStyle = pill; roundRect(ctx, 310, 283, 620, 62, 31); ctx.fill();
  ctx.strokeStyle = '#F5C518'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px ' + FONT;
  ctx.fillText('সদস্য নিবন্ধন ফরম  •  Member Registration Form', 620, 326);

  // Member ID / status chips
  const statusBn = member.registrationStatus === 'approved' ? 'অনুমোদিত'
    : member.registrationStatus === 'rejected' ? 'বাতিল'
    : member.registrationStatus === 'pending' ? 'অ্যাডমিনের অনুমতির অপেক্ষায়' : 'জমা হয়নি';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#EEF9F1'; roundRect(ctx, 70, 368, 430, 54, 14); ctx.fill();
  ctx.strokeStyle = '#86D3A3'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#064E2B'; ctx.font = 'bold 28px ' + FONT;
  ctx.fillText('সদস্য আইডি: ' + (member.memberId || '—'), 95, 404);
  ctx.fillStyle = '#FFF7DB'; roundRect(ctx, 520, 368, 430, 54, 14); ctx.fill();
  ctx.strokeStyle = '#F5C518'; ctx.stroke();
  ctx.fillStyle = '#7A5200'; ctx.font = 'bold 25px ' + FONT;
  ctx.fillText('অবস্থা: ' + statusBn, 545, 403);

  // Photo box
  ctx.fillStyle = '#F8FAFC'; roundRect(ctx, 980, 283, 190, 190, 16); ctx.fill();
  ctx.strokeStyle = '#0B6B3A'; ctx.lineWidth = 3; ctx.stroke();
  if (photo) {
    ctx.save(); roundRect(ctx, 986, 289, 178, 178, 12); ctx.clip();
    const scale = Math.max(178 / photo.width, 178 / photo.height);
    const w = photo.width * scale; const h = photo.height * scale;
    ctx.drawImage(photo, 986 + (178 - w) / 2, 289 + (178 - h) / 2, w, h);
    ctx.restore();
  } else {
    ctx.textAlign = 'center'; ctx.fillStyle = '#64748B';
    ctx.font = 'bold 26px ' + FONT;
    ctx.fillText('সদস্যের ছবি', 1075, 365);
    ctx.font = '22px ' + FONT;
    ctx.fillText('Member Photo', 1075, 400);
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#064E2B';
  ctx.font = 'bold 21px ' + FONT;
  ctx.fillText(member.name || '', 1075, 500);

  type Row = [string, string];
  const sections: Array<[string, Row[]]> = [
    ['ব্যক্তিগত তথ্য  •  Personal Information', [
      ['পুরো নাম / Full Name', member.name || ''],
      ['পিতার নাম / Father Name', member.fatherName || ''],
      ['মাতার নাম / Mother Name', member.motherName || ''],
      ['জন্ম তারিখ / Date of Birth', member.dateOfBirth || ''],
      ['NID নম্বর / NID Number', member.nid || ''],
      ['পেশা / Occupation', member.occupation || ''],
    ]],
    ['যোগাযোগের তথ্য  •  Contact Information', [
      ['মোবাইল / Mobile', member.phone || ''],
      ['WhatsApp নম্বর', member.whatsapp || ''],
      ['Gmail', member.email || ''],
      ['বর্তমান ঠিকানা / Present Address', member.address || ''],
      ['স্থায়ী ঠিকানা / Permanent Address', member.permanentAddress || ''],
    ]],
    ['নমিনি ও সদস্যপদ  •  Nominee & Membership', [
      ['নমিনির নাম / Nominee Name', member.nomineeName || ''],
      ['নমিনির মোবাইল / Nominee Mobile', member.nomineePhone || ''],
      ['নমিনির সম্পর্ক / Relation', member.nomineeRelation || ''],
      ['মাসিক কিস্তি / Monthly Instalment', member.monthlyTarget ? '৳ ' + Number(member.monthlyTarget).toLocaleString('en-GB') : ''],
      ['সদস্যের ধরন / Membership Type', member.membershipType || ''],
      ['শর্তাবলীতে সম্মতি / Terms Accepted', member.acceptedRules ? 'হ্যাঁ / Yes ✓' : 'না / No'],
      ['যোগদানের তারিখ / Join Date', member.joinedAt || ''],
    ]],
  ];

  let y = 528;
  const tableX = 70; const tableW = 1100; const labelW = 430;
  for (const [title, rows] of sections) {
    const bar = ctx.createLinearGradient(tableX, y, tableX + tableW, y);
    bar.addColorStop(0, '#0B7A3E'); bar.addColorStop(1, '#0B3B8E');
    ctx.fillStyle = bar; roundRect(ctx, tableX, y, tableW, 44, 10); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 27px ' + FONT;
    ctx.fillText(title, tableX + 24, y + 31);
    y += 44;
    rows.forEach(([label, value], index) => {
      ctx.font = '600 26px ' + FONT;
      const lines = wrap(ctx, value, tableW - labelW - 48);
      const rowH = Math.max(48, lines.length * 32 + 18);
      ctx.fillStyle = index % 2 === 0 ? '#ffffff' : '#F2FBF5';
      ctx.fillRect(tableX, y, tableW, rowH);
      ctx.fillStyle = '#E7F6EC';
      ctx.fillRect(tableX, y, labelW, rowH);
      ctx.strokeStyle = '#C8E6D2'; ctx.lineWidth = 1.5;
      ctx.strokeRect(tableX, y, tableW, rowH);
      ctx.beginPath(); ctx.moveTo(tableX + labelW, y); ctx.lineTo(tableX + labelW, y + rowH); ctx.stroke();
      ctx.fillStyle = '#064E2B'; ctx.font = 'bold 25px ' + FONT;
      ctx.fillText(label, tableX + 22, y + 34);
      ctx.fillStyle = '#111827'; ctx.font = '600 26px ' + FONT;
      lines.forEach((line, i) => ctx.fillText(line, tableX + labelW + 24, y + 34 + i * 32));
      y += rowH;
    });
    y += 18;
  }

  // Declaration
  ctx.fillStyle = '#FFFBEB'; roundRect(ctx, 70, y, 1100, 58, 12); ctx.fill();
  ctx.strokeStyle = '#F5C518'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#713F12';
  ctx.font = '600 23px ' + FONT;
  ctx.fillText('আমি ঘোষণা করছি যে উপরের তথ্য সঠিক এবং সমিতির শর্তাবলী মেনে চলতে সম্মত আছি।', 620, y + 38);
  y += 86;

  // Signature boxes
  const sigY = Math.min(y, 1540);
  const boxes: Array<[number, string, string]> = [
    [70, member.signatureText || member.name || '', 'সদস্যের স্বাক্ষর / Member Signature'],
    [470, new Date().toLocaleDateString('en-GB'), 'তারিখ / Date'],
    [800, '', 'অ্যাডমিনের স্বাক্ষর ও সিল / Admin Signature & Seal'],
  ];
  for (const [x, value, label] of boxes) {
    ctx.fillStyle = '#ffffff'; roundRect(ctx, x, sigY, 370, 104, 12); ctx.fill();
    ctx.strokeStyle = '#BFE7CC'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#0B3B8E';
    ctx.font = 'italic bold 30px ' + FONT;
    if (value) ctx.fillText(value, x + 185, sigY + 48);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + 28, sigY + 64); ctx.lineTo(x + 342, sigY + 64); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.font = '600 20px ' + FONT;
    ctx.fillText(label, x + 185, sigY + 92);
  }

  // Footer
  const footer = ctx.createLinearGradient(40, 1660, 1200, 1714);
  footer.addColorStop(0, '#052E16'); footer.addColorStop(0.5, '#0B7A3E'); footer.addColorStop(1, '#0B3B8E');
  ctx.save(); roundRect(ctx, 40, 1662, 1160, 52, 14); ctx.clip();
  ctx.fillStyle = footer; ctx.fillRect(40, 1662, 1160, 52); ctx.restore();
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px ' + FONT;
  ctx.fillText('হ্যালো নোয়াখালী সঞ্চয় ও বিনিয়োগ সমিতি  •  সদস্য নিবন্ধন ফরম  •  ' + (member.memberId || ''), 620, 1696);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.addImage(canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, 595, 842);
  doc.save('member-form-' + (member.memberId || member.id) + '.pdf');
}
