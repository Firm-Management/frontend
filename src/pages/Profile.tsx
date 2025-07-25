import { useState } from "react";

const Profile = () => {
  // State for user data
  const [user, setUser] = useState({
    name: "John Doe",
    email: "johndoe@example.com",
    phone: "1234567890",
    address: "123 Main Street, City, Country",
  });

  const [isEditing, setIsEditing] = useState(false); // Toggle editing mode
  const [formData, setFormData] = useState(user); // Form state for editing

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Save changes and toggle editing mode
  const handleSave = () => {
    setUser(formData);
    setIsEditing(false);
  };

  // Cancel editing and revert changes
  const handleCancel = () => {
    setFormData(user);
    setIsEditing(false);
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow-md rounded-lg space-y-6">
      <h1 className="text-2xl font-semibold text-gray-800 text-center">
        Profile
      </h1>
      {!isEditing ? (
        <div>
          {/* Display user details */}
          <p className="text-lg text-gray-700">
            <strong>Name:</strong> {user.name}
          </p>
          <p className="text-lg text-gray-700">
            <strong>Email:</strong> {user.email}
          </p>
          <p className="text-lg text-gray-700">
            <strong>Phone:</strong> {user.phone}
          </p>
          <p className="text-lg text-gray-700">
            <strong>Address:</strong> {user.address}
          </p>
          <button
            onClick={() => setIsEditing(true)}
            className="mt-4 text-white bg-teal-600 px-6 py-3 rounded-md hover:bg-teal-700 transition-all duration-200"
          >
            Edit Profile
          </button>
        </div>
      ) : (
        <div>
          {/* Edit form */}
          <div className="space-y-4">
            <div>
              <label className="block text-gray-600 text-sm font-medium mb-2">
                Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium mb-2">
                Phone
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium mb-2">
                Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
          <div className="mt-4 flex space-x-4">
            <button
              onClick={handleSave}
              className="text-white bg-teal-600 px-6 py-3 rounded-md hover:bg-teal-700 transition-all duration-200"
            >
              Save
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
