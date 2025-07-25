import { useCreateFirmMutation } from "../redux/api/firmApi";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";

// Reusable Input Field Component
const InputField = ({
  id,
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  touched,
}: any) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium mb-2">
      {label}
    </label>
    <input
      id={id}
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className={`w-full p-4 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
        error && touched ? "border-red-500" : "border-gray-300"
      }`}
    />
    {error && touched && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
);

const AddFirm = () => {
  const navigate = useNavigate();
  const [createFirm] = useCreateFirmMutation();

  // Formik setup
  const formik = useFormik({
    initialValues: {
      name: "",
      contact: "",
      address: "",
      website: "",
      industry: "",
      establishedYear: null,
      gstNumber: "",
      owner: "",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Firm name is required"),
      contact: Yup.string().required("Contact is required"),
      address: Yup.string().required("Address is required"),
      website: Yup.string().required("Website is required"),
      industry: Yup.string().required("Industry is required"),
      gstNumber: Yup.string().required("GST Number is required"),
      owner: Yup.string().required("Owner is required"),
    }),
    onSubmit: async (values) => {
      try {
        const { firm } = await createFirm(values).unwrap();
        toast.success("Firm added successfully!");
        navigate(`/firm/${firm.id}`); // Navigate to the firm details page upon success
      } catch (error) {
        console.error("Error adding firm:", error);
        toast.error("Error adding firm. Please try again.");
      }
    },
  });

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded-lg mt-10">
      <h1 className="text-3xl font-semibold text-center mb-8">Add New Firm</h1>

      <form onSubmit={formik.handleSubmit} className="space-y-6">
        {/* Form Fields */}
        <InputField
          id="name"
          label="Firm Name"
          placeholder="Enter Firm Name"
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.name}
          touched={formik.touched.name}
        />

        <InputField
          id="contact"
          label="Contact"
          placeholder="Enter Contact"
          value={formik.values.contact}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.contact}
          touched={formik.touched.contact}
        />

        <InputField
          id="address"
          label="Address"
          placeholder="Enter Address"
          value={formik.values.address}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.address}
          touched={formik.touched.address}
        />

        <InputField
          id="website"
          label="Website"
          placeholder="Enter Website"
          value={formik.values.website}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.website}
          touched={formik.touched.website}
        />

        <InputField
          id="industry"
          label="Industry"
          placeholder="Enter Industry"
          value={formik.values.industry}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.industry}
          touched={formik.touched.industry}
        />

        <InputField
          id="gstNumber"
          label="GST Number"
          placeholder="Enter GST Number"
          value={formik.values.gstNumber}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.gstNumber}
          touched={formik.touched.gstNumber}
        />

        <InputField
          id="owner"
          label="Owner"
          placeholder="Enter Owner's Name"
          value={formik.values.owner}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.owner}
          touched={formik.touched.owner}
        />

        {/* Submit Button */}
        <div className="flex justify-center mt-6">
          <button
            type="submit"
            className="w-full sm:w-auto bg-blue-600 text-white py-3 px-6 rounded-md shadow-md hover:bg-blue-700 transition-colors"
          >
            Add Firm
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddFirm;
