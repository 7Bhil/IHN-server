const PDFDocument = require('pdfkit');

/**
 * Generates an official IHN Certificate PDF stream
 */
const createCertificatePDF = ({ studentName, formationTitle, certificateNumber, issueDate }, res) => {
  const doc = new PDFDocument({
    layout: 'landscape',
    size: 'A4',
    margin: 40,
  });

  // Stream output direct to Express response
  doc.pipe(res);

  const width = doc.page.width;
  const height = doc.page.height;

  // Background gradient-like subtle fill
  doc.rect(0, 0, width, height).fill('#F8FAF8');

  // Outer Green Border (#008C2A)
  doc
    .rect(20, 20, width - 40, height - 40)
    .lineWidth(4)
    .stroke('#008C2A');

  // Inner Gold Border (#FFC900)
  doc
    .rect(28, 28, width - 56, height - 56)
    .lineWidth(2)
    .stroke('#FFC900');

  // Header Banner
  doc
    .fillColor('#008C2A')
    .fontSize(24)
    .font('Helvetica-Bold')
    .text('CENTRE CULTUREL IHN', 0, 75, { align: 'center' });

  doc
    .fillColor('#80C41C')
    .fontSize(12)
    .font('Helvetica-Bold')
    .text('République du Bénin • Cotonou', 0, 105, { align: 'center' });

  // Decorative line
  doc
    .moveTo(width / 2 - 100, 125)
    .lineTo(width / 2 + 100, 125)
    .lineWidth(3)
    .stroke('#FFC900');

  // Certificate Title
  doc
    .fillColor('#111827')
    .fontSize(22)
    .font('Helvetica-Bold')
    .text('ATTESTATION DE SUCCÈS & DE FIN DE FORMATION', 0, 155, { align: 'center' });

  doc
    .fillColor('#4B5563')
    .fontSize(13)
    .font('Helvetica')
    .text('Le Directeur de la formation certifie par la présente que', 0, 195, { align: 'center' });

  // Recipient Name
  doc
    .fillColor('#008C2A')
    .fontSize(30)
    .font('Helvetica-Bold')
    .text(studentName.toUpperCase(), 0, 225, { align: 'center' });

  doc
    .fillColor('#4B5563')
    .fontSize(13)
    .font('Helvetica')
    .text('a suivi avec assiduité et validé les épreuves du programme académique :', 0, 275, { align: 'center' });

  // Formation Name
  doc
    .fillColor('#111827')
    .fontSize(20)
    .font('Helvetica-Bold')
    .text(`« ${formationTitle} »`, 0, 305, { align: 'center' });

  // Date and Certificate Ref
  const formattedDate = new Date(issueDate || Date.now()).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  doc
    .fillColor('#6B7280')
    .fontSize(11)
    .font('Helvetica')
    .text(`Fait à Cotonou, le ${formattedDate}`, 0, 360, { align: 'center' });

  doc
    .fillColor('#008C2A')
    .fontSize(10)
    .font('Helvetica-Bold')
    .text(`N° d'Attestation Officielle : ${certificateNumber}`, 0, 380, { align: 'center' });

  // Signatures Section
  const sigY = 430;

  // Left Stamp / Seal Box
  doc
    .fillColor('#111827')
    .fontSize(11)
    .font('Helvetica-Bold')
    .text('Le Jury d\'Évaluation', 120, sigY);

  doc
    .fillColor('#9CA3AF')
    .fontSize(10)
    .font('Helvetica-Oblique')
    .text('[ Sceau Officiel IHN ]', 120, sigY + 30);

  // Right Signature Box
  doc
    .fillColor('#111827')
    .fontSize(11)
    .font('Helvetica-Bold')
    .text('Le Directeur Général du Centre IHN', width - 300, sigY);

  doc
    .fillColor('#008C2A')
    .fontSize(13)
    .font('Helvetica-Bold')
    .text('Dr. IHN Culture', width - 300, sigY + 35);

  doc.end();
};

module.exports = { createCertificatePDF };
