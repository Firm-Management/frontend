import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Modal } from "../components/Modal";
import { useDeleteFirmMutation, useGetFirmsQuery } from "../redux/api/firmApi";
import { useGetTransactionsQuery } from "../redux/api/transactionApi";
import { toast } from "react-toastify";
import { FiEye, FiEdit, FiTrash } from "react-icons/fi";
import { formatCurrency } from "../helpers/FormatCurrency";
import {
  getFinancialYearOptions,
  getFinancialYearRange,
} from "../helpers/FormatDate";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from "chart.js";
import ExportFirmsPDF from "../components/ExportFirmsPDF";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
);

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const AllFirms = () => {
  const [filters, setFilters] = useState({ financialYear: "" });
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [searchQuery] = useState("");
  const [selectedFirmId, setSelectedFirmId] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // NEW state for month & type selection
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number | null>(
    null
  );
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const [deleteFirm] = useDeleteFirmMutation();
  const { data: firms, isLoading } = useGetFirmsQuery({
    financialYear: filters.financialYear,
  });
  const { data: transactions } = useGetTransactionsQuery();

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteFirm(id).unwrap();
      toast.success("Firm deleted successfully!");
      setShowDeleteModal(false);
    } catch {
      toast.error("Error deleting firm.");
    }
  };

  const handleSort = (field: "name" | "balance" | "purchase" | "sale") => {
    setSortField(field);
    setSortOrder((prev) =>
      field === sortField ? (prev === "asc" ? "desc" : "asc") : "asc"
    );
  };

  const handleOpenDeleteModal = (id: number) => {
    setSelectedFirmId(id);
    setShowDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setSelectedFirmId(null);
    setShowDeleteModal(false);
  };

  const filteredFirms = useMemo(() => {
    return firms?.data.filter((firm) =>
      firm.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [firms?.data, searchQuery]);

  const sortedFirms = useMemo(() => {
    if (!filteredFirms) return [];
    return [...filteredFirms].sort((a, b) => {
      let result = 0;
      switch (sortField) {
        case "name":
          result = a.name.localeCompare(b.name);
          break;
        case "balance":
          result = a.balance - b.balance;
          break;
        case "purchase":
          result = a.totalPurchase - b.totalPurchase;
          break;
        case "sale":
          result = a.totalSale - b.totalSale;
          break;
      }
      return sortOrder === "asc" ? result : -result;
    });
  }, [filteredFirms, sortField, sortOrder]);

  const summary = useMemo(() => {
    return filteredFirms?.reduce(
      (acc, firm) => {
        acc.totalSale += firm.totalSale;
        acc.totalPurchase += firm.totalPurchase;
        acc.totalDeposit += firm.totalDeposit;
        acc.totalWithdraw += firm.totalWithdraw;
        acc.totalBalance += firm.balance;
        firm.balance > 0
          ? (acc.toCollect += firm.balance)
          : (acc.toPay += Math.abs(firm.balance));
        return acc;
      },
      {
        totalSale: 0,
        totalPurchase: 0,
        totalDeposit: 0,
        totalWithdraw: 0,
        totalBalance: 0,
        toCollect: 0,
        toPay: 0,
      }
    );
  }, [filteredFirms]);

  const { startOfFY: startDate, endOfFY: endDate } = getFinancialYearRange(
    filters.financialYear
  );

  const getMonthIndex = (date: Date) => {
    const yearDiff = date.getFullYear() - startDate.getFullYear();
    const monthDiff = date.getMonth() - startDate.getMonth();
    const diff = yearDiff * 12 + monthDiff;
    return diff >= 0 && diff < 12 ? diff : -1;
  };

  const salesPerMonth = useMemo(() => {
    const arr = Array(12).fill(0);
    transactions?.data.forEach((tx) => {
      if (tx.type === "sale") {
        const date = new Date(tx.date);
        if (date >= startDate && date <= endDate) {
          const idx = getMonthIndex(date);
          if (idx !== -1) arr[idx] += Math.abs(tx.amount);
        }
      }
    });
    return arr;
  }, [transactions?.data, startDate, endDate]);

  const purchasesPerMonth = useMemo(() => {
    const arr = Array(12).fill(0);
    transactions?.data.forEach((tx) => {
      if (tx.type === "purchase") {
        const date = new Date(tx.date);
        if (date >= startDate && date <= endDate) {
          const idx = getMonthIndex(date);
          if (idx !== -1) arr[idx] += Math.abs(tx.amount);
        }
      }
    });
    return arr;
  }, [transactions?.data, startDate, endDate]);

  const monthLabels = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const date = new Date(startDate);
      date.setMonth(date.getMonth() + i);
      return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
    });
  }, [startDate]);

  const chartData = {
    labels: monthLabels,
    datasets: [
      { label: "Sales (INR)", data: salesPerMonth, backgroundColor: "#4caf50" },
      {
        label: "Purchases (INR)",
        data: purchasesPerMonth,
        backgroundColor: "#f44336",
      },
    ],
  };

  // Chart click handler
  const chartOptions = {
    responsive: true,
    onClick: (_: any, elements: any[]) => {
      if (elements.length > 0) {
        const { datasetIndex, index } = elements[0];
        const type = datasetIndex === 0 ? "sale" : "purchase"; // dataset 0 = sales, 1 = purchases
        setSelectedMonthIndex(index);
        setSelectedType(type);
      }
    },
  };

  // Transactions for selected month+type
  const transactionsForSelectedMonth = useMemo(() => {
    if (selectedMonthIndex === null || !selectedType) return [];
    return (
      transactions?.data.filter((tx) => {
        const date = new Date(tx.date);
        const idx = getMonthIndex(date);
        return (
          idx === selectedMonthIndex &&
          tx.type === selectedType &&
          date >= startDate &&
          date <= endDate
        );
      }) ?? []
    );
  }, [
    transactions?.data,
    selectedMonthIndex,
    selectedType,
    startDate,
    endDate,
  ]);

  if (isLoading) return <div className="spinner">Loading...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-semibold text-gray-800">Firms</h1>
        <Link
          to="/firm/add-firm"
          className="bg-teal-600 text-white px-6 py-2 rounded-md hover:bg-teal-700 transition"
        >
          Add Firm
        </Link>
      </div>
      <div className="flex gap-2">
        <ExportFirmsPDF
          summary={summary}
          filters={filters}
          sortedFirms={sortedFirms}
        />
      </div>

      <div className="flex justify-between items-center mb-4">
        <p>Total Firms: {filteredFirms?.length ?? 0}</p>
        <div className="flex flex-col">
          <label htmlFor="financialYear" className="text-sm font-medium">
            Financial Year
          </label>
          <select
            id="financialYear"
            name="financialYear"
            value={filters.financialYear}
            onChange={handleFilterChange}
            className="mt-1 p-2 border rounded"
          >
            {getFinancialYearOptions().map((fy) => (
              <option key={fy} value={fy}>
                {fy}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Sales", value: summary?.totalSale, color: "green" },
          {
            label: "Total Purchases",
            value: summary?.totalPurchase,
            color: "red",
          },
          { label: "To Collect", value: summary?.toCollect, color: "blue" },
          { label: "To Pay", value: summary?.toPay, color: "orange" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className={`p-4 bg-gray-50 rounded-lg shadow hover:bg-${color}-50 transition`}
          >
            <p className="text-sm text-gray-600">{label}</p>
            <p className={`text-xl font-semibold text-${color}-600`}>
              {formatCurrency(value || 0)}
            </p>
          </div>
        ))}
      </div>

      {/* Total Balance */}
      <div className="text-center bg-gray-100 p-4 rounded-lg">
        <p className="text-lg font-semibold text-gray-800">
          Total Balance:{" "}
          <span className="text-2xl font-bold text-indigo-600">
            {formatCurrency(summary?.totalBalance || 0)}
          </span>
        </p>
      </div>

      {/* Bar Chart */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-800 mb-4">
          Monthly Sales vs Purchases
        </h3>
        <Bar data={chartData} options={chartOptions} />
      </div>

      <table className="table-auto w-full bg-gray-50 rounded shadow">
        <thead>
          <tr className="bg-teal-600 text-white">
            {[
              { key: "name", label: "Firm Name" },
              { key: "purchase", label: "Total Purchase" },
              { key: "sale", label: "Total Sale" },
              { key: "balance", label: "Balance" },
            ].map(({ key, label }) => (
              <th
                key={key}
                className="px-4 py-2 cursor-pointer"
                onClick={() => handleSort(key as any)}
              >
                {label} {sortField === key && (sortOrder === "asc" ? "▲" : "▼")}
              </th>
            ))}
            <th className="px-4 py-2">Withdraw</th>
            <th className="px-4 py-2">Deposit</th>
            <th className="px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedFirms.map((firm) => (
            <tr
              key={firm.id}
              className="odd:bg-white even:bg-gray-100 text-gray-800"
            >
              <td className="px-4 py-2">{firm.name}</td>
              <td className="px-4 py-2">
                {formatCurrency(firm.totalPurchase)}
              </td>
              <td className="px-4 py-2">{formatCurrency(firm.totalSale)}</td>
              <td className="px-4 py-2">{formatCurrency(firm.balance)}</td>
              <td className="px-4 py-2">
                {formatCurrency(firm.totalWithdraw)}
              </td>
              <td className="px-4 py-2">{formatCurrency(firm.totalDeposit)}</td>
              <td className="px-4 py-2 flex gap-2">
                <Link
                  to={`/firm/${firm.id}`}
                  className="text-teal-600 hover:underline"
                >
                  <FiEye />
                </Link>
                <Link
                  to={`/firm/edit-firm/${firm.id}`}
                  className="text-teal-600 hover:underline"
                >
                  <FiEdit />
                </Link>
                <button
                  onClick={() => handleOpenDeleteModal(firm.id)}
                  className="text-red-600 hover:underline"
                >
                  <FiTrash />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {showDeleteModal && selectedFirmId !== null && (
        <Modal
          title="Confirm Deletion"
          message="Are you sure you want to delete this firm?"
          onConfirm={() => handleDelete(selectedFirmId)}
          onCancel={handleCloseDeleteModal}
        />
      )}
      {selectedMonthIndex !== null && selectedType && (
        <Modal
          title={`Transactions - ${selectedType.toUpperCase()} (${
            monthLabels[selectedMonthIndex]
          })`}
          onCancel={() => {
            setSelectedMonthIndex(null);
            setSelectedType(null);
          }}
          transactions={transactionsForSelectedMonth}
        ></Modal>
      )}
    </div>
  );
};

export default AllFirms;
