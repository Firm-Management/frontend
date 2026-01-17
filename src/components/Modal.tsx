import React, { useEffect } from "react";
import { Transaction } from "../types/apiPayloadAndResponseTypes";
import { formatCurrency } from "../helpers/FormatCurrency";
import { Link } from "react-router-dom";

interface ModalProps {
  title: string;
  message?: string;
  transactions?: Transaction[];
  onConfirm?: () => void;
  onCancel: () => void;
}

export const Modal: React.FC<ModalProps> = ({
  title,
  message,
  transactions,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  // Group transactions by firm name
  const groupedTransactions = transactions
    ? transactions.reduce<Record<string, Transaction[]>>((acc, txn) => {
        const firmName = txn?.firmDetails?.name || "Unknown Firm";
        if (!acc[firmName]) {
          acc[firmName] = [];
        }
        acc[firmName].push(txn);
        return acc;
      }, {})
    : {};

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
      <div className="bg-white rounded-lg p-6 shadow-lg w-[80vw] max-h-[80vh] overflow-y-auto">
        <h3 className="text-xl font-semibold">{title}</h3>

        {/* Show message */}
        {message && <p className="mt-2">{message}</p>}

        {/* Show grouped tables */}
        {transactions && transactions.length > 0 && (
          <div className="mt-4 space-y-8">
            {Object.entries(groupedTransactions).map(([firmName, txns]) => {
              // Firm total
              const totalAmount = txns.reduce(
                (sum, txn) => sum + txn.amount,
                0
              );

              return (
                <div key={firmName}>
                  {/* Firm Heading */}
                  <Link
                    to={`/firm/${txns[0]?.firmId}`}
                    className="text-teal-600 hover:underline"
                  >
                    <h4 className="text-lg font-semibold text-teal-700 mb-2">
                      {firmName}
                    </h4>
                  </Link>

                  {/* Firm Table */}
                  <div className="overflow-x-auto">
                    <table className="min-w-full border border-gray-200 text-sm">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border px-3 py-2 text-left">Date</th>
                          <th className="border px-3 py-2 text-left">Type</th>
                          <th className="border px-3 py-2 text-left">Amount</th>
                          <th className="border px-3 py-2 text-left">
                            Description
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {txns
                          .sort(
                            (a, b) =>
                              new Date(a.date).getTime() -
                              new Date(b.date).getTime()
                          )
                          .map((txn) => (
                            <tr key={txn.id} className="hover:bg-gray-50">
                              <td className="border px-3 py-2">
                                {new Date(txn.date).toLocaleDateString()}
                              </td>
                              <td className="border capitalize px-3 py-2">
                                {txn.type}
                              </td>
                              <td className="border px-3 py-2">
                                {formatCurrency(txn.amount)}
                              </td>
                              <td className="border px-3 py-2">
                                {txn.description}
                              </td>
                            </tr>
                          ))}

                        {/* Total row */}
                        <tr className="bg-gray-100 font-semibold">
                          <td
                            className="border px-3 py-2 text-right"
                            colSpan={2}
                          >
                            Total
                          </td>
                          <td className="border px-3 py-2">
                            {formatCurrency(totalAmount)}
                          </td>
                          <td className="border px-3 py-2"></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-4 flex justify-end space-x-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
          >
            Close
          </button>
          {onConfirm && (
            <button
              onClick={onConfirm}
              className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              Confirm
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
