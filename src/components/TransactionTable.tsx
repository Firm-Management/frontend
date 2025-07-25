import React from "react";
import { Link } from "react-router-dom";
import { formatDate } from "../helpers/FormatDate";

interface FirmDetails {
  name: string;
  address: string;
}

interface Transaction {
  _id: string;
  date: Date;
  type: string;
  description: string;
  amount: number;
  firmDetails: FirmDetails;
}

interface TransactionTableProps {
  latestTransactions: {
    data: Transaction[];
    message: string;
  };
}

const TransactionTable: React.FC<TransactionTableProps> = ({
  latestTransactions,
}) => {
  return (
    <div className="container mx-auto mt-8">
      <div className="overflow-x-auto shadow-lg rounded-lg">
        <h2 className="text-2xl font-bold text-gray-700 mb-6 capitalize text-center py-4 border-b bg-gray-50">
          Latest Transactions
        </h2>
        <table className="min-w-full border-collapse bg-white rounded-lg">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Date
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Type
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Description
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Party Name
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Address
              </th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600 uppercase">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {latestTransactions.data.map((transaction, index) => (
              <tr
                key={transaction._id}
                className={`${
                  index % 2 === 0 ? "bg-gray-50" : "bg-white"
                } hover:bg-gray-100`}
              >
                <td className="px-6 py-4 text-sm text-gray-800">
                  {formatDate(transaction.date)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-800 capitalize">
                  {transaction.type}
                </td>
                <td className="px-6 py-4 text-sm text-gray-800">
                  {transaction.description}
                </td>
                <td className="px-6 py-4 text-sm text-gray-800">
                  {transaction.firmDetails.name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-800">
                  {transaction.firmDetails.address}
                </td>
                <td className="px-6 py-4 text-sm text-gray-800 text-right">
                  ₹{transaction.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-center py-4">
          <Link
            to="/all-transactions"
            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
          >
            See All Transactions
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TransactionTable;
