import { createWriteStream } from 'node:fs';
import PDFDocument from 'pdfkit';
import experience from '../content/experience.json' with { type: 'json' };

const doc = new PDFDocument({ size: 'LETTER', margin: 44, info: { Title: 'Ajay Bhargava · CV' } });
doc.pipe(createWriteStream('public/ajay-bhargava.pdf'));
doc.fillColor('#282721').font('Times-Roman').fontSize(25).text('Ajay Bhargava, PhD');
doc
  .font('Helvetica')
  .fontSize(10)
  .fillColor('#275445')
  .text('New York   /   consulting@with-context.co', { link: 'mailto:consulting@with-context.co' });
for (const { org, role, dates, summary } of experience) {
  doc.y += 14;
  doc.fillColor('#282721').font('Helvetica-Bold').fontSize(11).text(org);
  doc.fillColor('#275445').font('Helvetica').fontSize(10).text(`${role}   /   ${dates}`);
  doc.moveDown(0.25).fillColor('#282721').font('Times-Roman').fontSize(11).text(summary);
}
doc.end();
