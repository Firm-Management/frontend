import { useParams, useNavigate, Link } from "react-router-dom";
import {
  useGetTransactionDetailsQuery,
  useUpdateTransactionMutation,
} from "../redux/api/transactionApi";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";

const EditTransaction = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    data: transaction,
    isLoading,
    error,
  } = useGetTransactionDetailsQuery(id || "");
  const [updateTransaction] = useUpdateTransactionMutation();

  const validationSchema = Yup.object().shape({
    date: Yup.date().required("Date is required."),
    type: Yup.string()
      .oneOf(
        ["sale", "purchase", "withdrawal", "deposit"],
        "Invalid transaction type."
      )
      .required("Transaction type is required."),
    description: Yup.string().max(
      100,
      "Description must be 100 characters or less."
    ),
    amount: Yup.number()
      .typeError("Amount must be a number.")
      .positive("Amount must be greater than zero.")
      .required("Amount is required."),
  });

  const handleSubmit = async (values: any) => {
    if (!transaction) return;

    try {
      await updateTransaction({
        ...transaction,
        ...values,
        amount: parseFloat(values.amount),
      }).unwrap();
      toast.success("Transaction updated successfully!", {
        position: "top-right",
      });
      navigate(`/firm/${transaction.firmId}`);
    } catch (err) {
      console.error("Error updating transaction:", err);
      toast.error("Failed to update transaction.", { position: "top-right" });
    }
  };

  if (isLoading) {
    return <div className="text-center py-6">Loading...</div>;
  }

  if (error) {
    return (
      <div className="text-center py-6">
        <h2 className="text-xl font-semibold text-red-600">
          Error fetching transaction.
        </h2>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 text-white bg-blue-500 px-6 py-2 rounded-md hover:bg-blue-600"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-semibold text-center">Edit Transaction</h1>
      <Formik
        initialValues={{
          date: transaction
            ? new Date(transaction.date).toISOString().split("T")[0]
            : "",
          type: transaction?.type || "",
          description: transaction?.description || "",
          amount: transaction?.amount.toString() || "",
        }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting }) => (
          <Form className="p-6 bg-gray-100 rounded-lg shadow-md space-y-4">
            <div>
              <label
                htmlFor="date"
                className="block text-sm font-medium text-gray-700"
              >
                Date
              </label>
              <Field
                id="date"
                name="date"
                type="date"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
              <ErrorMessage
                name="date"
                component="div"
                className="text-red-600 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="type"
                className="block text-sm font-medium text-gray-700"
              >
                Transaction Type
              </label>
              <Field
                as="select"
                id="type"
                name="type"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="">Select Type</option>
                <option value="sale">Sale</option>
                <option value="purchase">Purchase</option>
                <option value="withdrawal">Withdrawal</option>
                <option value="deposit">Deposit</option>
              </Field>
              <ErrorMessage
                name="type"
                component="div"
                className="text-red-600 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700"
              >
                Description
              </label>
              <Field
                id="description"
                name="description"
                type="text"
                placeholder="Optional"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
              <ErrorMessage
                name="description"
                component="div"
                className="text-red-600 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="amount"
                className="block text-sm font-medium text-gray-700"
              >
                Amount
              </label>
              <Field
                id="amount"
                name="amount"
                type="number"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
              <ErrorMessage
                name="amount"
                component="div"
                className="text-red-600 text-sm"
              />
            </div>

            <div className="flex justify-between items-center">
              <button
                type="submit"
                disabled={isSubmitting}
                className="text-white bg-blue-600 px-4 py-2 rounded-md hover:bg-blue-700"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
              <Link
                to={`/firm/${transaction?.firmId}`}
                className="text-blue-600 hover:underline"
              >
                Cancel
              </Link>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default EditTransaction;
