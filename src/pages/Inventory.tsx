import { useState } from "react";
import {
  useGetInventoryQuery,
  useCreateInventoryItemMutation,
  useUpdateInventoryItemMutation,
  useDeleteInventoryItemMutation,
} from "../redux/api/inventoryApi";
import { Modal } from "../components/Modal";

type Item = {
  id: number;
  articleNo: string;
  price: number;
  type?: string;
};

function Inventory() {
  const { data, isLoading, isError } = useGetInventoryQuery();
  const [createItem] = useCreateInventoryItemMutation();
  const [updateItem] = useUpdateInventoryItemMutation();
  const [deleteItem] = useDeleteInventoryItemMutation();

  const items: Item[] = [...(data?.data || [])].sort(
    (a, b) => Number(a.articleNo) - Number(b.articleNo)
  );

  const [form, setForm] = useState<Omit<Item, "id">>({
    articleNo: "",
    price: 0,
    type: "",
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "price" ? Number(value) : value });
  };

  const handleAddOrUpdate = async () => {
    if (!form.articleNo || !form.price) {
      alert("Article No and Price are required!");
      return;
    }

    try {
      if (editingId !== null) {
        await updateItem({ id: editingId, data: form }).unwrap();
        setEditingId(null);
      } else {
        await createItem(form).unwrap();
      }
      setForm({ articleNo: "", price: 0, type: "" });
    } catch (error) {
      console.error("❌ Error saving item", error);
      alert("Failed to save item");
    }
  };

  const handleEdit = (item: Item) => {
    setForm({ articleNo: item.articleNo, price: item.price, type: item.type });
    setEditingId(item.id);
  };

  const handleDeleteClick = (id: number) => {
    setSelectedItemId(id);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedItemId !== null) {
      try {
        await deleteItem(selectedItemId).unwrap();
      } catch (error) {
        console.error("❌ Error deleting item", error);
        alert("Failed to delete item");
      }
      setSelectedItemId(null);
    }
    setIsModalOpen(false);
  };

  const handleCancelDelete = () => {
    setSelectedItemId(null);
    setIsModalOpen(false);
  };

  if (isLoading) return <p>Loading inventory...</p>;
  if (isError) return <p className="text-red-500">Failed to load inventory.</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">📦 Inventory Management</h1>

      {/* Form */}
      <div className="space-y-3 bg-gray-100 p-4 rounded-lg shadow">
        <input
          type="text"
          name="articleNo"
          placeholder="Article No"
          value={form.articleNo}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />
        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        >
          <option value="">Select Type (optional)</option>
          <option value="1+1">1+1</option>
          <option value="WHITE SHADOW">WHITE SHADOW</option>
          <option value="SHADOW">SHADOW</option>
          <option value="MOTI + SHADOW">MOTI + SHADOW</option>
          <option value="RAINBOW">RAINBOW</option>
          <option value="SAME">SAME</option>
          <option value="KUNDAN">KUNDAN</option>
        </select>

        <button
          onClick={handleAddOrUpdate}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 w-full"
        >
          {editingId !== null ? "Update Item" : "Add Item"}
        </button>
      </div>

      {/* Items List */}
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-2">Items</h2>
        {items.length === 0 ? (
          <p className="text-gray-500">No items added yet.</p>
        ) : (
          <div className="max-h-96 overflow-y-auto border rounded-lg shadow">
            <table className="w-full border-collapse">
              <thead className="sticky top-0 bg-gray-200">
                <tr>
                  <th className="border p-2">Article No</th>
                  <th className="border p-2">Price</th>
                  <th className="border p-2">Type</th>
                  <th className="border p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item: Item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="border p-2">{item.articleNo}</td>
                    <td className="border p-2">₹{item.price}</td>
                    <td className="border p-2">{item.type || "N/A"}</td>
                    <td className="border p-2 space-x-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteClick(item.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <Modal
          title="Confirm Delete"
          message="Are you sure you want to delete this item?"
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </div>
  );
}

export default Inventory;
