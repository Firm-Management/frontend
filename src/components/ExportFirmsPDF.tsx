import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";
import { formatCurrency } from "../helpers/FormatCurrency";

interface Props {
  summary: any;
  filters: { financialYear: string };
  sortedFirms: any[];
}

const ExportFirmsPDF: React.FC<Props> = ({ summary, filters, sortedFirms }) => {
  const handleExportPDF = async () => {
    const doc = new jsPDF("p", "pt", "a4");

    // Title
    doc.setFontSize(18);
    doc.text("Firms Report", 40, 40);

    // Financial Year Info
    if (filters.financialYear) {
      doc.setFontSize(12);
      doc.text(`Financial Year: ${filters.financialYear}`, 40, 65);
    }

    // Summary Section
    doc.setFontSize(14);
    doc.text("Summary", 40, 100);
    doc.setFontSize(11);
    doc.text(`Total Sales: ${summary?.totalSale || 0}`, 40, 120);
    doc.text(`Total Purchases: ${summary?.totalPurchase || 0}`, 40, 140);
    doc.text(`To Collect: ${summary?.toCollect || 0}`, 40, 160);
    doc.text(`To Pay: ${summary?.toPay || 0}`, 40, 180);
    doc.text(`Total Balance: ${summary?.totalBalance || 0}`, 40, 200);

    // Add Chart as Image (if exists)
    const chartCanvas = document.querySelector(
      "canvas"
    ) as HTMLCanvasElement | null;
    if (chartCanvas) {
      const chartImg = await html2canvas(chartCanvas);
      const chartData = chartImg.toDataURL("image/png");
      doc.addImage(chartData, "PNG", 40, 230, 500, 250); // x, y, w, h
    }

    // Firms Table
    autoTable(doc, {
      startY: 500,
      head: [["Firm Name", "Total Purchase", "Total Sale", "Balance"]],
      body: sortedFirms
        ?.sort((a, b) => b.totalSale - a.totalSale)
        .map((firm) => [
          firm.name,
          firm.totalPurchase,
          firm.totalSale,
          firm.balance,
        ]),
    });

    doc.save("firms-report.pdf");
  };

  return (
    <button
      onClick={handleExportPDF}
      className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition"
    >
      Export PDF
    </button>
  );
};

export default ExportFirmsPDF;
