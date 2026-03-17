import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Bar, BarChart, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createAdminCollectionApi,
  createAdminDiscountApi,
  createAdminProductApi,
  deleteAdminCollectionApi,
  deleteAdminProductApi,
  fetchAdminCollectionsApi,
  fetchAdminDiscountsApi,
  fetchAdminMetricsApi,
  fetchAdminOrdersApi,
  fetchAdminProductsApi,
  fetchAdminUserDataApi,
  updateAdminProductApi,
} from "@/lib/api";
import { clearAdminSession, getAdminEmail, getAdminToken } from "@/lib/adminSession";

const tabs = ["overview", "products", "collections", "discounts", "orders", "users"];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [metrics, setMetrics] = useState(null);
  const [products, setProducts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [userData, setUserData] = useState({ inquiries: [], subscribers: [] });
  const [loading, setLoading] = useState(true);
  const [chartReady, setChartReady] = useState(false);

  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    category: "Sarees",
    occasion: "Wedding",
    material: "Silk",
    dimensions: "6.2m drape",
    care_instructions: "Dry clean only",
    price: 0,
    discount_percent: 0,
    stock: 1,
    image_url: "",
    video_url: "",
    collection_ids: [],
    featured: false,
  });

  const [collectionForm, setCollectionForm] = useState({
    name: "",
    slug: "",
    description: "",
    banner_image: "",
    featured: false,
  });

  const [discountForm, setDiscountForm] = useState({
    title: "",
    code: "",
    discount_percent: 0,
    start_date: "",
    end_date: "",
    active: true,
  });

  const chartData = useMemo(() => {
    if (!metrics) return [];
    return [
      { label: "Products", value: metrics.total_products },
      { label: "Orders", value: metrics.total_orders },
      { label: "Visits", value: metrics.total_visits },
      { label: "Inquiries", value: metrics.total_inquiries },
    ];
  }, [metrics]);

  const bootstrap = async (adminToken) => {
    setLoading(true);
    try {
      const [m, p, c, d, o, u] = await Promise.all([
        fetchAdminMetricsApi(adminToken),
        fetchAdminProductsApi(adminToken),
        fetchAdminCollectionsApi(adminToken),
        fetchAdminDiscountsApi(adminToken),
        fetchAdminOrdersApi(adminToken),
        fetchAdminUserDataApi(adminToken),
      ]);
      setMetrics(m);
      setProducts(p.products || []);
      setCollections(c || []);
      setDiscounts(d || []);
      setOrders(o || []);
      setUserData(u || { inquiries: [], subscribers: [] });
    } catch {
      toast.error("Admin session invalid. Please login again.");
      clearAdminSession();
      navigate("/admin/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const adminToken = getAdminToken();
    if (!adminToken) {
      navigate("/admin/login");
      return;
    }
    setToken(adminToken);
    bootstrap(adminToken);
  }, [navigate]);

  useEffect(() => {
    if (activeTab !== "overview") {
      setChartReady(false);
      return;
    }
    const timer = setTimeout(() => setChartReady(true), 150);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const handleCreateProduct = async (event) => {
    event.preventDefault();
    try {
      await createAdminProductApi(token, {
        ...productForm,
        price: Number(productForm.price),
        discount_percent: Number(productForm.discount_percent),
        stock: Number(productForm.stock),
      });
      toast.success("Product created.");
      setProductForm({
        name: "",
        description: "",
        category: "Sarees",
        occasion: "Wedding",
        material: "Silk",
        dimensions: "6.2m drape",
        care_instructions: "Dry clean only",
        price: 0,
        discount_percent: 0,
        stock: 1,
        image_url: "",
        video_url: "",
        collection_ids: [],
        featured: false,
      });
      bootstrap(token);
    } catch {
      toast.error("Could not create product.");
    }
  };

  const handleQuickUpdateProduct = async (productId, currentPrice, currentStock, currentDiscount) => {
    try {
      await updateAdminProductApi(token, productId, {
        price: Number(currentPrice),
        stock: Number(currentStock),
        discount_percent: Number(currentDiscount),
      });
      toast.success("Product updated.");
      bootstrap(token);
    } catch {
      toast.error("Product update failed.");
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await deleteAdminProductApi(token, productId);
      toast.success("Product deleted.");
      bootstrap(token);
    } catch {
      toast.error("Product deletion failed.");
    }
  };

  const handleCreateCollection = async (event) => {
    event.preventDefault();
    try {
      await createAdminCollectionApi(token, collectionForm);
      toast.success("Collection created.");
      setCollectionForm({ name: "", slug: "", description: "", banner_image: "", featured: false });
      bootstrap(token);
    } catch {
      toast.error("Collection creation failed.");
    }
  };

  const handleDeleteCollection = async (collectionId) => {
    try {
      await deleteAdminCollectionApi(token, collectionId);
      toast.success("Collection deleted.");
      bootstrap(token);
    } catch {
      toast.error("Collection deletion failed.");
    }
  };

  const handleCreateDiscount = async (event) => {
    event.preventDefault();
    try {
      await createAdminDiscountApi(token, {
        ...discountForm,
        discount_percent: Number(discountForm.discount_percent),
      });
      toast.success("Discount created.");
      setDiscountForm({ title: "", code: "", discount_percent: 0, start_date: "", end_date: "", active: true });
      bootstrap(token);
    } catch {
      toast.error("Discount creation failed.");
    }
  };

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8" data-testid="admin-dashboard-loading-page">
        <p data-testid="admin-dashboard-loading-text">Loading admin dashboard...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 md:px-8" data-testid="admin-dashboard-page">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3" data-testid="admin-dashboard-header">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#C5A059]" data-testid="admin-dashboard-kicker">ArcLoom Admin</p>
          <h1 className="font-display text-4xl text-[#F4E7CF]" data-testid="admin-dashboard-title">Operations Console</h1>
          <p className="text-sm text-[#d8c8ae]" data-testid="admin-dashboard-email">Signed in: {getAdminEmail()}</p>
        </div>
        <Button
          variant="outline"
          className="rounded-none border-[#C5A059] bg-transparent text-[#F4E7CF]"
          onClick={() => {
            clearAdminSession();
            navigate("/admin/login");
          }}
          data-testid="admin-logout-button"
        >
          Logout
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2" data-testid="admin-tabs-row">
        {tabs.map((tab) => (
          <Button
            key={tab}
            variant={activeTab === tab ? "default" : "outline"}
            className="rounded-none border-[#C5A059] text-xs uppercase tracking-[0.18em]"
            onClick={() => setActiveTab(tab)}
            data-testid={`admin-tab-${tab}`}
          >
            {tab}
          </Button>
        ))}
      </div>

      {activeTab === "overview" && metrics && (
        <section className="space-y-5" data-testid="admin-overview-tab">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5" data-testid="admin-metrics-grid">
            {[
              ["Revenue", `₹${metrics.total_revenue.toLocaleString("en-IN")}`],
              ["Orders", metrics.total_orders],
              ["Visits", metrics.total_visits],
              ["Products", metrics.total_products],
              ["Inquiries", metrics.total_inquiries],
            ].map(([label, value], index) => (
              <article key={String(label)} className="border border-[#5d3a2c] bg-[#170f0f] p-4" data-testid={`admin-metric-card-${index}`}>
                <p className="text-xs uppercase tracking-[0.2em] text-[#C5A059]">{label}</p>
                <p className="mt-2 font-display text-3xl text-[#F4E7CF]" data-testid={`admin-metric-value-${index}`}>{value}</p>
              </article>
            ))}
          </div>

          <div className="h-72 border border-[#5d3a2c] bg-[#170f0f] p-3" data-testid="admin-metrics-chart-card">
            {chartReady ? (
              <div className="h-full overflow-x-auto" data-testid="admin-chart-scroll-wrap">
                <BarChart width={920} height={250} data={chartData}>
                  <XAxis dataKey="label" stroke="#C5A059" />
                  <YAxis stroke="#C5A059" />
                  <Tooltip contentStyle={{ background: "#120b0b", border: "1px solid #5d3a2c", color: "#F4E7CF" }} />
                  <Bar dataKey="value" fill="#7a1e1e" />
                </BarChart>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#d8c8ae]" data-testid="admin-chart-loading-placeholder">
                Preparing chart...
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === "products" && (
        <section className="space-y-5" data-testid="admin-products-tab">
          <form className="grid grid-cols-1 gap-3 border border-[#5d3a2c] bg-[#170f0f] p-4 md:grid-cols-2" onSubmit={handleCreateProduct} data-testid="admin-product-create-form">
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Product Name" value={productForm.name} onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))} data-testid="admin-product-name-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Category" value={productForm.category} onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))} data-testid="admin-product-category-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Occasion" value={productForm.occasion} onChange={(e) => setProductForm((p) => ({ ...p, occasion: e.target.value }))} data-testid="admin-product-occasion-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Price" type="number" value={productForm.price} onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))} data-testid="admin-product-price-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Discount %" type="number" value={productForm.discount_percent} onChange={(e) => setProductForm((p) => ({ ...p, discount_percent: e.target.value }))} data-testid="admin-product-discount-input" />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Stock" type="number" value={productForm.stock} onChange={(e) => setProductForm((p) => ({ ...p, stock: e.target.value }))} data-testid="admin-product-stock-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF] md:col-span-2" placeholder="Image URL" value={productForm.image_url} onChange={(e) => setProductForm((p) => ({ ...p, image_url: e.target.value }))} data-testid="admin-product-image-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF] md:col-span-2" placeholder="Video URL" value={productForm.video_url} onChange={(e) => setProductForm((p) => ({ ...p, video_url: e.target.value }))} data-testid="admin-product-video-input" />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF] md:col-span-2" placeholder="Description" value={productForm.description} onChange={(e) => setProductForm((p) => ({ ...p, description: e.target.value }))} data-testid="admin-product-description-input" required />
            <Button className="rounded-none bg-[#4A0404] text-xs uppercase tracking-[0.18em] text-[#FDFCF8] md:col-span-2" data-testid="admin-product-create-submit-button">Add Product</Button>
          </form>

          <div className="space-y-3" data-testid="admin-products-list">
            {products.map((product) => {
              const priceId = `admin-price-${product.id}`;
              const stockId = `admin-stock-${product.id}`;
              const discountId = `admin-discount-${product.id}`;

              return (
                <article key={product.id} className="border border-[#5d3a2c] bg-[#170f0f] p-4" data-testid={`admin-product-row-${product.id}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-2xl text-[#F4E7CF]" data-testid={`admin-product-name-${product.id}`}>{product.name}</p>
                      <p className="text-sm text-[#d8c8ae]">{product.category} · {product.occasion}</p>
                    </div>
                    <Button variant="outline" className="rounded-none border-red-700 text-red-300" onClick={() => handleDeleteProduct(product.id)} data-testid={`admin-product-delete-${product.id}`}>Delete</Button>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-4">
                    <Input id={priceId} defaultValue={product.price} type="number" className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" data-testid={`admin-product-price-edit-${product.id}`} />
                    <Input id={stockId} defaultValue={product.stock} type="number" className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" data-testid={`admin-product-stock-edit-${product.id}`} />
                    <Input id={discountId} defaultValue={product.discount_percent || 0} type="number" className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" data-testid={`admin-product-discount-edit-${product.id}`} />
                    <Button
                      className="rounded-none bg-[#4A0404] text-xs uppercase tracking-[0.16em]"
                      onClick={() => {
                        const nextPrice = document.getElementById(priceId)?.value || product.price;
                        const nextStock = document.getElementById(stockId)?.value || product.stock;
                        const nextDiscount = document.getElementById(discountId)?.value || product.discount_percent || 0;
                        handleQuickUpdateProduct(product.id, nextPrice, nextStock, nextDiscount);
                      }}
                      data-testid={`admin-product-update-${product.id}`}
                    >
                      Save
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === "collections" && (
        <section className="space-y-5" data-testid="admin-collections-tab">
          <form className="grid grid-cols-1 gap-3 border border-[#5d3a2c] bg-[#170f0f] p-4 md:grid-cols-2" onSubmit={handleCreateCollection} data-testid="admin-collection-create-form">
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Collection name" value={collectionForm.name} onChange={(e) => setCollectionForm((p) => ({ ...p, name: e.target.value }))} data-testid="admin-collection-name-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="slug" value={collectionForm.slug} onChange={(e) => setCollectionForm((p) => ({ ...p, slug: e.target.value }))} data-testid="admin-collection-slug-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF] md:col-span-2" placeholder="Banner image URL" value={collectionForm.banner_image} onChange={(e) => setCollectionForm((p) => ({ ...p, banner_image: e.target.value }))} data-testid="admin-collection-banner-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF] md:col-span-2" placeholder="Description" value={collectionForm.description} onChange={(e) => setCollectionForm((p) => ({ ...p, description: e.target.value }))} data-testid="admin-collection-description-input" required />
            <Button className="rounded-none bg-[#4A0404] text-xs uppercase tracking-[0.16em] md:col-span-2" data-testid="admin-collection-create-submit-button">Add Collection</Button>
          </form>

          <div className="space-y-3" data-testid="admin-collections-list">
            {collections.map((collection) => (
              <article key={collection.id} className="flex flex-wrap items-center justify-between gap-3 border border-[#5d3a2c] bg-[#170f0f] p-4" data-testid={`admin-collection-row-${collection.id}`}>
                <div>
                  <p className="font-display text-2xl text-[#F4E7CF]" data-testid={`admin-collection-name-${collection.id}`}>{collection.name}</p>
                  <p className="text-sm text-[#d8c8ae]">{collection.slug}</p>
                </div>
                <Button variant="outline" className="rounded-none border-red-700 text-red-300" onClick={() => handleDeleteCollection(collection.id)} data-testid={`admin-collection-delete-${collection.id}`}>Delete</Button>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeTab === "discounts" && (
        <section className="space-y-5" data-testid="admin-discounts-tab">
          <form className="grid grid-cols-1 gap-3 border border-[#5d3a2c] bg-[#170f0f] p-4 md:grid-cols-2" onSubmit={handleCreateDiscount} data-testid="admin-discount-create-form">
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Discount title" value={discountForm.title} onChange={(e) => setDiscountForm((p) => ({ ...p, title: e.target.value }))} data-testid="admin-discount-title-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Code" value={discountForm.code} onChange={(e) => setDiscountForm((p) => ({ ...p, code: e.target.value }))} data-testid="admin-discount-code-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" type="number" placeholder="Discount %" value={discountForm.discount_percent} onChange={(e) => setDiscountForm((p) => ({ ...p, discount_percent: e.target.value }))} data-testid="admin-discount-percent-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" type="date" value={discountForm.start_date} onChange={(e) => setDiscountForm((p) => ({ ...p, start_date: e.target.value }))} data-testid="admin-discount-start-input" required />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" type="date" value={discountForm.end_date} onChange={(e) => setDiscountForm((p) => ({ ...p, end_date: e.target.value }))} data-testid="admin-discount-end-input" required />
            <Button className="rounded-none bg-[#4A0404] text-xs uppercase tracking-[0.16em] md:col-span-2" data-testid="admin-discount-create-submit-button">Add Discount</Button>
          </form>

          <div className="space-y-3" data-testid="admin-discounts-list">
            {discounts.map((discount) => (
              <article key={discount.id} className="border border-[#5d3a2c] bg-[#170f0f] p-4" data-testid={`admin-discount-row-${discount.id}`}>
                <p className="font-display text-2xl text-[#F4E7CF]">{discount.title}</p>
                <p className="text-sm text-[#d8c8ae]">Code: {discount.code} · {discount.discount_percent}%</p>
                <p className="text-xs text-[#C5A059]">{discount.start_date} → {discount.end_date}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeTab === "orders" && (
        <section className="border border-[#5d3a2c] bg-[#170f0f] p-4" data-testid="admin-orders-tab">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {orders.map((order) => (
              <article key={order.order_id} className="border border-[#5d3a2c] bg-[#0f0909] p-3" data-testid={`admin-order-row-${order.order_id}`}>
                <p className="text-sm text-[#F4E7CF]" data-testid={`admin-order-id-${order.order_id}`}>{order.order_id}</p>
                <p className="text-sm text-[#d8c8ae]">{order.customer_name} · {order.email}</p>
                <p className="text-sm text-[#C5A059]">₹{order.subtotal.toLocaleString("en-IN")} · {order.payment_status}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeTab === "users" && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2" data-testid="admin-users-tab">
          <div className="border border-[#5d3a2c] bg-[#170f0f] p-4" data-testid="admin-inquiries-panel">
            <h2 className="font-display text-3xl text-[#F4E7CF]">Inquiries</h2>
            <div className="mt-3 space-y-2">
              {userData.inquiries.map((inq) => (
                <article key={inq.id} className="border border-[#5d3a2c] bg-[#0f0909] p-3" data-testid={`admin-inquiry-row-${inq.id}`}>
                  <p className="text-sm text-[#F4E7CF]">{inq.name} · {inq.email}</p>
                  <p className="text-xs text-[#d8c8ae]">{inq.message}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="border border-[#5d3a2c] bg-[#170f0f] p-4" data-testid="admin-subscribers-panel">
            <h2 className="font-display text-3xl text-[#F4E7CF]">Subscribers</h2>
            <div className="mt-3 space-y-2">
              {userData.subscribers.map((sub) => (
                <article key={sub.id} className="border border-[#5d3a2c] bg-[#0f0909] p-3" data-testid={`admin-subscriber-row-${sub.id}`}>
                  <p className="text-sm text-[#F4E7CF]">{sub.email}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
