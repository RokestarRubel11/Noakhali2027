import type { MemberPublic } from '../types.ts';

export async function downloadMemberFormPdf(member: MemberPublic): Promise<void> {
  const { default: jsPDF } = await import('jspdf');
  const canvas = document.createElement('canvas'); canvas.width = 1240; canvas.height = 1754;
  const ctx = canvas.getContext('2d'); if (!ctx) return;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1240, 1754);
  ctx.fillStyle = '#064E2B'; ctx.fillRect(0, 0, 1240, 190);
  ctx.fillStyle = '#F5C518'; ctx.fillRect(0, 190, 1240, 10);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.font = 'bold 52px "Hind Siliguri", sans-serif'; ctx.fillText('হ্যালো নোয়াখালী সঞ্চয় ও বিনিয়োগ সমিতি', 620, 85);
  ctx.font = 'bold 40px "Hind Siliguri", sans-serif'; ctx.fillText('সদস্য ভর্তি ফরম / Member Registration Form', 620, 150);
  const rows: Array<[string, string]> = [
    ['সদস্য আইডি / Member ID', member.memberId || ''],
    ['পুরো নাম / Full Name', member.name || ''],
    ['পিতার নাম / Father Name', member.fatherName || ''],
    ['মাতার নাম / Mother Name', member.motherName || ''],
    ['জন্ম তারিখ / Date of Birth', member.dateOfBirth || ''],
    ['মোবাইল / Mobile', member.phone || ''],
    ['WhatsApp', member.whatsapp || ''],
    ['Gmail', member.email || ''],
    ['NID', member.nid || ''],
    ['ঠিকানা / Address', member.address || ''],
    ['স্থায়ী ঠিকানা / Permanent Address', member.permanentAddress || ''],
    ['পেশা / Occupation', member.occupation || ''],
    ['নমিনির নাম / Nominee Name', member.nomineeName || ''],
    ['নমিনির মোবাইল / Nominee Mobile', member.nomineePhone || ''],
    ['নমিনির সম্পর্ক / Nominee Relation', member.nomineeRelation || ''],
    ['মাসিক কিস্তি / Monthly Installment', String(member.monthlyTarget || '')],
    ['সদস্যের ধরন / Membership Type', member.membershipType || ''],
    ['শর্তাবলীতে সম্মতি / Terms Accepted', member.acceptedRules ? 'হ্যাঁ / Yes' : 'না / No'],
    ['ফরমের অবস্থা / Form Status', member.registrationStatus || ''],
    ['যোগদানের তারিখ / Join Date', member.joinedAt || ''],
  ];
  let y = 285; ctx.textAlign = 'left';
  for (const [label, value] of rows) {
    ctx.fillStyle = '#F2FBF5'; ctx.fillRect(70, y - 42, 1100, 62);
    ctx.strokeStyle = '#CBD5E1'; ctx.strokeRect(70, y - 42, 1100, 62);
    ctx.fillStyle = '#064E2B'; ctx.font = 'bold 29px "Hind Siliguri", sans-serif'; ctx.fillText(label, 95, y);
    ctx.fillStyle = '#111827'; ctx.font = '29px "Hind Siliguri", sans-serif';
    const text = String(value || '—'); ctx.fillText(text.length > 40 ? text.slice(0, 40) + '…' : text, 580, y);
    y += 66;
  }
  if (member.avatarDataUrl) {
    await new Promise<void>((resolve) => { const img = new Image(); img.onload = () => { ctx.drawImage(img, 960, 215, 170, 170); resolve(); }; img.onerror = () => resolve(); img.src = member.avatarDataUrl || ''; });
  }
  ctx.fillStyle = '#064E2B'; ctx.font = '28px "Hind Siliguri", sans-serif';
  ctx.fillText('সদস্যের স্বাক্ষর: ' + (member.signatureText || member.name || ''), 95, 1685);
  ctx.fillText('তারিখ: ' + new Date().toLocaleDateString('en-GB'), 780, 1685);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 595, 842);
  doc.save('member-form-' + (member.memberId || member.id) + '.pdf');
}
}
