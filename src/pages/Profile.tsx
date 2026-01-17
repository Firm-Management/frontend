"use client";

import { useState, useEffect } from "react";

import { UpdateUserDto } from "../types/apiPayloadAndResponseTypes";
import { useGetMeQuery, useUpdateMeMutation } from "../redux/api/loginApi";

const Profile = () => {
  // Fetch user data
  const { data: userData, isLoading, error } = useGetMeQuery();
  const [updateUser, { isLoading: isUpdating }] = useUpdateMeMutation();

  // Local state for form
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UpdateUserDto>({
    firmName: "",
    gstNumber: "",
    mobileNumber: "",
    address: "",
    established: "",
    ownerName: "",
    email: "",
  });

  // Populate form when data loads
  useEffect(() => {
    if (userData) {
      setFormData({
        firmName: userData.firmName,
        gstNumber: userData.gstNumber,
        mobileNumber: userData.mobileNumber,
        address: userData.address,
        established: userData.established,
        ownerName: userData.ownerName,
        email: userData.email,
      });
    }
  }, [userData]);

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Save updates
  const handleSave = async () => {
    try {
      await updateUser(formData).unwrap();
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update user:", err);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    if (userData) {
      setFormData({
        firmName: userData.firmName,
        gstNumber: userData.gstNumber,
        mobileNumber: userData.mobileNumber,
        address: userData.address,
        established: userData.established,
        ownerName: userData.ownerName,
        email: userData.email,
      });
    }
    setIsEditing(false);
  };

  if (isLoading) return <p>Loading profile...</p>;
  if (error) return <p>Error loading profile.</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow-md rounded-lg space-y-6">
      <h1 className="text-2xl font-semibold text-gray-800 text-center">
        Profile
      </h1>

      {!isEditing ? (
        <div>
          <p className="text-lg text-gray-700">
            <strong>Firm Name:</strong> {userData?.firmName}
          </p>
          <p className="text-lg text-gray-700">
            <strong>Owner Name:</strong> {userData?.ownerName}
          </p>
          <p className="text-lg text-gray-700">
            <strong>Email:</strong> {userData?.email}
          </p>
          <p className="text-lg text-gray-700">
            <strong>Phone:</strong> {userData?.mobileNumber}
          </p>
          <p className="text-lg text-gray-700">
            <strong>Address:</strong> {userData?.address}
          </p>
          <p className="text-lg text-gray-700">
            <strong>GST Number:</strong> {userData?.gstNumber}
          </p>
          <p className="text-lg text-gray-700">
            <strong>Established:</strong> {userData?.established}
          </p>

          <button
            onClick={() => setIsEditing(true)}
            className="mt-4 text-white bg-teal-600 px-6 py-3 rounded-md hover:bg-teal-700 transition-all duration-200"
          >
            Edit Profile
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(formData).map(([key, value]) => (
            <div key={key}>
              <label className="block text-gray-600 text-sm font-medium mb-2">
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </label>
              <input
                type={key === "email" ? "email" : "text"}
                name={key}
                value={value}
                onChange={handleInputChange}
                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          ))}

          <div className="mt-4 flex space-x-4">
            <button
              onClick={handleSave}
              disabled={isUpdating}
              className="text-white bg-teal-600 px-6 py-3 rounded-md hover:bg-teal-700 transition-all duration-200"
            >
              {isUpdating ? "Saving..." : "Save"}
            </button>
            <button
              onClick={handleCancel}
              className="text-gray-700 bg-gray-200 px-6 py-3 rounded-md hover:bg-gray-300 transition-all duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
