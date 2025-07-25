import { useState } from "react";
import { Link } from "react-router-dom";
import { FaTrash, FaEdit } from "react-icons/fa";
import { formatCurrency } from "../helpers/FormatCurrency";
import { Modal } from "../components/Modal";
import {
  useDeleteTransactionMutation,
  useGetTransactionsQuery,
} from "../redux/api/transactionApi";
import { formatDate } from "../helpers/FormatDate";

const AllTransactions = () => {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [transactionType, setTransactionType] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTransactionId, setSelectedTransactionId] = useState<
    number | null
  >(null);

  const { data: transactions } = useGetTransactionsQuery();
  const [deleteTransaction] = useDeleteTransactionMutation();

  // Handle open and close of delete modal
  const handleOpenDeleteModal = (txid: number) => {
    setSelectedTransactionId(txid);
    setShowDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedTransactionId(null);
  };

  // Handle transaction deletion
  const handleDeleteTransaction = async (transactionId: number) => {
    try {
      await deleteTransaction(transactionId).unwrap();

      setShowDeleteModal(false);
      setSelectedTransactionId(null);
    } catch (error) {
      console.error("Error deleting transaction", error);
    }
  };

  // Handle sorting logic
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder((prevOrder) => (prevOrder === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Sort transactions
  const sortedTransactions = transactions?.data
    ? [...transactions.data].sort((a, b) => {
        let fieldA, fieldB;
        if (sortField === "firmName") {
          fieldA = (a.firmDetails?.name).toLowerCase();
          fieldB = (b.firmDetails?.name).toLowerCase();
        } else {
          fieldA = a[sortField as keyof typeof a];
          fieldB = b[sortField as keyof typeof b];
        }

        if (fieldA < fieldB) return sortOrder === "asc" ? -1 : 1;
        if (fieldA > fieldB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      })
    : [];

  // Filter transactions based on search and date range
  const filteredTransactions = sortedTransactions?.filter((tx) => {
    const firmName = (tx?.firmDetails?.name).toLowerCase();
    const searchTerm = search.toLowerCase();
    const txDate = new Date(tx.date);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    return (
      (!start || txDate >= start) &&
      (!end || txDate <= end) &&
      (!transactionType || tx.type === transactionType) &&
      (firmName.includes(searchTerm) ||
        tx.description?.toLowerCase().includes(searchTerm) ||
        tx.type.toLowerCase().includes(searchTerm))
    );
  });

  // Calculate totals
  const totalCredit = filteredTransactions?.reduce((sum, tx) => {
    return tx.type === "sale" || tx.type === "withdrawal"
      ? sum + tx.amount
      : sum;
  }, 0);

  const totalDebit = filteredTransactions?.reduce((sum, tx) => {
    return tx.type === "purchase" || tx.type === "deposit"
      ? sum + tx.amount
      : sum;
  }, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <h1 className="text-3xl font-semibold text-center text-blue-800">
        All Transactions
      </h1>

      <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
        <input
          type="text"
          placeholder="Search by firm, description, or type..."
          className="border px-4 py-2 rounded-md w-1/4"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="date"
          className="border px-4 py-2 rounded-md"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <input
          type="date"
          className="border px-4 py-2 rounded-md"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
        <select
          className="border px-4 py-2 rounded-md"
          value={transactionType}
          onChange={(e) => setTransactionType(e.target.value)}
        >
          <option value="">All Types</option>
          <option value="sale">Sale</option>
          <option value="withdrawal">Withdrawal</option>
          <option value="purchase">Purchase</option>
          <option value="deposit">Deposit</option>
        </select>
        <Link
          to={`/firm/add-transaction/`}
          className="text-white bg-green-600 px-4 py-2 rounded-md hover:bg-green-700"
        >
          Add Transaction
        </Link>
      </div>

      <table className="min-w-full table-auto bg-white rounded-lg shadow-md overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th
              className="p-4 text-left cursor-pointer"
              onClick={() => handleSort("id")}
            >
              S. No.
            </th>
            <th
              className="p-4 text-left cursor-pointer"
              onClick={() => handleSort("date")}
            >
              Date
            </th>
            <th
              className="p-4 text-left cursor-pointer"
              onClick={() => handleSort("firmName")}
            >
              Firm Name
            </th>
            <th className="p-4 text-left">Description</th>
            <th
              className="p-4 text-left cursor-pointer"
              onClick={() => handleSort("type")}
            >
              Transaction Type
            </th>
            <th
              className="p-4 text-left cursor-pointer"
              onClick={() => handleSort("amount")}
            >
              Credit (₹)
            </th>
            <th
              className="p-4 text-left cursor-pointer"
              onClick={() => handleSort("amount")}
            >
              Debit (₹)
            </th>
            <th className="p-4 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredTransactions?.map((tx, index) => (
            <tr
              key={tx.id}
              className="border-b hover:bg-gray-50 transition-colors"
            >
              <td className="p-4">{index + 1}</td>
              <td className="py-4 px-2">{formatDate(tx.date)}</td>
              <td className="p-4">{tx?.firmDetails?.name}</td>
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
            <td className="p-4 font-bold text-right" colSpan={5}>
              Totals:
            </td>
            <td className="p-4 text-green-600 font-bold">
              {formatCurrency(totalCredit || 0)}
            </td>
            <td className="p-4 text-red-600 font-bold">
              {formatCurrency(totalDebit || 0)}
            </td>
            <td></td>
          </tr>
        </tfoot>
      </table>
      {showDeleteModal && selectedTransactionId && (
        <Modal
          title="Confirm Deletion"
          message="Are you sure you want to delete this transaction?"
          onConfirm={() => handleDeleteTransaction(selectedTransactionId)}
          onCancel={handleCloseDeleteModal}
        />
      )}
    </div>
  );
};

export default AllTransactions;
