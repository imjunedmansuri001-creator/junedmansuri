import React, { useEffect, useState } from 'react';
import { Box, Check, ShoppingBag, X } from 'lucide-react';
import {
  FINISH_OPTIONS,
  formatINR,
  getFinishById,
  type Model3DId,
  type Product,
} from '../data/products';

interface ProductDetailDrawerProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, finishId: string, quantity: number) => void;
  onPreview3D: (modelId: Model3DId, finishId: string) => void;
}

export const ProductDetailDrawer: React.FC<ProductDetailDrawerProps> = ({
  product,
  onClose,
  onAddToBag,
  onPreview3D,
}) => {
  const [selectedFinish, setSelectedFinish] = useState(FINISH_OPTIONS[0].id);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedFinish(product.defaultFinishId);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const finish = getFinishById(selectedFinish);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} details`}
    >
      <div
        className="absolute inset-0 bg-[#181A1F]/40 transition-opacity"
        onClick={onClose}
      />

      <aside className="relative w-full max-w-[480px] h-full bg-[#F2F3F6] border-l border-[#CBD0D8] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D6DAE1]">
          <span className="text-[12px] font-medium text-[#666D79]">
            Product Specifications
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="p-2 text-[#474D57] hover:text-[#181A1F] hover:bg-[#E4E7EC] rounded-sm transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Image preview */}
          <div className="relative aspect-[4/3] w-full bg-[#DDE0E5] rounded-md overflow-hidden border border-[#D4D8DF]">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Contiguous Purchase Module */}
          <div>
            <p className="text-[12px] text-[#666D79]">{product.availability}</p>
            <div className="mt-1 flex items-baseline justify-between gap-4">
              <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#181A1F]">
                {product.name}
              </h2>
              <span className="font-mono-num text-[20px] font-medium text-[#181A1F] whitespace-nowrap">
                {formatINR(product.price)}
              </span>
            </div>
            <p className="mt-1 text-[14px] text-[#525864]">{product.subtitle}</p>
            <p className="mt-3 text-[14px] leading-relaxed text-[#474D57]">
              {product.description}
            </p>
          </div>

          {/* Finish Picker */}
          <div className="pt-4 border-t border-[#D8DCE3]">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-medium text-[#181A1F]">Anodized Finish</span>
              <span className="text-[#5C6370]">{finish.name}</span>
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              {FINISH_OPTIONS.map((opt) => {
                const active = opt.id === selectedFinish;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedFinish(opt.id)}
                    className={`flex items-center gap-2 px-3 py-2 text-[12px] rounded-sm border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#181A1F] text-white border-[#181A1F]'
                        : 'bg-[#ECEEF2] text-[#373C45] border-[#CFD4DC] hover:border-[#9FA6B2]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                      style={{ backgroundColor: opt.hex }}
                    />
                    <span className="whitespace-nowrap">{opt.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional 3D Inspect Launch */}
          {product.model3D && (
            <button
              type="button"
              onClick={() => {
                onPreview3D(product.model3D!, selectedFinish);
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] font-medium text-[#181A1F] bg-[#E1E5EC] border border-[#C6CBD4] rounded-md hover:bg-[#D5DAE2] transition-colors cursor-pointer"
            >
              <Box className="w-4 h-4" />
              Inspect 360° Model in Studio
            </button>
          )}

          {/* Acoustic Highlights */}
          <div className="pt-4 border-t border-[#D8DCE3]">
            <h3 className="text-[13px] font-semibold text-[#181A1F] mb-3">
              Key Acoustic Highlights
            </h3>
            <ul className="space-y-2">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13px] text-[#474D57]">
                  <Check className="w-4 h-4 text-[#181A1F] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Spec Rows */}
          <div className="pt-4 border-t border-[#D8DCE3]">
            <h3 className="text-[13px] font-semibold text-[#181A1F] mb-3">
              Technical Specifications
            </h3>
            <dl className="divide-y divide-[#DDE1E7]">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="py-2.5 flex items-center justify-between gap-4 text-[13px]"
                >
                  <dt className="text-[#666D79]">{spec.label}</dt>
                  <dd className="font-mono-num text-[#181A1F] text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Sticky Purchase Bar */}
        <div className="p-5 border-t border-[#CFD4DC] bg-[#F4F5F7] flex items-center gap-3">
          <div className="flex items-center border border-[#C6CBD4] rounded-md bg-white shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3 py-2.5 text-[14px] text-[#181A1F] hover:bg-[#ECEEF2] transition-colors cursor-pointer"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="font-mono-num text-[13px] w-8 text-center">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              className="px-3 py-2.5 text-[14px] text-[#181A1F] hover:bg-[#ECEEF2] transition-colors cursor-pointer"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onAddToBag(product, selectedFinish, quantity);
              onClose();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[13px] font-medium text-white bg-[#181A1F] rounded-md hover:bg-[#2F333C] transition-colors whitespace-nowrap cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Bag · {formatINR(product.price * quantity)}
          </button>
        </div>
      </aside>
    </div>
  );
};
