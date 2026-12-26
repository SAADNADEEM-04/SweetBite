import { useEffect, useRef, useState } from "react";
import { Cake, Edit3, ImagePlus, Plus, Trash2, X } from "lucide-react";
import api from "../../api/axiosInstance";
import { compressImageToBase64 } from "../../utils/imageCompress";
import SafeImage from "../../components/SafeImage";

const BAKERY_CATEGORIES = [
  "Cakes",
  "Pastries",
  "Muffins & Donuts",
  "Croissants & Tarts",
  "Coffee",
];

const EMPTY_PRODUCT_FORM = {
  name: "",
  category: "",
  price: "",
  imageUrl: "",
  description: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [editingId, setEditingId] = useState(null);
  const [existingImage, setExistingImage] = useState("");
  const [compressingImage, setCompressingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        const res = await api.get("/api/products");
        if (isMounted) {
          setProducts(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (isMounted) {
          setFeedback({
            type: "error",
            text: err.response?.data?.message || "Failed to load products.",
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const showMessage = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev.text === text ? { type: "", text: "" } : prev));
    }, 4000);
  };

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressingImage(true);
    try {
      const base64Image = await compressImageToBase64(file, 800, 0.8);
      setProductForm((prev) => ({ ...prev, imageUrl: base64Image }));
      setFeedback((prev) => (prev.type === "error" ? { type: "", text: "" } : prev));
    } catch (err) {
      showMessage("error", err.message || "Could not process selected image.");
      resetFileInput();
    } finally {
      setCompressingImage(false);
    }
  };

  const handleClearSelectedImage = () => {
    resetFileInput();
    setProductForm((prev) => ({
      ...prev,
      imageUrl: editingId ? existingImage : "",
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();

    const finalImage = (productForm.imageUrl || existingImage || "").trim();
    if (!editingId && !finalImage) {
      showMessage("error", "Please upload a product image before adding the item.");
      return;
    }

    setSaving(true);

    const payload = {
      name: productForm.name.trim(),
      category: productForm.category.trim(),
      price: Number(productForm.price),
      description: productForm.description.trim(),
    };

    if (finalImage) {
      payload.imageUrl = finalImage;
    }

    try {
      if (editingId) {
        const res = await api.put(`/api/products/${editingId}`, payload);
        setProducts((prev) =>
          prev.map((item) => (item._id === editingId ? res.data : item))
        );
        showMessage("success", `"${res.data.name}" updated successfully.`);
        setEditingId(null);
        setExistingImage("");
      } else {
        const res = await api.post("/api/products", payload);
        setProducts((prev) => [res.data, ...prev]);
        showMessage("success", `"${res.data.name}" added to the bakery menu.`);
      }
      setProductForm(EMPTY_PRODUCT_FORM);
      resetFileInput();
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Could not save product. Please check fields."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (product) => {
    setEditingId(product._id);
    setExistingImage(product.imageUrl || "");
    setProductForm({
      name: product.name || "",
      category: product.category || "",
      price: String(product.price ?? ""),
      imageUrl: product.imageUrl || "",
      description: product.description || "",
    });
    resetFileInput();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setExistingImage("");
    setProductForm(EMPTY_PRODUCT_FORM);
    resetFileInput();
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the menu?`)) {
      return;
    }

    try {
      await api.delete(`/api/products/${product._id}`);
      setProducts((prev) => prev.filter((item) => item._id !== product._id));
      if (editingId === product._id) {
        handleCancelEdit();
      }
      showMessage("success", `"${product.name}" deleted.`);
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Could not delete product."
      );
    }
  };

  const previewSrc = productForm.imageUrl || existingImage;
  const hasNewUploadInEdit =
    Boolean(editingId) &&
    Boolean(productForm.imageUrl) &&
    productForm.imageUrl !== existingImage;

  return (
    <div className="space-y-6">
      {feedback.text && (
        <div
          className={`rounded-2xl px-5 py-3.5 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Add / Edit Product Form */}
        <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-2xl font-bold text-[#3E1412]">
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#D85B6B] hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSaveProduct} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3E1412]">
                Product Name <span className="text-[#D85B6B]">*</span>
              </label>
              <input
                type="text"
                required
                value={productForm.name}
                onChange={(e) =>
                  setProductForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g. Chocolate Truffle Cake"
                className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3E1412]">
                  Category <span className="text-[#D85B6B]">*</span>
                </label>
                <select
                  required
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                >
                  <option value="">Select category</option>
                  {BAKERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  {productForm.category &&
                    !BAKERY_CATEGORIES.includes(productForm.category) && (
                      <option value={productForm.category}>
                        {productForm.category}
                      </option>
                    )}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3E1412]">
                  Price (Rs.) <span className="text-[#D85B6B]">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm((prev) => ({ ...prev, price: e.target.value }))
                  }
                  placeholder="1200"
                  className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                />
              </div>
            </div>

            {/* Product Image Upload (Local File -> Compressed Base64) */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
                Product Image{" "}
                {editingId ? (
                  <span className="font-normal text-[#6E4B48]">
                    (Optional &mdash; keep current or upload new)
                  </span>
                ) : (
                  <span className="text-[#D85B6B]">*</span>
                )}
              </label>

              <div className="rounded-xl border border-dashed border-[#3E1412]/25 bg-[#FDF3F0]/45 p-3.5">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg bg-white/80 px-4 py-3 text-center transition hover:bg-white">
                  <ImagePlus className="h-6 w-6 text-[#D85B6B]" />
                  <span className="text-xs font-semibold text-[#3E1412]">
                    {compressingImage
                      ? "Compressing image..."
                      : previewSrc
                      ? "Choose a Different Image"
                      : "Upload Product Image from Device"}
                  </span>
                  <span className="text-[11px] text-[#6E4B48]">
                    PNG, JPG, WEBP &bull; Resized automatically up to 800px
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="sr-only"
                  />
                </label>

                {previewSrc && (
                  <div className="relative mt-3 overflow-hidden rounded-xl border border-[#3E1412]/10 bg-white">
                    <SafeImage
                      src={previewSrc}
                      alt="Product preview"
                      className="h-40 w-full object-cover"
                    />
                    {(!editingId || hasNewUploadInEdit) && (
                      <button
                        type="button"
                        onClick={handleClearSelectedImage}
                        className="absolute top-2 right-2 inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#D85B6B] shadow-sm hover:bg-white"
                      >
                        <X className="h-3 w-3" />
                        {editingId ? "Revert" : "Remove"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3E1412]">
                Description <span className="text-[#D85B6B]">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={productForm.description}
                onChange={(e) =>
                  setProductForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Rich dark chocolate sponge with creamy ganache..."
                className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={saving || compressingImage}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3E1412] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {saving
                ? "Saving..."
                : editingId
                ? "Update Product"
                : "Add Product"}
            </button>
          </form>
        </div>

        {/* Products List */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-2xl font-bold text-[#3E1412]">
                Menu Items ({products.length})
              </h2>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-20 animate-pulse rounded-xl bg-[#FDF3F0]"
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#3E1412]/20 p-10 text-center">
                <Cake className="mx-auto h-10 w-10 text-[#D85B6B]" />
                <p className="mt-2 text-sm font-medium text-[#6E4B48]">
                  No products added yet. Use the form on the left to create your first
                  bakery item.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="flex flex-col gap-3 rounded-xl border border-[#3E1412]/10 bg-[#FDF3F0]/40 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-16 w-20 shrink-0 rounded-lg object-cover"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-[#3E1412]">
                            {product.name}
                          </h3>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#6E4B48] ring-1 ring-[#3E1412]/10">
                            {product.category}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm font-bold text-[#D85B6B]">
                          Rs. {Number(product.price).toLocaleString()}
                        </p>
                        <p className="line-clamp-1 text-xs text-[#6E4B48]">
                          {product.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleEditClick(product)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3E1412] shadow-xs ring-1 ring-[#3E1412]/15 hover:text-[#D85B6B]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#D85B6B] shadow-xs ring-1 ring-[#D85B6B]/25 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
