
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import {
  ShoppingCart,
  BookOpen,
  Pencil,
  Shirt,
  Sparkles,
  Box,
  LayoutGrid,
  Plus,
  Edit,
  Trash2,
  X,
  ImagePlus,
  Search,
} from "lucide-react";

import {
  getCategories,
  getProducts,
  getMyProducts,
  getProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/salesService";

import "./Sales.css";

const API_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

const emptyForm = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  categoryId: "",
  stockQuantity: "",
  isAvailable: true,
};

const translations = {
  en: {
    sales: "Marketplace",
    subtitle: "Browse and purchase university products and services.",
    bannerTitle: "Shop Campus, Support Your Journey",
    bannerDesc: "Get your study materials, university merch, and more all in one place.",
    categories: "Popular Categories",
    loadingCategories: "Loading categories...",
    noCategories: "No categories available yet.",
    loadingProducts: "Loading products...",
    noProducts: "No products available yet.",
    search: "Search products, descriptions or sellers...",
    allCategories: "All Categories",
    newest: "Newest First",
    lowPrice: "Price: Low to High",
    highPrice: "Price: High to Low",
    allProducts: "All Products",
    myProducts: "My Products",
    addProduct: "Add Product",
    edit: "Edit",
    delete: "Delete",
    seller: "Seller",
    available: "available",
    outOfStock: "Out of stock",
    unavailable: "Unavailable",
    editProduct: "Edit Product",
    newProduct: "Add New Product",
    productName: "Product Name",
    enterName: "Enter product name",
    description: "Description",
    enterDescription: "Enter product description",
    price: "Price (EGP)",
    stock: "Stock Quantity",
    category: "Category",
    selectCategory: "Select category",
    image: "Product Image",
    replaceImage: "Current image saved — choose to replace",
    chooseImage: "Choose an image from your device",
    imageHelp: "JPG, PNG or WEBP. Maximum size: 5 MB.",
    availableCheckbox: "Product is available",
    cancel: "Cancel",
    saving: "Uploading & Saving...",
    saveChanges: "Save Changes",
    adding: "Add Product",
    deleteTitle: "Delete Product?",
    deleteQuestion: "Are you sure you want to delete",
    deleteNote: "This product will no longer be available in the Marketplace.",
    deleting: "Deleting...",
    productAdded: "Product added successfully.",
    productUpdated: "Product updated successfully.",
    productDeleted: "Product deleted successfully.",
    uploadError: "Failed to upload product image.",
    imageMissing: "Image uploaded, but no image URL was returned.",
    loginFirst: "Please login first.",
    apiMissing: "API URL is missing. Check your .env file.",
    invalidImage: "Please select a JPG, PNG, or WEBP image.",
    imageTooLarge: "Image size must be less than 5 MB.",
    unableSave: "Unable to save product.",
    unableDelete: "Unable to delete product.",
    books: "Books & Notes",
    stationery: "Stationery",
    merch: "University Merch",
    electronics: "Electronics",
    food: "Food & Drinks",
    other: "Other",
  },
  ar: {
    sales: "السوق الجامعي",
    subtitle: "تصفح واشتري المنتجات والخدمات الجامعية.",
    bannerTitle: "تسوقي من جامعتك وادعمي رحلتك",
    bannerDesc: "احصل على الكتب والأدوات الدراسية والمنتجات الجامعية من مكان واحد.",
    categories: "التصنيفات الشائعة",
    loadingCategories: "جاري تحميل التصنيفات...",
    noCategories: "لا توجد تصنيفات متاحة حاليًا.",
    loadingProducts: "جاري تحميل المنتجات...",
    noProducts: "لا توجد منتجات متاحة حاليًا.",
    search: "ابحث عن المنتجات أو الوصف أو البائع...",
    allCategories: "كل التصنيفات",
    newest: "الأحدث أولًا",
    lowPrice: "السعر: من الأقل للأعلى",
    highPrice: "السعر: من الأعلى للأقل",
    allProducts: "كل المنتجات",
    myProducts: "منتجاتي",
    addProduct: "إضافة منتج",
    edit: "تعديل",
    delete: "حذف",
    seller: "البائع",
    available: "متاح",
    outOfStock: "نفدت الكمية",
    unavailable: "غير متاح",
    editProduct: "تعديل المنتج",
    newProduct: "إضافة منتج جديد",
    productName: "اسم المنتج",
    enterName: "أدخل اسم المنتج",
    description: "الوصف",
    enterDescription: "أدخل وصف المنتج",
    price: "السعر (جنيه)",
    stock: "الكمية المتاحة",
    category: "التصنيف",
    selectCategory: "اختار التصنيف",
    image: "صورة المنتج",
    replaceImage: "الصورة الحالية محفوظة — اختاري صورة لاستبدالها",
    chooseImage: "اختار صورة من جهازك",
    imageHelp: "JPG أو PNG أو WEBP. الحد الأقصى 5 ميجابايت.",
    availableCheckbox: "المنتج متاح",
    cancel: "إلغاء",
    saving: "جاري رفع الصورة والحفظ...",
    saveChanges: "حفظ التعديلات",
    adding: "إضافة المنتج",
    deleteTitle: "حذف المنتج؟",
    deleteQuestion: "هل أنت متأكد من حذف",
    deleteNote: "لن يكون هذا المنتج متاحًا بعد الآن في السوق الجامعي.",
    deleting: "جاري الحذف...",
    productAdded: "تمت إضافة المنتج بنجاح.",
    productUpdated: "تم تحديث المنتج بنجاح.",
    productDeleted: "تم حذف المنتج بنجاح.",
    uploadError: "فشل رفع صورة المنتج.",
    imageMissing: "تم رفع الصورة ولكن لم يتم استلام رابطها.",
    loginFirst: "يرجى تسجيل الدخول أولًا.",
    apiMissing: "رابط API غير موجود. راجع ملف .env.",
    invalidImage: "اختار صورة بصيغة JPG أو PNG أو WEBP.",
    imageTooLarge: "يجب ألا يتجاوز حجم الصورة 5 ميجابايت.",
    unableSave: "تعذر حفظ المنتج.",
    unableDelete: "تعذر حذف المنتج.",
    books: "كتب ومذكرات",
    stationery: "أدوات مكتبية",
    merch: "منتجات الجامعة",
    electronics: "إلكترونيات",
    food: "أطعمة ومشروبات",
    other: "أخرى",
  },
};

function translateCategory(name, t) {
  const key = {
    "Books & Notes": "books",
    Stationery: "stationery",
    "University Merch": "merch",
    Electronics: "electronics",
    "Food & Drinks": "food",
    Other: "other",
  }[name];

  return key ? t[key] : name;
}

async function uploadProductImage(file, t) {
  if (!API_URL) throw new Error(t.apiMissing);

  const token = localStorage.getItem("accessToken");
  if (!token) throw new Error(t.loginFirst);

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/Products/upload-image`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.title || t.uploadError);
  }

  if (!data.imageUrl) throw new Error(t.imageMissing);

  return data.imageUrl;
}

function filterAndSortProducts(items, search, sort) {
  const term = search.trim().toLowerCase();

  const result = items.filter((product) => {
    const searchableText = [
      product.name,
      product.description,
      product.categoryName,
      product.sellerName,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(term);
  });

  return result.sort((a, b) => {
    if (sort === "price-low") return Number(a.price) - Number(b.price);
    if (sort === "price-high") return Number(b.price) - Number(a.price);

    return (
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
    );
  });
}

function getCategoryStyle(name = "") {
  const value = name.toLowerCase();

  if (value.includes("book") || value.includes("note"))
    return { icon: BookOpen, tone: "pink" };

  if (value.includes("stationery"))
    return { icon: Pencil, tone: "yellow" };

  if (value.includes("merch") || value.includes("shirt"))
    return { icon: Shirt, tone: "green" };

  if (value.includes("electronic"))
    return { icon: Sparkles, tone: "purple" };

  if (value.includes("snack") || value.includes("drink"))
    return { icon: Box, tone: "blue" };

  return { icon: LayoutGrid, tone: "plain" };
}

function isAdminUser() {
  try {
    const roles = JSON.parse(localStorage.getItem("userRoles") || "[]");
    return Array.isArray(roles) &&
      roles.some((role) => String(role).toLowerCase() === "admin");
  } catch {
    return false;
  }
}

function SalesHeader({ t }) {
  return (
    <header className="sales-header">
      <div className="sales-header__row">
        <ShoppingCart size={20} className="sales-header__icon" />
        <h1 className="sales-header__title">{t.sales}</h1>
      </div>
      <p className="sales-header__sub">{t.subtitle}</p>
    </header>
  );
}

function SalesBanner({ t }) {
  return (
    <section className="sales-banner">
      <div className="sales-banner__text">
        <h2 className="sales-banner__title">{t.bannerTitle}</h2>
        <p className="sales-banner__desc">{t.bannerDesc}</p>
      </div>

      <ShoppingCart
        size={56}
        strokeWidth={1.75}
        className="sales-banner__art"
        aria-hidden="true"
      />
    </section>
  );
}

function CardHeader({ title }) {
  return (
    <div className="sales-card__header">
      <h2 className="sales-card__title">{title}</h2>
    </div>
  );
}

function PopularCategories({ items, onSelect, t }) {
  return (
    <section className="sales-card">
      <CardHeader title={t.categories} />
      <div className="sales-cats">
        {items.map(({ id, label, icon: Icon, tone }) => (
          <button
            key={id}
            type="button"
            className={`sales-cat sales-cat--${tone}`}
            onClick={() => onSelect(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function ProductForm({
  categories,
  initialProduct,
  saving,
  onClose,
  onSubmit,
  t,
  isArabic,
}) {
  const [form, setForm] = useState(() => {
    if (!initialProduct) return { ...emptyForm };

    return {
      name: initialProduct.name || "",
      description: initialProduct.description || "",
      price: initialProduct.price ?? "",
      imageUrl: initialProduct.imageUrl || "",
      categoryId: initialProduct.categoryId || "",
      stockQuantity: initialProduct.stockQuantity ?? "",
      isAvailable: initialProduct.isAvailable ?? true,
    };
  });

  const [imageFile, setImageFile] = useState(null);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setImageFile(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert(t.invalidImage);
      event.target.value = "";
      setImageFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert(t.imageTooLarge);
      event.target.value = "";
      setImageFile(null);
      return;
    }

    setImageFile(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    onSubmit({
      ...form,
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      imageUrl: form.imageUrl.trim() || null,
      imageFile,
    });
  };

  return (
    <div className="sales-modal-overlay" onClick={onClose}>
      <section
        className="sales-modal"
        dir={isArabic ? "rtl" : "ltr"}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sales-modal__header">
          <h2>{initialProduct ? t.editProduct : t.newProduct}</h2>
          <button type="button" onClick={onClose} aria-label={t.cancel}>
            <X size={21} />
          </button>
        </div>

        <form className="sales-product-form" onSubmit={handleSubmit}>
          <label>
            {t.productName}
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder={t.enterName}
              minLength={2}
              maxLength={150}
              required
            />
          </label>

          <label>
            {t.description}
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder={t.enterDescription}
              maxLength={2000}
              rows={3}
              required
            />
          </label>

          <div className="sales-form-row">
            <label>
              {t.price}
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="0.01"
                max="1000000"
                step="0.01"
                required
              />
            </label>

            <label>
              {t.stock}
              <input
                type="number"
                name="stockQuantity"
                value={form.stockQuantity}
                onChange={handleChange}
                min="0"
                max="100000"
                step="1"
                required
              />
            </label>
          </div>

          <label>
            {t.category}
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              required
            >
              <option value="">{t.selectCategory}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {translateCategory(category.name, t)}
                </option>
              ))}
            </select>
          </label>

          <label>
            {t.image}
            <span className="sales-image-upload">
              <ImagePlus size={20} />
              <span>
                {imageFile
                  ? imageFile.name
                  : form.imageUrl
                    ? t.replaceImage
                    : t.chooseImage}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />
            </span>
            <small>{t.imageHelp}</small>
          </label>

          {initialProduct && (
            <label className="sales-availability">
              <input
                type="checkbox"
                name="isAvailable"
                checked={form.isAvailable}
                onChange={handleChange}
              />
              {t.availableCheckbox}
            </label>
          )}

          <div className="sales-modal__actions">
            <button
              type="button"
              className="sales-cancel-btn"
              onClick={onClose}
              disabled={saving}
            >
              {t.cancel}
            </button>

            <button
              type="submit"
              className="sales-save-btn"
              disabled={saving}
            >
              {saving
                ? t.saving
                : initialProduct
                  ? t.saveChanges
                  : t.adding}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function DeleteConfirmModal({
  product,
  deleting,
  onClose,
  onConfirm,
  t,
  isArabic,
}) {
  if (!product) return null;

  return (
    <div
      className="sales-delete-overlay"
      onClick={deleting ? undefined : onClose}
    >
      <section
        className="sales-delete-modal"
        dir={isArabic ? "rtl" : "ltr"}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sales-delete-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sales-delete-modal__icon">
          <Trash2 size={25} />
        </div>

        <h2 id="sales-delete-title">{t.deleteTitle}</h2>

        <p>
          {t.deleteQuestion} <strong>"{product.name}"</strong>؟
        </p>

        <span className="sales-delete-modal__note">{t.deleteNote}</span>

        <div className="sales-delete-modal__actions">
          <button
            type="button"
            className="sales-delete-cancel"
            onClick={onClose}
            disabled={deleting}
          >
            {t.cancel}
          </button>

          <button
            type="button"
            className="sales-delete-confirm"
            onClick={onConfirm}
            disabled={deleting}
          >
            <Trash2 size={16} />
            {deleting ? t.deleting : t.delete}
          </button>
        </div>
      </section>
    </div>
  );
}

function ProductsSection({
  products,
  loading,
  error,
  title,
  showAddButton,
  onAdd,
  onEdit,
  onDelete,
  canManageProduct,
  t,
}) {
  return (
    <section className="sales-card sales-products">
      <div className="sales-card__header">
        <h2 className="sales-card__title">{title}</h2>

        {showAddButton && (
          <button
            type="button"
            className="sales-add-btn"
            onClick={onAdd}
          >
            <Plus size={17} />
            {t.addProduct}
          </button>
        )}
      </div>

      {loading ? (
        <p>{t.loadingProducts}</p>
      ) : error ? (
        <p className="text-danger">{error}</p>
      ) : products.length === 0 ? (
        <p>{t.noProducts}</p>
      ) : (
        <div className="sales-products__grid">
          {products.map((product) => (
            <article className="sales-product" key={product.id}>
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="sales-product__image"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="sales-product__image sales-product__image--empty" />
              )}

              <div className="sales-product__info">
                {product.categoryName && (
                  <span className="sales-product__category">
                    {translateCategory(product.categoryName, t)}
                  </span>
                )}

                <h3>{product.name}</h3>
                <p>{product.description}</p>

                <div className="sales-product__footer">
                  <strong>{product.price} {t.price.includes("جنيه") ? "جنيه" : "EGP"}</strong>
                  <span>
                    {product.stockQuantity > 0
                      ? `${product.stockQuantity} ${t.available}`
                      : t.outOfStock}
                  </span>
                </div>

                {product.sellerName && (
                  <div className="sales-product__seller">
                    {t.seller}: {product.sellerName}
                  </div>
                )}

                {!product.isAvailable && (
                  <span className="sales-product__status">{t.unavailable}</span>
                )}

                {canManageProduct(product) && (
                  <div className="sales-product__admin-actions">
                    <button
                      type="button"
                      className="sales-edit-btn"
                      onClick={() => onEdit(product)}
                    >
                      <Edit size={15} />
                      {t.edit}
                    </button>

                    <button
                      type="button"
                      className="sales-delete-btn"
                      onClick={() => onDelete(product)}
                    >
                      <Trash2 size={15} />
                      {t.delete}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Sales() {
  const { language } = useOutletContext();
  const isArabic = language === "ar";
  const t = translations[isArabic ? "ar" : "en"];

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [myProducts, setMyProducts] = useState([]);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingMyProducts, setLoadingMyProducts] = useState(false);
  const [saving, setSaving] = useState(false);

  const [categoriesError, setCategoriesError] = useState("");
  const [productsError, setProductsError] = useState("");
  const [myProductsError, setMyProductsError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isAdmin = isAdminUser();
  const myProductIds = new Set(myProducts.map((product) => product.id));

  function canManageProduct(product) {
    return isAdmin || myProductIds.has(product.id);
  }

  useEffect(() => {
    loadCategories();
    loadProducts();
    loadMyProducts();
  }, []);

  async function loadCategories() {
    try {
      setLoadingCategories(true);
      setCategoriesError("");
      const data = await getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Categories error:", error);
      setCategoriesError(error.message || "Failed to load categories.");
    } finally {
      setLoadingCategories(false);
    }
  }

  async function loadProducts(categoryId = null) {
    try {
      setLoadingProducts(true);
      setProductsError("");

      const data = categoryId
        ? await getProductsByCategory(categoryId)
        : await getProducts();

      setProducts(Array.isArray(data) ? data : []);
      setSelectedCategory(categoryId);
    } catch (error) {
      console.error("Products error:", error);
      setProductsError(error.message || "Failed to load products.");
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }

  async function loadMyProducts() {
    try {
      setLoadingMyProducts(true);
      setMyProductsError("");
      const data = await getMyProducts();
      setMyProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("My products error:", error);
      setMyProductsError(error.message || "Failed to load your products.");
      setMyProducts([]);
    } finally {
      setLoadingMyProducts(false);
    }
  }

  function openAddForm() {
    setEditingProduct(null);
    setShowForm(true);
    setActionMessage("");
    setProductsError("");
  }

  function openEditForm(product) {
    setEditingProduct(product);
    setShowForm(true);
    setActionMessage("");
    setProductsError("");
  }

  async function refreshProducts() {
    await Promise.all([
      loadProducts(selectedCategory),
      loadMyProducts(),
    ]);
  }

  async function handleSaveProduct(formData) {
    try {
      setSaving(true);
      setActionMessage("");
      setProductsError("");

      const { imageFile, ...productData } = formData;

      if (imageFile) {
        productData.imageUrl = await uploadProductImage(imageFile, t);
      }

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
        setActionMessage(t.productUpdated);
      } else {
        await createProduct(productData);
        setActionMessage(t.productAdded);
      }

      setShowForm(false);
      setEditingProduct(null);
      await refreshProducts();
    } catch (error) {
      console.error("Save product error:", error);
      setProductsError(error.message || t.unableSave);
    } finally {
      setSaving(false);
    }
  }

  function handleDeleteProduct(product) {
    setDeleteCandidate(product);
  }

  async function confirmDeleteProduct() {
    if (!deleteCandidate || deleting) return;

    try {
      setDeleting(true);
      setProductsError("");
      setMyProductsError("");
      setActionMessage("");

      await deleteProduct(deleteCandidate.id);

      setDeleteCandidate(null);
      setActionMessage(t.productDeleted);
      await refreshProducts();
    } catch (error) {
      console.error("Delete product error:", error);
      setProductsError(error.message || t.unableDelete);
    } finally {
      setDeleting(false);
    }
  }

  const selectedCategoryName = categories.find(
    (category) => category.id === selectedCategory
  )?.name;

  const filteredMyProducts = selectedCategory
    ? myProducts.filter(
        (product) => product.categoryId === selectedCategory
      )
    : myProducts;

  const filteredProducts = filterAndSortProducts(
    products,
    searchTerm,
    sortOrder
  );

  const sortedMyProducts = filterAndSortProducts(
    filteredMyProducts,
    searchTerm,
    sortOrder
  );

  return (
    <div className="sales-root" dir={isArabic ? "rtl" : "ltr"}>
      <div className="sales-page">
        <SalesHeader t={t} />
        <SalesBanner t={t} />

        <div className="sales-grid">
          {loadingCategories ? (
            <section className="sales-card">
              <CardHeader title={t.categories} />
              <p>{t.loadingCategories}</p>
            </section>
          ) : categoriesError ? (
            <section className="sales-card">
              <CardHeader title={t.categories} />
              <p className="text-danger">{categoriesError}</p>
            </section>
          ) : categories.length === 0 ? (
            <section className="sales-card">
              <CardHeader title={t.categories} />
              <p>{t.noCategories}</p>
            </section>
          ) : (
            <PopularCategories
              items={categories.map((category) => {
                const style = getCategoryStyle(category.name);
                return {
                  id: category.id,
                  label: translateCategory(category.name, t),
                  icon: style.icon,
                  tone: style.tone,
                };
              })}
              onSelect={(id) => loadProducts(id)}
              t={t}
            />
          )}
        </div>

        {actionMessage && (
          <p className="sales-success-message">{actionMessage}</p>
        )}

        <div className="sales-toolbar">
          <div className="sales-search">
            <Search size={19} />
            <input
              type="search"
              placeholder={t.search}
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            className="sales-filter"
            value={selectedCategory || ""}
            onChange={(event) => loadProducts(event.target.value || null)}
          >
            <option value="">{t.allCategories}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {translateCategory(category.name, t)}
              </option>
            ))}
          </select>

          <select
            className="sales-filter"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          >
            <option value="newest">{t.newest}</option>
            <option value="price-low">{t.lowPrice}</option>
            <option value="price-high">{t.highPrice}</option>
          </select>
        </div>

        <ProductsSection
          products={filteredProducts}
          loading={loadingProducts}
          error={productsError}
          title={
            selectedCategoryName
              ? `${translateCategory(selectedCategoryName, t)} - ${t.allProducts}`
              : t.allProducts
          }
          showAddButton={true}
          onAdd={openAddForm}
          onEdit={openEditForm}
          onDelete={handleDeleteProduct}
          canManageProduct={canManageProduct}
          t={t}
        />

        {!isAdmin && (
          <ProductsSection
            products={sortedMyProducts}
            loading={loadingMyProducts}
            error={myProductsError}
            title={t.myProducts}
            showAddButton={false}
            onEdit={openEditForm}
            onDelete={handleDeleteProduct}
            canManageProduct={() => true}
            t={t}
          />
        )}
      </div>

      {showForm && (
        <ProductForm
          key={editingProduct?.id || "new-product"}
          categories={categories}
          initialProduct={editingProduct}
          saving={saving}
          onClose={() => {
            if (!saving) {
              setShowForm(false);
              setEditingProduct(null);
            }
          }}
          onSubmit={handleSaveProduct}
          t={t}
          isArabic={isArabic}
        />
      )}

      <DeleteConfirmModal
        product={deleteCandidate}
        deleting={deleting}
        onClose={() => {
          if (!deleting) setDeleteCandidate(null);
        }}
        onConfirm={confirmDeleteProduct}
        t={t}
        isArabic={isArabic}
      />
    </div>
  );
}
