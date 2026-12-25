import { useEffect, useState } from 'react';
import { ShoppingBag, Check, Phone } from 'lucide-react';
import {
  PRODUCTS,
  getFinishById,
  type CartItem,
  type Model3DId,
  type Product,
  type ProductCategory,
} from './data/products';
import { Studio3DStage } from './components/Studio3DStage';
import { ProductCard } from './components/ProductCard';
import { ProductDetailDrawer } from './components/ProductDetailDrawer';
import { CartDrawer } from './components/CartDrawer';
import { EngineeringSection } from './components/EngineeringSection';

const STORAGE_KEY = 'klangform_bag_v1';

const CATEGORY_TABS: Array<{ id: ProductCategory; label: string }> = [
  { id: 'all', label: 'All Products' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'earbuds', label: 'Earbuds' },
  { id: 'speakers', label: 'Speakers' },
];

export default function App() {
  const [activeModel, setActiveModel] = useState<Model3DId>('headphones');
  const [activeFinishId, setActiveFinishId] = useState<string>('graphite');
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory>('all');
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage access issues
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToBag = (product: Product, finishId: string, quantity = 1) => {
    const key = `${product.id}__${finishId}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: Math.min(20, item.quantity + quantity) } : item
        );
      }
      return [...prev, { key, productId: product.id, finishId, quantity }];
    });
    const finish = getFinishById(finishId);
    setToastMsg(`Added ${product.name} (${finish.name}) to bag`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => setCartItems([]);

  const handlePreview3D = (modelId: Model3DId, finishId: string) => {
    setActiveModel(modelId);
    setActiveFinishId(finishId);
    const el = document.getElementById('studio');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredProducts =
    categoryFilter === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === categoryFilter);

  return (
    <div className="min-h-screen flex flex-col bg-[#E5E7EB] text-[#181A1F]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-[#E8EAEE]/95 border-b border-[#CFD4DC]">
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <a
            href="#studio"
            className="font-display text-[20px] font-semibold tracking-[-0.025em] text-[#181A1F] whitespace-nowrap shrink-0"
          >
            Aura3D
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#4D5460]">
            <a
              href="#studio"
              className="hover:text-[#181A1F] transition-colors whitespace-nowrap shrink-0"
            >
              Studio 3D
            </a>
            <a
              href="#collection"
              className="hover:text-[#181A1F] transition-colors whitespace-nowrap shrink-0"
            >
              Collection
            </a>
            <a
              href="#engineering"
              className="hover:text-[#181A1F] transition-colors whitespace-nowrap shrink-0"
            >
              Engineering
            </a>
            <a
              href="#specs"
              className="hover:text-[#181A1F] transition-colors whitespace-nowrap shrink-0"
            >
              Specifications
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white bg-[#181A1F] rounded-md hover:bg-[#2F333C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181A1F]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="font-mono-num">Bag ({totalBagCount})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1: Interactive 360° 3D Studio Stage */}
        <Studio3DStage
          activeModel={activeModel}
          activeFinishId={activeFinishId}
          onModelChange={setActiveModel}
          onFinishChange={setActiveFinishId}
          onAddToBag={handleAddToBag}
          onInspectProduct={setInspectedProduct}
        />

        {/* Section 2: Featured Audio Collection Grid */}
        <section id="collection" className="max-w-[1320px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[12px] font-medium tracking-[0.06em] uppercase text-[#565C67]">
                Studio Collection
              </p>
              <h2 className="mt-1.5 font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold tracking-[-0.02em] text-[#181A1F]">
                Headphones, Earbuds & Speakers
              </h2>
            </div>

            {/* Interactive Category Filter Control */}
            <div
              className="inline-flex items-center gap-1 p-1 bg-[#D8DCE3] rounded-md self-start md:self-auto"
              role="tablist"
              aria-label="Filter products by category"
            >
              {CATEGORY_TABS.map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`px-3.5 py-1.5 text-[12px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#F4F5F7] text-[#181A1F] shadow-xs'
                        : 'text-[#4F5663] hover:text-[#181A1F]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onInspect={setInspectedProduct}
                onPreview3D={handlePreview3D}
                onAddToBag={handleAddToBag}
              />
            ))}
          </div>
        </section>

        {/* Section 3: Craftsmanship & Specifications Matrix */}
        <EngineeringSection />
      </main>

      {/* Quiet Architectural Footer */}
      <footer className="bg-[#E5E7EB] border-t border-[#CFD4DC]">
        {/* Contact CTA for Custom 3D Animation */}
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-10 border-b border-[#D4D8DF] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#181A1F]">
              Want a 3D animation or interactive website like this?
            </p>
            <p className="mt-1 text-[14px] text-[#525864]">
              Get in touch for custom 3D product visualizations and interactive web experiences.
            </p>
          </div>
          <a
            href="tel:+919752780950"
            className="inline-flex items-center gap-2.5 px-5 py-2.5 text-[14px] font-medium font-mono-num text-white bg-[#181A1F] rounded-md hover:bg-[#2F333C] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Phone className="w-4 h-4" />
            <span>9752780950</span>
          </a>
        </div>

        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#5C6370]">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-[#181A1F]">Aura3D</span>
            <span aria-hidden="true">·</span>
            <span>© 2026 Aura3D</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#studio" className="hover:text-[#181A1F] transition-colors">
              Studio 3D
            </a>
            <a href="#collection" className="hover:text-[#181A1F] transition-colors">
              Collection
            </a>
            <a href="#specs" className="hover:text-[#181A1F] transition-colors">
              Specifications
            </a>
          </div>
        </div>
      </footer>

      {/* Product Detail Drawer */}
      <ProductDetailDrawer
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToBag={handleAddToBag}
        onPreview3D={handlePreview3D}
      />

      {/* Shopping Bag & Checkout Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Subtle Add-to-Bag Confirmation Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed top-20 right-6 z-50 inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-white bg-[#181A1F] rounded-md shadow-lg"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
