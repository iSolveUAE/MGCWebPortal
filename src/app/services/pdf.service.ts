import { Injectable } from '@angular/core';
import pdfMakeModule from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { TDocumentDefinitions, StyleDictionary, Content, TableCell, Table } from 'pdfmake/interfaces';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})

export class PdfService {
     pdfMake: any;
  constructor(private configService: ConfigService) {
    this.pdfMake = pdfMakeModule;
    this.pdfMake.vfs = pdfFonts.vfs;

  }

 async generatePaymentPlanPDF(data: any, installmentPlans: any[], customInstallments: any[], imageSrc: string) {
    let logoBase64: string | null = null;
  try {
    logoBase64 = imageSrc ? await this.getBase64FromUrl(`${this.configService.getBaseUrl().replace('api','')}${installmentPlans[0]?.fileUpload}`) : null;
  } catch (err) {
    console.error('Failed to load image for PDF:', err);
    logoBase64 = null;
  }
   //  const logoBase64 = await this.getBase64FromUrl(`${this.configService.getBaseUrl().replace('api','')}${installmentPlans[0]?.fileUpload}`);
    const docDefinition: TDocumentDefinitions = {
      pageSize: 'A4',
      pageMargins: [40, 60, 40, 60],
      defaultStyle: {
        font: 'Roboto'
      },
      header: {
        text: 'PAYMENT PLAN',
        style: 'header',
        margin: [40, 20, 40, 10],
        alignment: 'center'
      },
      content: [
        // Project Name
        {
          text: installmentPlans[0]?.projectName || 'Project Name',
          style: 'projectName',
          margin: [0, 0, 0, 20],
          alignment: 'center'
        },
        
        // Property Details Grid
        {
          style: 'table',
          table: {
            widths: ['25%', '25%', '25%', '25%'],
            body: [
              [
                { text: 'Floor:', style: 'label' },
                { text: installmentPlans[0]?.blockName || 'N/A', style: 'value' },
                { text: 'Unit:', style: 'label' },
                { text: installmentPlans[0]?.propertyDescription || 'N/A', style: 'value' }
              ],
              [
                { text: 'Property Type:', style: 'label' },
                { text: installmentPlans[0]?.propertyDetailsTitle || 'N/A', style: 'value' },
                { text: 'Available Area(SQFT):', style: 'label' },
                { text: installmentPlans[0]?.remainingArea || 'N/A', style: 'value' }
              ],
              [
                { text: 'Rate/(SQFT):', style: 'label' },
                { text: installmentPlans[0]?.costPerProperty || 'N/A', style: 'value' },
                { text: 'Area(SQFT):', style: 'label' },
                { text: data?.Area || '0', style: 'value' }
              ],
              [
                { text: 'Gross Value:', style: 'label' },
                 { text: this.formatNumber(data?.Area*installmentPlans[0]?.costPerProperty) || '0', style: 'value' },
                { text: 'Discount (%):', style: 'label' },
                { text: data?.Discount || '0%', style: 'value' }
              ],
              [
                { text: 'Discount Value:', style: 'label' },
                { text: (data?.Area*installmentPlans[0]?.costPerProperty)*data?.Discount/100?this.formatNumber((data?.Area*installmentPlans[0]?.costPerProperty)*data?.Discount/100) : '0', style: 'value' },
                { text: 'Net Value:', style: 'label' },
                { 
                  text: data?.Areavalue ? this.formatNumber(data.Areavalue) + '' : '0', 
                  style: 'netPrice'
                }
              ]
            ]
          },
          layout: {
            hLineWidth: function(i: number, node: any) {
              return 0.5;
            },
            vLineWidth: function(i: number, node: any) {
              return 0.5;
            },
            hLineColor: function(i: number, node: any) {
              return '#e0e0e0';
            },
            vLineColor: function(i: number, node: any) {
              return '#e0e0e0';
            },
            paddingTop: function(i: number, node: any) {
              return 8;
            },
            paddingBottom: function(i: number, node: any) {
              return 8;
            }
          },
          margin: [0, 0, 0, 30]
        },
        
        // Installments Table
        {
          text: 'Installment Schedule',
          style: 'sectionHeader',
          margin: [0, 0, 0, 10]
        },
        this.createInstallmentsTable(customInstallments),
        
        // Summary
        {
          style: 'summaryTable',
          table: {
            widths: ['60%', '20%', '20%'],
            body: [
              [
                { text: 'Grand Total', style: 'summaryLabel' } as TableCell,
               { 
                  text: customInstallments[customInstallments.length-1].percentage.toFixed(2) + '%', 
                  style: 'summaryValue',
                  alignment: 'right'
                } as TableCell,
                { 
                  text: this.formatNumber(this.getCustomTotal(customInstallments)) , 
                  style: 'summaryValue',
                  alignment: 'right'
                } as TableCell
              ],
              [
                { text: 'Important Notice', style: 'summaryValue',colSpan:3 } as TableCell,
                { 
                  
                } as TableCell,
                { 
                  
                } as TableCell
              ],
              [
                { text: 'This proposal is a customized plan shared by the Sales Team / Realtor. It has not yet been approved by the Company and is subject to formal approval. Any commitments or representations made in this proposal are the sole responsibility of the Sales Team / Realtor. The Company shall not be held responsible until official approval is granted.', style: 'tableCell',colSpan:3 } as TableCell,
               
              ]
            ]
          },
          layout: {
            hLineWidth: function(i: number, node: any) {
              return i === 0 ? 1 : 0;
            },
            vLineWidth: function(i: number, node: any) {
              return 0;
            },
            hLineColor: function(i: number, node: any) {
              return '#000';
            },
            paddingTop: function(i: number, node: any) {
              return 5;
            },
            paddingBottom: function(i: number, node: any) {
              return 5;
            }
          },
          margin: [0, 20, 0, 0]
        },
    ...(logoBase64 ? [
        { text: '', pageBreak: 'before' as const },
        {
          image: logoBase64,
          width: 595.28,
          height: 841.89,
          absolutePosition: { x: 0, y: 0 }
        }
      ] : [])
      ],
      styles: {
        header: {
          fontSize: 24,
          bold: true,
          color: '#2c3e50',
          margin: [0, 0, 0, 10]
        },
        projectName: {
          fontSize: 18,
          bold: true,
          color: '#3498db',
          margin: [0, 0, 0, 20]
        },
        label: {
          fontSize: 11,
          color: '#7f8c8d',
          bold: true
        },
        value: {
          fontSize: 11,
          color: '#2c3e50'
        },
        netPrice: {
          fontSize: 11,
          color: '#2c3e50',
          bold: true
        },
        table: {
          margin: [0, 0, 0, 20]
        },
        sectionHeader: {
          fontSize: 16,
          bold: true,
          color: '#2c3e50',
          margin: [0, 0, 0, 10]
        },
        summaryLabel: {
          fontSize: 12,
          bold: true,
          color: '#2c3e50'
        },
        summaryValue: {
          fontSize: 12,
          bold: true,
          color: '#2c3e50'
        },
        tableHeader: {
          fontSize: 10,
          bold: true,
          color: '#ffffff'
        },
        tableCell: {
          fontSize: 9
        }
      } as StyleDictionary,
 footer: (currentPage: number, pageCount: number) => {
  return {
    stack: [
      
      {
        columns: [
          {
            text: `Generated on ${new Date().toLocaleDateString()}`,
            alignment: 'left',
            fontSize: 8,
            color: '#95a5a6',
            margin: [40, 0, 0, 0]
          },
          {
            text: `Page ${currentPage} of ${pageCount}`,
            alignment: 'right',
            fontSize: 8,
            color: '#95a5a6',
            margin: [0, 0, 40, 0]
          }
        ]
      }
    ],
    margin: [0, 0, 0, 10]
  };
}
    };

    this.pdfMake.createPdf(docDefinition).open();
  }

  private createInstallmentsTable(installments: any[]): Content {
    const body: TableCell[][] = [];
    
    // Table Header
    body.push([
      { text: 'Instl#', style: 'tableHeader', alignment: 'center', fillColor: '#2c3e50' } as TableCell,
      { text: 'Description', style: 'tableHeader', alignment: 'center', fillColor: '#2c3e50' } as TableCell,
      { text: 'Date', style: 'tableHeader', alignment: 'center', fillColor: '#2c3e50' } as TableCell,
      { text: 'Percentage', style: 'tableHeader', alignment: 'center', fillColor: '#2c3e50' } as TableCell,
      { text: 'Total Percentage', style: 'tableHeader', alignment: 'center', fillColor: '#2c3e50' } as TableCell,
      { text: 'Amount (PKR)', style: 'tableHeader', alignment: 'center', fillColor: '#2c3e50' } as TableCell
    ]);
    
    // Table Rows
    installments.forEach((installment, index) => {
      const rowColor = index % 2 === 0 ? '#f8f9fa' : '#ffffff';
      
      body.push([
        { 
          text: (index + 1).toString(), 
          style: 'tableCell', 
          alignment: 'center',
          fillColor: rowColor
        } as TableCell,
        { 
          text: installment.description || '', 
          style: 'tableCell',
          fillColor: rowColor
        } as TableCell,
        { 
          text: installment.dueDate ? new Date(installment.dueDate).toLocaleDateString() : '', 
          style: 'tableCell',
          alignment: 'center',
          fillColor: rowColor
        } as TableCell,
        { 
          text: (installment.actualpercentage || 0).toFixed(2) + '%', 
          style: 'tableCell',
          alignment: 'right',
          fillColor: rowColor
        } as TableCell,
        { 
          text: (installment.percentage || 0).toFixed(2) + '%', 
          style: 'tableCell',
          alignment: 'right',
          fillColor: rowColor
        } as TableCell,
        { 
          text: this.formatNumber(installment.amount || 0), 
          style: 'tableCell',
          alignment: 'right',
          fillColor: rowColor
        } as TableCell
      ]);
    });
    
    const table: Table = {
      headerRows: 1,
      widths: ['10%', '25%', '20%','15%', '15%', '15%'],
      body: body
    };

    const content: Content = {
      table: table,
      layout: {
        fillColor: (rowIndex: number, node: any, columnIndex: number) => {
          return rowIndex === 0 ? '#2c3e50' : null;
        },
        hLineWidth: (i: number, node: any) => {
          return 0.5;
        },
        vLineWidth: (i: number, node: any) => {
          return 0.5;
        },
        hLineColor: (i: number, node: any) => {
          return '#bdc3c7';
        },
        vLineColor: (i: number, node: any) => {
          return '#bdc3c7';
        },
        paddingTop: (i: number, node: any) => {
          return 6;
        },
        paddingBottom: (i: number, node: any) => {
          return 6;
        }
      }
    };

    return content;
  }

  private getCustomTotalPercentage(installments: any[]): number {
    return installments.reduce((sum, item) => sum + (parseFloat(item.percentage) || 0), 0);
  }

  private getCustomTotal(installments: any[]): number {
    return installments.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  }

  private formatNumber(num: number | string): string {
    const n = typeof num === 'string' ? parseFloat(num) : num;
    return n.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
  }

  async getBase64FromUrl(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
}