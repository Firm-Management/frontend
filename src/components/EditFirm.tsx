import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useGetFirmByIdQuery,
  useUpdateFirmMutation,
} from "../redux/api/firmApi";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";

const EditFirm = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: firmData, isLoading: isFetchingFirm } = useGetFirmByIdQuery(
    Number(id)
  );
  const [updateFirm, { isLoading: isUpdating }] = useUpdateFirmMutation();

  // Form validation schema using Yup
  const validationSchema = Yup.object({
    name: Yup.string().required("Firm name is required"),
    contact: Yup.string().required("Contact is required"),
    address: Yup.string().required("Address is required"),
    website: Yup.string().required("Website is required"),
    industry: Yup.string().required("Industry is required"),
    gstNumber: Yup.string().required("GST Number is required"),
    owner: Yup.string().required("Owner is required"),
  });

  const handleSubmit = async (values: any) => {
    try {
      await updateFirm({ id, ...values });
      toast.success("Firm updated successfully!");
      navigate(`/firm/${id}`);
    } catch (error) {
      toast.error("Error updating firm.");
    }
  };

  if (isFetchingFirm) {
    return (
      <div className="text-center p-6">
        <h2 className="text-xl font-semibold">Loading...</h2>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-3xl font-semibold text-center mb-6">Edit Firm</h1>

      <Formik
        initialValues={{
          name: firmData?.data?.name || "",
          contact: firmData?.data?.contact || "",
          address: firmData?.data?.address || "",
          website: firmData?.data?.website || "",
          industry: firmData?.data?.industry || "",
          gstNumber: firmData?.data?.gstNumber || "",
          owner: firmData?.data?.owner || "",
        }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting }) => (
          <Form className="space-y-6">
            {[
              "name",
              "contact",
              "address",
              "website",
              "industry",
              "gstNumber",
              "owner",
            ].map((field) => (
              <div key={field}>
                <label
                  htmlFor={field}
                  className="block text-sm font-medium mb-2 capitalize"
                >
                  {field.replace(/([A-Z])/g, " $1")}
                </label>
                <Field
                  id={field}
                  name={field}
                  type="text"
                  className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <ErrorMessage
                  name={field}
                  component="p"
                  className="text-red-500 text-sm mt-1"
                />
              </div>
            ))}

            <div className="flex justify-center mt-6">
              <button
                type="submit"
                className="w-full sm:w-auto bg-blue-600 text-white py-3 px-6 rounded-md shadow-md hover:bg-blue-700 transition-colors"
                disabled={isSubmitting || isUpdating}
              >
                {isSubmitting || isUpdating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default EditFirm;
