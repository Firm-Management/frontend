import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Modal } from "../components/Modal";
import { useDeleteFirmMutation, useGetFirmsQuery } from "../redux/api/firmApi";
import { useGetTransactionsQuery } from "../redux/api/transactionApi";
import { toast } from "react-toastify";
import { FiEye, FiEdit, FiTrash } from "react-icons/fi"; // Importing icons
import { formatCurrency } from "../helpers/FormatCurrency";

const AllFirms = () => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedFirmId, setSelectedFirmId] = useState<number | null>(null);
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [searchQuery, setSearchQuery] = useState("");

  const [deleteFirm] = useDeleteFirmMutation();
  const { data: firms, isLoading: isFirmsLoading } = useGetFirmsQuery();
  const { data: transactions } = useGetTransactionsQuery();

  const calculateTotal = useMemo(() => {
    return (type: "sale" | "purchase" | "deposit" | "withdrawal") =>
      transactions?.data
        .filter((tx) => tx.type === type)
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
  }, [transactions?.data]);

  const handleDelete = async (id: number) => {
    try {
      await deleteFirm(id).unwrap();
      toast.success("Firm deleted successfully!");
      setShowDeleteModal(false);
    } catch (error) {
      toast.error("Error deleting firm.");
    }
  };

  const handleOpenDeleteModal = (firmId: number) => {
    setSelectedFirmId(firmId);
    setShowDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedFirmId(null);
  };

  const handleSort = (field: "name" | "balance" | "purchase" | "sale") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredFirms = useMemo(
    () =>
      firms?.data.filter((firm) =>
        firm.name.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [firms?.data, searchQuery]
  );

  const sortedFirms = useMemo(() => {
    return filteredFirms?.sort((a, b) => {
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
        default:
          break;
      }
      return sortOrder === "asc" ? result : -result;
    });
  }, [filteredFirms, sortField, sortOrder]);

  if (isFirmsLoading) return <div className="spinner">Loading...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <h1 className="text-3xl font-semibold text-center text-gray-800 mb-4">
        Firms
      </h1>
      <div className="flex justify-between items-center mb-6">
        <input
          type="text"
          placeholder="Search firms..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-4 py-2 border rounded-md w-2/3 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
        />
        Total Firms: {filteredFirms?.length}
        <Link
          to="/firm/add-firm"
          className="text-white bg-teal-600 px-6 py-3 rounded-md hover:bg-teal-700 transition-all duration-200"
        >
          Add Firm
        </Link>
      </div>

      <div className="p-6 bg-white rounded-2xl shadow-lg space-y-6 border border-gray-200">
        <h2 className="text-3xl font-bold text-gray-800 text-center">
          Financial Summary
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 text-center">
          <div className="p-6 bg-gray-50 rounded-lg shadow-sm hover:bg-green-50 transition duration-300">
            <p className="text-sm font-medium text-gray-600">Total Sales</p>
            <p className="text-xl font-semibold text-green-600">
              {formatCurrency(calculateTotal("sale") || 0)}
            </p>
          </div>

          <div className="p-6 bg-gray-50 rounded-lg shadow-sm hover:bg-red-50 transition duration-300">
            <p className="text-sm font-medium text-gray-600">Total Purchases</p>
            <p className="text-xl font-semibold text-red-600">
              {formatCurrency(calculateTotal("purchase") || 0)}
            </p>
          </div>

          <div className="p-6 bg-gray-50 rounded-lg shadow-sm hover:bg-blue-50 transition duration-300">
            <p className="text-sm font-medium text-gray-600">To Collect</p>
            <p className="text-xl font-semibold text-blue-600">
              {formatCurrency(
                (calculateTotal("sale") || 0) - (calculateTotal("deposit") || 0)
              )}
            </p>
          </div>

          <div className="p-6 bg-gray-50 rounded-lg shadow-sm hover:bg-orange-50 transition duration-300">
            <p className="text-sm font-medium text-gray-600">To Pay</p>
            <p className="text-xl font-semibold text-orange-600">
              {formatCurrency(
                (calculateTotal("purchase") || 0) -
                  (calculateTotal("withdrawal") || 0)
              )}
            </p>
          </div>
        </div>
        <div className="text-center bg-gray-100 p-4 rounded-lg">
          <p className="text-lg font-semibold text-gray-800">
            Total Balance:{" "}
            <span className="text-2xl font-bold text-indigo-600">
              {formatCurrency(
                (calculateTotal("sale") || 0) -
                  (calculateTotal("deposit") || 0) -
                  ((calculateTotal("purchase") || 0) -
                    (calculateTotal("withdrawal") || 0))
              )}
            </span>
          </p>
        </div>
      </div>
      <table className="table-auto w-full bg-gray-50 rounded-lg shadow-md">
        <thead>
          <tr className="bg-teal-600 text-white">
            <th
              className="px-4 py-2 cursor-pointer"
              onClick={() => handleSort("name")}
            >
              Firm Name{" "}
              {sortField === "name" && (sortOrder === "asc" ? "▲" : "▼")}
            </th>
            <th
              className="px-4 py-2 cursor-pointer"
              onClick={() => handleSort("purchase")}
            >
              Total Purchase{" "}
              {sortField === "purchase" && (sortOrder === "asc" ? "▲" : "▼")}
            </th>
            <th className="px-4 py-2">Total Withdraw</th>
            <th
              className="px-4 py-2 cursor-pointer"
              onClick={() => handleSort("sale")}
            >
              Total Sale{" "}
              {sortField === "sale" && (sortOrder === "asc" ? "▲" : "▼")}
            </th>
            <th className="px-4 py-2">Total Deposit</th>
            <th
              className="px-4 py-2 cursor-pointer"
              onClick={() => handleSort("balance")}
            >
              Balance{" "}
              {sortField === "balance" && (sortOrder === "asc" ? "▲" : "▼")}
            </th>
            <th className="px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedFirms?.map((firm) => (
            <tr
              key={firm.id}
              className="text-gray-800 odd:bg-white even:bg-gray-100"
            >
              <td className="px-4 py-2 font-medium capitalize">{firm.name}</td>
              <td className="px-4 py-2">
                {formatCurrency(firm.totalPurchase)}
              </td>
              <td className="px-4 py-2">
                {formatCurrency(firm.totalWithdraw)}
              </td>
              <td className="px-4 py-2">{formatCurrency(firm.totalSale)}</td>
              <td className="px-4 py-2">{formatCurrency(firm.totalDeposit)}</td>
              <td className="px-4 py-2">{formatCurrency(firm.balance)}</td>
              <td className="px-4 py-2 flex gap-x-3">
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
          onConfirm={() => handleDelete(selectedFirmId!)}
          onCancel={handleCloseDeleteModal}
        />
      )}
    </div>
  );
};

export default AllFirms;
