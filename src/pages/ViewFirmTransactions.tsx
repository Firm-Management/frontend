import { useParams, Link } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useMemo, useState } from "react";
import { FaCalendarAlt, FaTrash, FaEdit } from "react-icons/fa"; // Icons for actions
import { formatCurrency } from "../helpers/FormatCurrency";
import { Modal } from "../components/Modal";
import { useGetFirmByIdQuery } from "../redux/api/firmApi";
import {
  useDeleteTransactionMutation,
  useGetTransactionsByFirmIdQuery,
} from "../redux/api/transactionApi";
import { toast } from "react-toastify";
import { formatDate, getFinancialYearOptions } from "../helpers/FormatDate";

const ViewFirmTransactions = () => {
  const { id } = useParams<{ id: string }>();
  const [deleteTransaction] = useDeleteTransactionMutation();

  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    minAmount: "",
    maxAmount: "",
    transactionType: "",
    description: "",
    financialYear: "",
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTransactionId, setSelectedTransactionId] = useState<
    number | null
  >(null);
  const { data: firm } = useGetFirmByIdQuery(Number(id));

  const financialYear = filters.financialYear;
  const firmId = Number(id);

  const { data: transactions } = useGetTransactionsByFirmIdQuery({
    firmId,
    financialYear,
  });
  const handleOpenDeleteModal = (txid: number) => {
    setSelectedTransactionId(txid);
    setShowDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedTransactionId(null); // Clear the selected transaction when the modal is closed
  };

  const handleDeleteTransaction = async (transactionId: number) => {
    try {
      await deleteTransaction(transactionId).unwrap();
      setShowDeleteModal(false); // Close the modal after deletion
      toast.success("Transaction deleted successfully!"); // Show success toast
      setSelectedTransactionId(null); // Clear the selected transaction after deletion
    } catch (error) {
      toast.error("Error deleting transaction."); // Show error toast
      console.error("Error deleting transaction", error);
    }
  };

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const filteredTransactions = transactions?.data.filter((tx) => {
    const txDate = new Date(tx.date).getTime();
    const startDate = filters.startDate
      ? new Date(filters.startDate).getTime()
      : null;
    const endDate = filters.endDate
      ? new Date(filters.endDate).getTime()
      : null;
    const minAmount = filters.minAmount ? parseFloat(filters.minAmount) : null;
    const maxAmount = filters.maxAmount ? parseFloat(filters.maxAmount) : null;
    const description = filters.description.toLowerCase();

    return (
      (!startDate || txDate >= startDate) &&
      (!endDate || txDate <= endDate) &&
      (!minAmount || tx.amount >= minAmount) &&
      (!maxAmount || tx.amount <= maxAmount) &&
      (!filters.transactionType || tx.type === filters.transactionType) &&
      (!description ||
        (tx.description || "").toLowerCase().includes(description))
    );
  });

  const calculateBalance = () =>
    filteredTransactions?.reduce((balance, tx) => {
      if (tx.type === "sale" || tx.type === "withdrawal") {
        return balance + tx.amount;
      } else if (tx.type === "purchase" || tx.type === "deposit") {
        return balance - tx.amount;
      }
      return balance;
    }, 0);

  const calculateTotal = useMemo(() => {
    return (type: "sale" | "purchase" | "deposit" | "withdrawal") =>
      transactions?.data
        .filter((tx) => tx.type === type)
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
  }, [transactions?.data]);

  const totalCredit = filteredTransactions
    ?.filter((tx) => tx.type === "sale" || tx.type === "withdrawal")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalDebit = filteredTransactions
    ?.filter((tx) => tx.type === "purchase" || tx.type === "deposit")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const balance =
    (calculateBalance() || 0) + (transactions?.lastYearBalance || 0);

  const handleExportToPDF = () => {
    if (filteredTransactions?.length === 0) {
      alert("No transactions to export!");
      return;
    }

    const doc = new jsPDF("portrait");

    // Header Section
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("HARI OM ENTERPRISES", 105, 15, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(
      "Street 6/6, Bharat Nagar, Kanganpur, Sirsa, Haryana-125055",
      105,
      22,
      { align: "center" }
    );
    doc.text("GSTIN: 06ALUPN8930B1ZU", 105, 27, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.text("Account Ledger", 105, 32, { align: "center" });
    // const startDate =
    //   filters.startDate ||
    //   new Date(firmTransactions[0].date).toLocaleDateString();
    // const endDate = filters.endDate || new Date().toLocaleDateString();

    // doc.text(`(From ${startDate} to ${endDate})`, 105, 37, {
    //   align: "center",
    // });
    doc.text(`Account: ${firm?.data?.name || "Firm Name"}`, 105, 42, {
      align: "center",
    });

    // Table Columns
    const tableHeaders = [
      ["Date", "Type", "Particulars", "Debit", "Credit", "Balance"],
    ];

    let runningBalance = 0;

    const tableData = filteredTransactions?.map((tx) => {
      runningBalance +=
        tx.type === "purchase" || tx.type === "deposit"
          ? -tx.amount
          : tx.amount;
      return [
        new Date(tx.date).toLocaleDateString(),
        tx.type,
        tx.description || "N/A",
        tx.type === "purchase" || tx.type === "deposit" ? tx.amount : "-",
        tx.type === "sale" || tx.type === "withdrawal" ? tx.amount : "-",
        runningBalance,
      ];
    });

    autoTable(doc, {
      head: tableHeaders,
      body: tableData,
      startY: 55,
      styles: {
        fontSize: 10,
        cellPadding: 2,
        halign: "center",
        valign: "middle",
      },
      headStyles: {
        fillColor: [22, 160, 133],
        textColor: 255,
        fontStyle: "bold",
      },
      bodyStyles: {
        lineColor: [0, 0, 0],
        lineWidth: 0.1,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
      margin: { bottom: 30 },
      didDrawPage: (data) => {
        // @ts-ignore
        const pageCount = doc.internal.getNumberOfPages();
        doc.setFont("helvetica", "italic");
        doc.setFontSize(10);
        doc.text(
          `Page ${data.pageNumber} of ${pageCount}`,
          105,
          doc.internal.pageSize.height - 10,
          { align: "center" }
        );
        // @ts-ignore

        const finalY = data.cursor.y + 10;

        doc.setFont("helvetica", "bold");
        doc.text(`Total Credit: Rs ${totalCredit?.toFixed(2)}`, 14, finalY);
        doc.text(`Total Debit: Rs ${totalDebit?.toFixed(2)}`, 14, finalY + 6);
        doc.text(`Final Balance: Rs ${balance?.toFixed(2)}`, 14, finalY + 12);
      },
    });

    doc.save(`${firm?.data?.name || "Firm"}_ledger.pdf`);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <h1 className="text-3xl font-semibold text-center text-blue-800">
        Balance Sheet for {firm?.data?.name}
      </h1>
      <div className="flex justify-between items-center mb-4">
        <Link
          to={`/firm/add-transaction/${id}`}
          className="text-white bg-green-600 px-4 py-2 rounded-md hover:bg-green-700"
        >
          Add Transaction
        </Link>

        <button
          onClick={handleExportToPDF}
          className="text-white bg-blue-600 px-6 py-3 rounded-md hover:bg-blue-700"
        >
          Export to PDF
        </button>
      </div>

      <div className="p-6 bg-gray-50 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-blue-700">Summary</h2>
        <div className="grid grid-cols-4 gap-6 mt-4">
          <div className="text-center">
            <p className="font-semibold text-lg">Opening Bal</p>
            <p className="text-xl text-green-600">
              {formatCurrency(transactions?.lastYearBalance || 0)}
            </p>
          </div>
          {(calculateTotal("sale") || 0) > (calculateTotal("purchase") || 0) ? (
            <>
              <div className="text-center">
                <p className="font-semibold text-lg">Total Sale</p>
                <p className="text-xl text-green-600">
                  {formatCurrency(calculateTotal("sale") || 0)}
                </p>
              </div>

              <div className="text-center">
                <p className="font-semibold text-lg">Total Credit</p>
                <p className="text-xl text-green-600">
                  {formatCurrency(calculateTotal("deposit") || 0)}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="text-center">
                <p className="font-semibold text-lg">Total Purchase</p>
                <p className="text-xl text-red-600">
                  {formatCurrency(calculateTotal("purchase") || 0)}
                </p>
              </div>

              <div className="text-center">
                <p className="font-semibold text-lg">Total Debit</p>
                <p className="text-xl text-red-600">
                  {formatCurrency(calculateTotal("withdrawal") || 0)}
                </p>
              </div>
            </>
          )}

          <div className="text-center">
            <p className="font-semibold text-lg">Balance</p>
            <p className="text-xl">{formatCurrency(balance)}</p>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="p-4 bg-gray-50 rounded-lg shadow-md space-y-4">
        <h2 className="text-lg font-semibold text-blue-600">Filters</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-4">
          <div className="flex flex-col">
            <label htmlFor="startDate" className="text-sm font-medium">
              Start Date
            </label>
            <div className="relative">
              <FaCalendarAlt className="absolute left-3 top-3 text-gray-400" />
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                className="mt-1 p-2 w-full border rounded pl-10"
              />
            </div>
          </div>
          <div className="flex flex-col">
            <label htmlFor="endDate" className="text-sm font-medium">
              End Date
            </label>
            <div className="relative">
              <FaCalendarAlt className="absolute left-3 top-3 text-gray-400" />
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                className="mt-1 p-2 w-full border rounded pl-10"
              />
            </div>
          </div>
          <div className="flex flex-col">
            <label htmlFor="minAmount" className="text-sm font-medium">
              Min Amount
            </label>
            <input
              type="number"
              id="minAmount"
              name="minAmount"
              value={filters.minAmount}
              onChange={handleFilterChange}
              className="mt-1 p-2 w-full border rounded"
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="maxAmount" className="text-sm font-medium">
              Max Amount
            </label>
            <input
              type="number"
              id="maxAmount"
              name="maxAmount"
              value={filters.maxAmount}
              onChange={handleFilterChange}
              className="mt-1 p-2 w-full border rounded"
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="financialYear" className="text-sm font-medium">
              Financial Year
            </label>
            <select
              id="financialYear"
              name="financialYear"
              value={filters.financialYear}
              onChange={handleFilterChange}
              className="mt-1 p-2 w-full border rounded"
            >
              {getFinancialYearOptions().map((fy) => (
                <option key={fy} value={fy}>
                  {fy}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label htmlFor="transactionType" className="text-sm font-medium">
              Transaction Type
            </label>
            <select
              id="transactionType"
              name="transactionType"
              value={filters.transactionType}
              onChange={handleFilterChange}
              className="mt-1 p-2 w-full border rounded"
            >
              <option value="">All</option>
              <option value="sale">Sale</option>
              <option value="purchase">Purchase</option>
              <option value="deposit">Deposit</option>
              <option value="withdrawal">Withdrawal</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <input
              type="text"
              id="description"
              name="description"
              value={filters.description}
              onChange={handleFilterChange}
              className="mt-1 p-2 w-full border rounded"
            />
          </div>
        </div>
      </div>

      {filteredTransactions?.length === 0 ? (
        <div className="text-center py-6">
          <h2 className="text-xl font-medium text-gray-600">
            No transactions found for the selected filters.
          </h2>
          <p className="text-gray-500">Try adjusting the filters.</p>
        </div>
      ) : (
        <table className="min-w-full table-auto bg-white rounded-lg shadow-md overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">Date</th>
              <th className="p-4 text-left">Description</th>
              <th className="p-4 text-left">Transaction Type</th>
              <th className="p-4 text-left">Credit (₹)</th>
              <th className="p-4 text-left">Debit (₹)</th>
              <th className="p-4 text-left">Running Balance (₹)</th>
              <th className="p-4 text-left">Actions</th>
              <th className="p-4 text-left"></th>
            </tr>
          </thead>
          <tbody>
            {transactions?.lastYearBalance !== 0 ? (
              <tr className="border-b hover:bg-gray-50 transition-colors">
                <td className="p-4"></td>
                <td className="p-4">Opening Balance</td>
                <td className="p-4 capitalize">Prev. Balance</td>
                <td className="p-4 text-green-600">
                  {transactions?.lastYearBalance &&
                  transactions?.lastYearBalance > 0
                    ? formatCurrency(transactions?.lastYearBalance || 0)
                    : "-"}
                </td>
                <td className="p-4 text-red-600">
                  {transactions?.lastYearBalance &&
                  transactions?.lastYearBalance < 0
                    ? formatCurrency(transactions?.lastYearBalance || 0)
                    : "-"}
                </td>
                <td className="p-4">
                  {formatCurrency(transactions?.lastYearBalance || 0)}
                </td>
                <td className="p-4 flex space-x-2">
                  <button className="text-white bg-red-600 px-4 py-2 rounded-md hover:bg-red-700">
                    <FaTrash />
                  </button>
                  <button className="text-white bg-yellow-600 px-4 py-2 rounded-md hover:bg-yellow-700">
                    <FaEdit />
                  </button>
                </td>
              </tr>
            ) : (
              <></>
            )}
            {filteredTransactions
              ?.sort(
                (a, b) =>
                  new Date(a.date).getTime() - new Date(b.date).getTime()
              )
              .reduce((acc, tx) => {
                const previousBalance =
                  acc.length > 0 ? acc[acc.length - 1].runningBalance : 0;
                const runningBalance =
                  tx.type === "sale" || tx.type === "withdrawal"
                    ? previousBalance + tx.amount
                    : previousBalance - tx.amount;

                return [...acc, { ...tx, runningBalance }];
              }, [] as ((typeof filteredTransactions)[number] & { runningBalance: number })[])
              .map((tx: any) => (
                <tr
                  key={tx.id}
                  className="border-b hover:bg-gray-50 transition-colors"
                >
                  <td className="p-4">{formatDate(tx.date)}</td>
                  <td className="p-4">{tx.description || "N/A"}</td>
                  <td className="p-4 capitalize">{tx.type}</td>
                  <td className="p-4 text-green-600">
                    {tx.type === "sale" || tx.type === "withdrawal"
                      ? formatCurrency(tx.amount)
                      : "-"}
                  </td>
                  <td className="p-4 text-red-600">
                    {tx.type === "purchase" || tx.type === "deposit"
                      ? formatCurrency(tx.amount)
                      : "-"}
                  </td>
                  <td className="p-4">
                    {formatCurrency(
                      tx.runningBalance + (transactions?.lastYearBalance || 0)
                    )}
                  </td>
                  <td className="p-4 flex space-x-2">
                    <button
                      onClick={() => handleOpenDeleteModal(tx.id)}
                      className="text-white bg-red-600 px-4 py-2 rounded-md hover:bg-red-700"
                    >
                      <FaTrash />
                    </button>
                    <Link
                      to={`/firm/edit-transaction/${tx.id}`}
                      className="text-white bg-yellow-600 px-4 py-2 rounded-md hover:bg-yellow-700"
                    >
                      <FaEdit />
                    </Link>
                  </td>
                </tr>
              ))}
          </tbody>
          <tfoot className="bg-gray-100">
            <tr>
              <td className="p-4 font-semibold" colSpan={3}>
                Total
              </td>
              <td className="p-4 font-semibold">
                {formatCurrency(
                  transactions && transactions.lastYearBalance > 0
                    ? (totalCredit || 0) + transactions.lastYearBalance
                    : totalCredit || 0
                )}
              </td>
              <td className="p-4 font-semibold">
                {formatCurrency(
                  transactions && transactions.lastYearBalance <= 0
                    ? (totalDebit || 0) - transactions.lastYearBalance
                    : totalDebit || 0
                )}
              </td>
              <td className="p-4 font-semibold" colSpan={2} />
            </tr>
            <tr>
              <td className="p-4 font-semibold" colSpan={4}>
                Final Balance
              </td>
              <td className="p-4 font-semibold">
                {formatCurrency(balance || 0)}
              </td>
              <td className="p-4 font-semibold" colSpan={2} />
            </tr>
          </tfoot>
        </table>
      )}
      {showDeleteModal && selectedTransactionId && (
        <Modal
          title="Confirm Deletion"
          message="Are you sure you want to delete this transaction?"
          onConfirm={() => handleDeleteTransaction(selectedTransactionId)} // Pass the selected transaction ID
          onCancel={handleCloseDeleteModal}
        />
      )}
    </div>
  );
};

export default ViewFirmTransactions;
