import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ScanOut } from '@/types/scan';

type JsPDFWithAutoTable = jsPDF & {
  lastAutoTable: { finalY: number };
};

export const generateScanPDF = (scan: ScanOut) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const date = new Date().toLocaleString();

  // Branding & Header
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('RECONXPLORER', 15, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('INTELLIGENCE REPORT', 15, 30);
  doc.text(`GENERATED: ${date}`, pageWidth - 15, 25, { align: 'right' });

  // Target Info Section
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('EXECUTIVE SUMMARY', 15, 55);
  
  autoTable(doc, {
    startY: 60,
    body: [
      ['Target Node', scan.target_value || 'Unknown'],
      ['Engine Cluster', scan.tool.toUpperCase()],
      ['Risk Level', scan.risk_level.toUpperCase()],
      ['Threat Score', scan.risk_score.toString()],
      ['Confidence', scan.risk_summary?.confidence || 'N/A'],
    ],
    theme: 'striped',
    styles: { fontSize: 10, cellPadding: 5 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } },
  });

  // AI Security Assessment
  if (scan.ai_summary) {
    const currentY = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 15;
    
    autoTable(doc, {
      startY: currentY,
      head: [['AI SECURITY ASSESSMENT']],
      body: [[scan.ai_summary]],
      theme: 'plain',
      styles: { 
        fontSize: 9, 
        cellPadding: { top: 5, right: 5, bottom: 5, left: 0 },
        fontStyle: 'normal',
        overflow: 'linebreak'
      },
      headStyles: { 
        fontSize: 12, 
        fontStyle: 'bold', 
        textColor: [0, 0, 0],
        fillColor: [255, 255, 255],
        cellPadding: { bottom: 2 }
      },
    });
  }

  // Risk Breakdown
  let currentY = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 15;
  if (currentY > 270) {
    doc.addPage();
    currentY = 20;
  }
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('RISK CORRELATION ANALYSIS', 15, currentY);
  
  const breakdown = scan.risk_summary?.breakdown || {};
  autoTable(doc, {
    startY: currentY + 5,
    head: [['Intelligence Layer', 'Risk Score', 'Vector Status']],
    body: [
      ['Passive Recon Layer', breakdown.recon || 0, (breakdown.recon || 0) > 50 ? 'Suspect' : 'Clean'],
      ['Threat Intel Layer', breakdown.threat || 0, (breakdown.threat || 0) > 50 ? 'Flagged' : 'Clean'],
      ['Active Probing Layer', breakdown.active || 0, (breakdown.active || 0) > 50 ? 'Vulnerable' : 'Clean'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
  });

  // Passive Recon Findings
  currentY = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 15;
  if (currentY > 250) { doc.addPage(); currentY = 20; }
  
  doc.setFontSize(12);
  doc.text('PASSIVE RECONNAISSANCE', 15, currentY);
  
  const passive = scan.passive_summary || {};
  autoTable(doc, {
    startY: currentY + 5,
    body: [
      ['Resolved IP', passive.resolved_ip || 'N/A'],
      ['ASN/Provider', passive.asn || 'N/A'],
      ['Country', passive.country || 'N/A'],
      ['Subdomains Found', passive.subdomains_count || 0],
    ],
    theme: 'plain',
    styles: { fontSize: 9 },
  });

  // Active Scan Results (Ports/Services)
  currentY = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 15;
  if (currentY > 230) { doc.addPage(); currentY = 20; }
  
  doc.setFontSize(12);
  doc.text('ACTIVE SERVICE INVENTORY', 15, currentY);
  
  const active = scan.aggregated_result?.summary || {};
  const services = active.services || [];
  
  if (services.length > 0) {
    autoTable(doc, {
      startY: currentY + 5,
      head: [['Port', 'Service', 'Product', 'Version']],
      body: services.map((service) => [service.port, service.service || '-', service.product || '-', service.version || '-']),
      theme: 'striped',
      headStyles: { fillColor: [15, 23, 42] },
    });
  } else {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('No active services identified during direct probe.', 15, currentY + 10);
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`ReconXplorer Intelligence Pack - Internal Use Only - Page ${i} of ${pageCount}`, pageWidth / 2, 285, { align: 'center' });
  }

  doc.save(`ReconXplorer_Report_${scan.target_value}_${Date.now()}.pdf`);
};
