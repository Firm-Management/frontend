import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { useCreateTransactionMutation } from "../redux/api/transactionApi";
import { useGetFirmsQuery } from "../redux/api/firmApi";

interface TransactionFormValues {
  firmId: string;
  amount: number;
  type: string;
  description: string;
  date: Date;
}

const AddTransaction = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Fetch firms
  const { data: firms } = useGetFirmsQuery();
  const [createTransaction] = useCreateTransactionMutation();

  const formik = useFormik<TransactionFormValues>({
    initialValues: {
      firmId: id || "",
      amount: 0,
      type: "purchase",
      description: "",
      date: new Date(),
    },
    validationSchema: Yup.object({
      firmId: Yup.string().required("Please select a firm."),
      type: Yup.string()
        .oneOf(["withdrawal", "deposit", "sale", "purchase"], "Invalid type")
        .required("Transaction type is required."),
      amount: Yup.number()
        .min(1, "Amount must be greater than 0.")
        .required("Amount is required."),
      description: Yup.string().required("Description is required."),
      date: Yup.date().required("Date is required."),
    }),
    onSubmit: async (values) => {
      try {
        await createTransaction(values).unwrap();
        toast.success("Transaction added successfully!");
        navigate(`/firm/${values.firmId}`);
      } catch (err) {
        console.error("Error submitting transaction:", err);
        toast.error("Failed to add transaction. Please try again.");
      }
    },
  });

  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="mt-4 text-white bg-blue-500 px-6 py-2 rounded-md hover:bg-blue-600"
      >
        Go Back
      </button>

      <h1 className="text-2xl font-semibold">Add Transaction</h1>
      <form className="space-y-4" onSubmit={formik.handleSubmit}>
        {/* Firm Selection */}
        <div>
          <label htmlFor="firmId" className="block font-medium mb-1">
            Select Firm
          </label>
          <select
            id="firmId"
            value={formik.values.firmId}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full border rounded-md px-4 py-2 ${
              formik.touched.firmId && formik.errors.firmId
                ? "border-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="">Select a firm</option>
            {firms?.data?.map((firm) => (
              <option key={firm.id} value={firm.id}>
                {firm.name}
              </option>
            ))}
          </select>
          {formik.touched.firmId && formik.errors.firmId && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.firmId}</p>
          )}
        </div>

        {/* Type */}
        <div>
          <label htmlFor="type" className="block font-medium mb-1">
            Type
          </label>
          <select
            id="type"
            value={formik.values.type}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full border rounded-md px-4 py-2 ${
              formik.touched.type && formik.errors.type
                ? "border-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="sale">Sale</option>
            <option value="purchase">Purchase</option>
            <option value="deposit">Deposit</option>
            <option value="withdrawal">Withdrawal</option>
          </select>
          {formik.touched.type && formik.errors.type && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.type}</p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="amount" className="block font-medium mb-1">
            Amount
          </label>
          <input
            id="amount"
            type="number"
            value={formik.values.amount}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full border rounded-md px-4 py-2 ${
              formik.touched.amount && formik.errors.amount
                ? "border-red-500"
                : "border-gray-300"
            }`}
            min={1}
          />
          {formik.touched.amount && formik.errors.amount && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.amount}</p>
          )}
        </div>

        {/* Date */}
        <div>
          <label htmlFor="date" className="block font-medium mb-1">
            Date
          </label>
          <input
            id="date"
            type="date"
            value={formik.values.date.toISOString().slice(0, 10)} // Format date for input
            onChange={(e) =>
              formik.setFieldValue("date", new Date(e.target.value))
            }
            onBlur={formik.handleBlur}
            className={`w-full border rounded-md px-4 py-2 ${
              formik.touched.date && formik.errors.date
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {/* {formik.touched.date && formik.errors.date && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.date}</p>
          )} */}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block font-medium mb-1">
            Description
          </label>
          <input
            id="description"
            type="text"
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full border rounded-md px-4 py-2 ${
              formik.touched.description && formik.errors.description
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {formik.touched.description && formik.errors.description && (
            <p className="text-red-500 text-sm mt-1">
              {formik.errors.description}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="text-white bg-green-600 px-6 py-2 rounded-md hover:bg-green-700"
        >
          Add Transaction
        </button>
      </form>
    </div>
  );
};

export default AddTransaction;
