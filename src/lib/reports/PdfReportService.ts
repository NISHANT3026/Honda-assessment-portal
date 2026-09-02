import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ReportData } from './types';
import { sanitizeFileName } from '../utils';

export class PdfReportService {
  static generateDoc(data: ReportData): jsPDF {
    const doc = new jsPDF();
    
    // Colors
    const primaryRed = '#E31837';
    const darkGray = '#333333';
    const lightGray = '#F3F4F6';

    // Header Background
    doc.setFillColor(primaryRed);
    doc.rect(0, 0, 210, 30, 'F');

    // Header Text
    doc.setTextColor('#FFFFFF');
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(data.assessmentTitle, 14, 20);

    // Document Title
    doc.setTextColor(darkGray);
    doc.setFontSize(16);
    doc.text('Assessment Result Report', 14, 45);
    
    // Candidate Information Section
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    let yPos = 55;
    
    const addField = (label: string, value: string) => {
      doc.setFont('helvetica', 'bold');
      doc.text(`${label}:`, 14, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(value, 55, yPos);
      yPos += 8;
    };

    addField('Candidate Name', data.candidateName);
    addField('Reference ID', data.candidateReference);
    addField('Completion Date', new Date(data.completionDate).toLocaleString());
    
    // Overall Score Summary Box
    yPos += 5;
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(lightGray);
    doc.rect(14, yPos, 182, 35, 'FD');
    
    yPos += 10;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Overall Score Summary', 20, yPos);
    
    yPos += 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Score: ${data.overallScore} / ${data.totalQuestions} (${data.overallPercentage.toFixed(1)}%)`, 20, yPos);
    
    const passStatus = data.isPassed ? 'PASSED' : 'FAILED';
    const statusColor = data.isPassed ? '#166534' : '#991B1B'; // Green or Dark Red
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(statusColor);
    doc.text(`Status: ${passStatus}`, 130, yPos);
    
    // Reset colors
    doc.setTextColor(darkGray);
    
    yPos += 25;
    
    // Module Breakdown Title
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Module Breakdown', 14, yPos);
    
    yPos += 5;

    // Module Table
    const tableData = data.modules.map(mod => [
      mod.moduleName,
      `${mod.score} / ${mod.totalQuestions}`,
      `${mod.percentage.toFixed(1)}%`,
      mod.isPassed ? 'Passed' : 'Failed'
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [['Module', 'Score', 'Percentage', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: primaryRed,
        textColor: '#FFFFFF',
        fontStyle: 'bold'
      },
      styles: {
        font: 'helvetica',
        fontSize: 10,
        cellPadding: 5
      },
      didParseCell: function(data) {
        if (data.section === 'body' && data.column.index === 3) {
          const isPassed = data.cell.raw === 'Passed';
          data.cell.styles.textColor = isPassed ? '#166534' : '#991B1B';
          data.cell.styles.fontStyle = 'bold';
        }
      }
    });

    // Footer with Page Numbers
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'normal');
      const footerText = `Generated on ${new Date().toLocaleString()}  |  Page ${i} of ${pageCount}`;
      const textWidth = doc.getTextWidth(footerText);
      doc.text(footerText, 105 - (textWidth / 2), 290);
    }

    return doc;
  }

  static generateBlob(data: ReportData): Blob {
    const doc = this.generateDoc(data);
    return doc.output('blob');
  }

  static generateAndDownload(data: ReportData): void {
    const doc = this.generateDoc(data);
    const safeRef = sanitizeFileName(data.candidateReference);
    doc.save(`Report_${safeRef}_${new Date().getTime()}.pdf`);
  }
}
