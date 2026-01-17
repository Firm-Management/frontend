"use client";

import { useGetInventoryQuery } from "../redux/api/inventoryApi";
import { useGetFirmsQuery } from "../redux/api/firmApi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { HiPhotograph } from "react-icons/hi";
import { useState, useRef } from "react";
import Select, { SelectInstance } from "react-select";
import blb from "../json/blb.json";

type Item = {
  id: number;
  articleNo: string;
  price: number;
  type?: string;
};

type BillItem = {
  articleNo: string;
  quantity: number; // Total ordered (from JSON)
  dispatchedQty: number; // Already shipped
  pendingQty: number; // Auto-calculated
  type: string;
  price: number;
};

export default function BillPage() {
  const articleRefs = useRef<(SelectInstance | null)[]>([]);
  const quantityRefs = useRef<(HTMLInputElement | null)[]>([]);

  const { data: firmData } = useGetFirmsQuery();
  const allFirms = firmData?.data || [];
  const { data, isLoading, isError } = useGetInventoryQuery();
  const allItems: Item[] = data?.data || [];

  const [billItems, setBillItems] = useState<BillItem[]>(() =>
    blb.map((i) => ({
      ...i,
      pendingQty: i.quantity - i.dispatchedQty,
    }))
  );

  const [openFirmDropdown, setOpenFirmDropdown] = useState(false);
  const [sortKey, setSortKey] = useState<"articleNo" | "price" | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);

  const [discount, setDiscount] = useState<number>(0);
  const [transport, setTransport] = useState<number>(0);
  const [gst, setGst] = useState<number>(0);

  const [billNo, setBillNo] = useState<string>("");
  const [billDate, setBillDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [billTo, setBillTo] = useState<string>("");

  const handleArticleSelect = (index: number, selected: Item) => {
    setBillItems((prev) =>
      prev.map((it, i) =>
        i === index
          ? {
              ...it,
              articleNo: selected.articleNo,
              price: selected.price,
              type: selected.type || "",
            }
          : it
      )
    );

    setTimeout(() => {
      quantityRefs.current[index]?.focus();
    }, 0);
  };

  const handleQuantityChange = (index: number, value: number) => {
    setBillItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, quantity: value, pendingQty: value - item.dispatchedQty }
          : item
      )
    );
  };

  const handleDispatchedQtyChange = (index: number, value: number) => {
    setBillItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, dispatchedQty: value, pendingQty: item.quantity - value }
          : item
      )
    );
  };

  const handleTypeChange = (index: number, value: string) => {
    const newItems = [...billItems];
    newItems[index].type = value;
    setBillItems(newItems);
  };

  const addRow = () => {
    // setBillItems((prev) => [
    //   ...prev,
    //   { articleNo: "", quantity: 0, type: "", price: 0 },
    // ]);

    setTimeout(() => {
      const lastIndex = billItems.length;
      articleRefs.current[lastIndex]?.focus();
    }, 0);
  };

  const removeRow = (index: number) => {
    setBillItems((prev) => prev.filter((_, i) => i !== index));
  };

  const totalAmount = billItems.reduce(
    (acc, item) => acc + item.quantity * item.price,
    0
  );
  const discountAmount = (totalAmount * discount) / 100;
  const afterDiscount = totalAmount - discountAmount;
  const afterTransport = afterDiscount + transport;
  const gstAmount = (afterTransport * gst) / 100;
  const finalAmount = afterTransport + gstAmount;

  const handlePrint = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    // doc.text("Hari Om Enterprises", 14, 20);

    // doc.setFontSize(11);
    // doc.setFont("helvetica", "normal");
    // doc.text("Bharat Nagar, Sirsa", 14, 26);
    // doc.text(
    //   "Phone: +91 98173 65133 | Email: HariOmEnterprises@gmail.com",
    //   14,
    //   32
    // );
    // doc.setDrawColor(0);
    // doc.setLineWidth(0.5);
    // doc.line(14, 36, 196, 36);

    // doc.setFontSize(14);
    // doc.setFont("helvetica", "bold");
    // doc.text("Invoice / Bill", 14, 46);

    // doc.setFontSize(12);
    // doc.setFont("helvetica", "normal");
    // doc.text(`Bill No: ${billNo}`, 14, 54);
    // doc.text(`Date: ${billDate}`, 14, 62);
    // doc.text(`Bill To: ${billTo}`, 14, 70);

    // autoTable(doc, {
    //   startY: 80,
    //   head: [["S.No", "Article No", "Quantity", "Type", "Price", "Total"]],
    //   body: [...billItems]
    //     .sort((a, b) => {
    //       if (!sortKey || !sortOrder) return 0;
    //       if (sortKey === "price") {
    //         return sortOrder === "asc" ? a.price - b.price : b.price - a.price;
    //       }
    //       if (sortKey === "articleNo") {
    //         return sortOrder === "asc"
    //           ? a.articleNo.localeCompare(b.articleNo)
    //           : b.articleNo.localeCompare(a.articleNo);
    //       }
    //       return 0;
    //     })
    //     .map((item, index) => [
    //       index + 1,
    //       item.articleNo,
    //       item.quantity,
    //       item.type,
    //       `Rs ${item.price}`,
    //       `Rs ${item.price * item.quantity}`,
    //     ]),
    //   theme: "grid",
    //   headStyles: { fillColor: [220, 220, 220] },
    // });
    // autoTable(doc, {
    //   // startY: 80,
    //   head: [
    //     ["S.No", "Article No", "Total Order", "Dispatched", "Pending", "Price"],
    //   ],
    //   body: [...billItems]
    //     .sort((a, b) => {
    //       if (!sortKey || !sortOrder) return 0;
    //       if (sortKey === "price") {
    //         return sortOrder === "asc" ? a.price - b.price : b.price - a.price;
    //       }
    //       if (sortKey === "articleNo") {
    //         return sortOrder === "asc"
    //           ? a.articleNo.localeCompare(b.articleNo)
    //           : b.articleNo.localeCompare(a.articleNo);
    //       }
    //       return 0;
    //     })
    //     .map((item, index) => [
    //       index + 1,
    //       item.articleNo,
    //       item.quantity,
    //       item.dispatchedQty,
    //       item.pendingQty,
    //       `Rs ${item.price}`,
    //     ]),
    //   theme: "grid",
    //   headStyles: { fillColor: [220, 220, 220] },
    // });
    // calculate totals
    const totalQuantity = billItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );
    const totalDispatched = billItems.reduce(
      (sum, item) => sum + item.dispatchedQty,
      0
    );
    const totalPending = billItems.reduce(
      (sum, item) => sum + item.pendingQty,
      0
    );

    // prepare sorted body rows
    const sortedBody = [...billItems]
      .sort((a, b) => {
        if (!sortKey || !sortOrder) return 0;
        if (sortKey === "price") {
          return sortOrder === "asc" ? a.price - b.price : b.price - a.price;
        }
        if (sortKey === "articleNo") {
          return sortOrder === "asc"
            ? a.articleNo.localeCompare(b.articleNo)
            : b.articleNo.localeCompare(a.articleNo);
        }
        return 0;
      })
      .map((item, index) => [
        index + 1,
        item.articleNo,
        item.quantity,
        item.dispatchedQty,
        item.pendingQty,
        `Rs ${item.price}`,
      ]);

    // add totals row at bottom
    sortedBody.push([
      // @ts-ignore
      {
        content: "Total",
        colSpan: 2,
        styles: { halign: "center", fontStyle: "bold" },
      },
      totalQuantity,
      totalDispatched,
      totalPending,
      "", // empty for price column
    ]);

    // generate table
    autoTable(doc, {
      head: [
        ["S.No", "Article No", "Total Order", "Dispatched", "Pending", "Price"],
      ],
      body: sortedBody,
      theme: "grid",
      headStyles: { fillColor: [220, 220, 220] },
    });

    // const finalY = (doc as any).lastAutoTable.finalY + 10;
    // doc.setFontSize(12);
    // doc.text(`Subtotal: Rs ${totalAmount}`, 14, finalY);
    // doc.text(`Discount: - Rs ${discountAmount}`, 14, finalY + 8);
    // doc.text(`After Discount: Rs ${afterDiscount}`, 14, finalY + 16);
    // doc.text(`Transport: + Rs ${transport}`, 14, finalY + 24);
    // doc.text(`GST: + Rs ${gstAmount}`, 14, finalY + 32);

    // doc.setFontSize(14);
    // doc.setTextColor(0, 0, 200);
    // doc.setFont("helvetica", "bold");
    // doc.text(`Final Amount: Rs${finalAmount.toFixed(2)}`, 14, finalY + 44);

    doc.save(`${billNo || "Better life bangles"}.pdf`);
  };

  if (isLoading) return <p>Loading inventory...</p>;
  if (isError) return <p className="text-red-500">Failed to load inventory.</p>;

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex justify-center">
      <div className="w-full max-w-6xl bg-white shadow-2xl rounded-2xl flex flex-col border">
        <h1 className="text-3xl font-bold mb-6 p-6">🧾 Bill Page</h1>

        <div className="p-6 border-b bg-gray-50 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="relative">
            <label className="font-semibold text-gray-700 mb-1 flex items-center gap-2">
              <HiPhotograph className="text-blue-500" /> Bill No
            </label>
            <input
              type="text"
              value={billNo}
              onChange={(e) => setBillNo(e.target.value)}
              className="border rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="Enter Bill No"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1 text-gray-700">
              Date
            </label>
            <input
              type="date"
              value={billDate}
              onChange={(e) => setBillDate(e.target.value)}
              className="border rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          <div className="relative">
            <label className="font-semibold block mb-1 text-gray-700">
              Bill To
            </label>
            <input
              type="text"
              value={billTo}
              onChange={(e) => setBillTo(e.target.value)}
              onFocus={() => setOpenFirmDropdown(true)}
              className="border rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="Customer Name"
            />
            {openFirmDropdown && (
              <div className="absolute mt-1 z-10 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto w-full">
                {allFirms
                  .filter((f) =>
                    f.name.toLowerCase().includes(billTo.toLowerCase())
                  )
                  .map((f) => (
                    <div
                      key={f.id}
                      className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
                      onClick={() => {
                        setBillTo(f.name);
                        setOpenFirmDropdown(false);
                      }}
                    >
                      {f.name} – {f.contact || ""}
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-sm">
            <thead className="bg-gray-100 sticky top-0 text-gray-700 text-sm">
              <tr>
                <th className="border p-3 text-center">S. No</th>
                <th className="border p-3 text-left">
                  Article
                  <button
                    onClick={() => {
                      setSortKey("articleNo");
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                    }}
                    className="ml-2 text-xs text-blue-600"
                  >
                    ⬍
                  </button>
                </th>
                <th>Total Qty</th>
                <th>Dispatched</th>
                <th>Pending</th>
                <th className="border p-3 text-center">Type</th>
                <th className="border p-3 text-center">
                  Price
                  <button
                    onClick={() => {
                      setSortKey("price");
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                    }}
                    className="ml-2 text-xs text-blue-600"
                  >
                    ⬍
                  </button>
                </th>
                <th className="border p-3 text-center">Total</th>
                <th className="border p-3 text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              <>{console.log({ billItems })}</>
              {[...billItems]
                .sort((a, b) => {
                  if (!sortKey || !sortOrder) return 0;
                  if (sortKey === "price") {
                    return sortOrder === "asc"
                      ? a.price - b.price
                      : b.price - a.price;
                  }
                  if (sortKey === "articleNo") {
                    return sortOrder === "asc"
                      ? a.articleNo.localeCompare(b.articleNo)
                      : b.articleNo.localeCompare(a.articleNo);
                  }
                  return 0;
                })

                .map((item, index) => (
                  <tr
                    key={index}
                    className="bg-white hover:bg-blue-50 transition"
                  >
                    <td className="border p-3 text-center">{index + 1}</td>
                    <td className="border p-3">
                      <Select
                        // @ts-ignore
                        ref={(el) => (articleRefs.current[index] = el)}
                        options={allItems.map((i) => ({
                          value: i.articleNo,
                          label: `${i.articleNo} – ₹${i.price}`,
                          data: i,
                        }))}
                        value={
                          item.articleNo
                            ? {
                                value: item.articleNo,
                                label: `${item.articleNo} – ₹${item.price}`,
                              }
                            : null
                        }
                        onChange={(selected) => {
                          if (selected)
                            // @ts-ignore
                            handleArticleSelect(index, selected.data);
                        }}
                        placeholder="Search Article..."
                        className="text-sm"
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          handleQuantityChange(
                            index,
                            parseInt(e.target.value) || 0
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={item.dispatchedQty}
                        onChange={(e) =>
                          handleDispatchedQtyChange(
                            index,
                            parseInt(e.target.value) || 0
                          )
                        }
                      />
                    </td>
                    <td>{item.pendingQty}</td>

                    {/* Type */}
                    <td className="border p-3 text-center">
                      <select
                        value={item.type}
                        onChange={(e) =>
                          handleTypeChange(index, e.target.value)
                        }
                        className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                      >
                        <option value="">Select Type</option>
                        <option value="1+1">1+1</option>
                        <option value="WHITE SHADOW">WHITE SHADOW</option>
                        <option value="SHADOW">SHADOW</option>
                        <option value="MOTI + SHADOW">MOTI + SHADOW</option>
                        <option value="RAINBOW">RAINBOW</option>
                        <option value="SAME">SAME</option>
                        <option value="KUNDAN">KUNDAN</option>
                      </select>
                    </td>

                    {/* Price */}
                    <td className="border p-3 text-center">₹{item.price}</td>

                    {/* Total */}
                    <td className="border p-3 text-center font-semibold">
                      ₹{item.pendingQty * item.price}
                    </td>

                    <td className="border p-3 text-center">
                      <button
                        onClick={() => removeRow(index)}
                        className="text-red-600 hover:text-red-800 font-bold"
                      >
                        ❌
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Controls */}
        <div className="p-6 border-t bg-gray-50">
          <button
            onClick={addRow}
            className="mb-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg shadow transition"
          >
            + Add Item
          </button>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Inputs */}
            <div className="space-y-4 p-4 bg-gray-50 rounded-xl shadow">
              <div>
                <label className="font-semibold block mb-1 text-gray-700">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  className="border rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1 text-gray-700">
                  Transport (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={transport}
                  onChange={(e) =>
                    setTransport(parseFloat(e.target.value) || 0)
                  }
                  className="border rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1 text-gray-700">
                  GST (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={gst}
                  onChange={(e) => setGst(parseFloat(e.target.value) || 0)}
                  className="border rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="col-span-2 p-6 bg-white rounded-xl shadow border space-y-2">
              <h2 className="text-lg font-semibold">
                Subtotal: ₹{totalAmount}
              </h2>
              <h2 className="text-lg font-semibold text-red-600">
                Discount: -₹{discountAmount}
              </h2>
              <h2 className="text-lg font-semibold">
                After Discount: ₹{afterDiscount.toFixed(2)}
              </h2>
              <h2 className="text-lg font-semibold">
                Transport: +₹{transport.toFixed(2)}
              </h2>
              <h2 className="text-lg font-semibold">
                GST: +₹{gstAmount.toFixed(2)}
              </h2>
              <h2 className="text-3xl font-bold mt-3 text-blue-700">
                Final Total: ₹{finalAmount.toFixed(2)}
              </h2>
            </div>
          </div>

          <button
            onClick={handlePrint}
            className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl shadow transition"
          >
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}
