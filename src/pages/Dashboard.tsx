import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from "chart.js";
import {
  useGetLatestTransactionsQuery,
  useGetTransactionsQuery,
} from "../redux/api/transactionApi";
import TransactionTable from "../components/TransactionTable";
import { formatCurrency } from "../helpers/FormatCurrency";
import { useGetFirmsQuery } from "../redux/api/firmApi";

// Register ChartJS components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
);

const Dashboard = () => {
  const { data: transactions } = useGetTransactionsQuery();
  const { data: latestTransactions } = useGetLatestTransactionsQuery();
  const { data: firms, isLoading: isFirmsLoading } = useGetFirmsQuery();

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const startDate =
    currentMonth >= 3
      ? new Date(currentYear, 3, 1)
      : new Date(currentYear - 1, 3, 1);

  const endDate = new Date(startDate.getFullYear() + 1, 2, 31);
  console.log(firms);
  const calculateTotal = (
    type: "totalSale" | "totalPurchase" | "totalDeposit" | "totalWithdraw"
  ): number => {
    return (
      firms?.data?.reduce((sum, firm) => {
        const amount = firm[type] ?? 0;
        return sum + Math.abs(amount);
      }, 0) ?? 0
    );
  };

  const generateMonthLabels = (start: Date): string[] => {
    const monthLabels = [];
    const monthNames = [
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

    for (let i = 0; i < 12; i++) {
      const monthIndex = (start.getMonth() + i) % 12;
      const year =
        start.getFullYear() + Math.floor((start.getMonth() + i) / 12);
      monthLabels.push(`${monthNames[monthIndex]} ${year}`);
    }

    return monthLabels;
  };

  const getMonthIndex = (date: Date) => {
    const diff =
      (date.getFullYear() - startDate.getFullYear()) * 12 +
      (date.getMonth() - startDate.getMonth());
    return diff >= 0 && diff < 12 ? diff : -1;
  };

  const calculateSalesPerMonth = () => {
    const salesPerMonth = Array(12).fill(0);

    transactions?.data?.forEach((tx) => {
      if (tx.type === "sale") {
        const txDate = new Date(tx.date);
        if (txDate >= startDate && txDate <= endDate) {
          const idx = getMonthIndex(txDate);
          if (idx !== -1) salesPerMonth[idx] += Math.abs(tx.amount);
        }
      }
    });

    return salesPerMonth;
  };

  const calculatePurchasesPerMonth = () => {
    const purchasesPerMonth = Array(12).fill(0);

    transactions?.data?.forEach((tx) => {
      if (tx.type === "purchase") {
        const txDate = new Date(tx.date);
        if (txDate >= startDate && txDate <= endDate) {
          const idx = getMonthIndex(txDate);
          if (idx !== -1) purchasesPerMonth[idx] += Math.abs(tx.amount);
        }
      }
    });

    return purchasesPerMonth;
  };

  const barData = {
    labels: ["Sales", "Purchases", "Deposits", "Withdrawals"],
    datasets: [
      {
        label: "Amount (INR)",
        data: [
          calculateTotal("totalSale"),
          calculateTotal("totalPurchase"),
          calculateTotal("totalDeposit"),
          calculateTotal("totalWithdraw"),
        ],
        backgroundColor: ["#4caf50", "#f44336", "#2196f3", "#ff9800"],
      },
    ],
  };

  const pieData = {
    labels: ["Sales", "Purchases", "Deposits", "Withdrawals"],
    datasets: [
      {
        data: [
          calculateTotal("totalSale"),
          calculateTotal("totalPurchase"),
          calculateTotal("totalDeposit"),
          calculateTotal("totalWithdraw"),
        ],
        backgroundColor: ["#4caf50", "#f44336", "#2196f3", "#ff9800"],
      },
    ],
  };

  const financialYearBarData = {
    labels: generateMonthLabels(startDate),
    datasets: [
      {
        label: "Sales (INR)",
        data: calculateSalesPerMonth(),
        backgroundColor: "#4caf50",
      },
      {
        label: "Purchases (INR)",
        data: calculatePurchasesPerMonth(),
        backgroundColor: "#f44336",
      },
    ],
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="p-6 bg-white rounded-2xl shadow-lg space-y-6 border border-gray-200">
        <h2 className="text-3xl font-bold text-gray-800 text-center">
          Financial Summary
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 text-center">
          <div className="p-6 bg-gray-50 rounded-lg shadow-sm hover:bg-green-50 transition duration-300">
            <p className="text-sm font-medium text-gray-600">Total Sales</p>
            <p className="text-xl font-semibold text-green-600">
              {formatCurrency(calculateTotal("totalSale") || 0)}
            </p>
          </div>

          <div className="p-6 bg-gray-50 rounded-lg shadow-sm hover:bg-red-50 transition duration-300">
            <p className="text-sm font-medium text-gray-600">Total Purchases</p>
            <p className="text-xl font-semibold text-red-600">
              {formatCurrency(calculateTotal("totalPurchase") || 0)}
            </p>
          </div>

          <div className="p-6 bg-gray-50 rounded-lg shadow-sm hover:bg-blue-50 transition duration-300">
            <p className="text-sm font-medium text-gray-600">To Collect</p>
            <>
              {console.log(
                calculateTotal("totalSale") || 0,
                calculateTotal("totalDeposit") || 0
              )}
            </>
            <p className="text-xl font-semibold text-blue-600">
              {formatCurrency(
                (calculateTotal("totalSale") || 0) -
                  (calculateTotal("totalDeposit") || 0)
              )}
            </p>
          </div>

          <div className="p-6 bg-gray-50 rounded-lg shadow-sm hover:bg-orange-50 transition duration-300">
            <p className="text-sm font-medium text-gray-600">To Pay</p>
            <p className="text-xl font-semibold text-orange-600">
              {formatCurrency(
                (calculateTotal("totalPurchase") || 0) -
                  (calculateTotal("totalWithdraw") || 0)
              )}
            </p>
          </div>
        </div>

        <div className="text-center bg-gray-100 p-4 rounded-lg">
          <p className="text-lg font-semibold text-gray-800">
            Total Balance:{" "}
            <span className="text-2xl font-bold text-indigo-600">
              {formatCurrency(
                (calculateTotal("totalSale") || 0) -
                  (calculateTotal("totalDeposit") || 0) -
                  ((calculateTotal("totalPurchase") || 0) -
                    (calculateTotal("totalWithdraw") || 0))
              )}
            </span>
          </p>
        </div>
      </div>

      {latestTransactions?.data && (
        <TransactionTable latestTransactions={latestTransactions} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-lg shadow hover:bg-gray-50 transition duration-300">
          <h3 className="text-lg font-medium text-gray-800 mb-4">
            Transactions Overview
          </h3>
          <Bar
            data={barData}
            options={{
              responsive: true,
              plugins: { tooltip: { enabled: true } },
            }}
          />
        </div>
        <div className="p-6 bg-white rounded-lg shadow hover:bg-gray-50 transition duration-300">
          <h3 className="text-lg font-medium text-gray-800 mb-4">
            Transactions Breakdown
          </h3>
          <Pie
            data={pieData}
            options={{
              responsive: true,
              plugins: { tooltip: { enabled: true } },
            }}
          />
        </div>
      </div>

      <div className="p-6 bg-white rounded-lg shadow hover:bg-gray-50 transition duration-300">
        <h3 className="text-lg font-medium text-gray-800 mb-4">
          Financial Year Sales by Month
        </h3>
        <Bar
          data={financialYearBarData}
          options={{
            responsive: true,
            plugins: { tooltip: { enabled: true } },
          }}
        />
      </div>
    </div>
  );
};

export default Dashboard;
