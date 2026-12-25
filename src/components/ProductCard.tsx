import React, { useState } from 'react';
import { Box, Headphones, Plus } from 'lucide-react';
import { formatINR, getFinishById, type Model3DId, type Product } from '../data/products';

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product) => void;
  onPreview3D: (modelId: Model3DId, finishId: string) => void;
  onAddToBag: (product: Product, finishId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onInspect,
  onPreview3D,
  onAddToBag,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const defaultFinish = getFinishById(product.defaultFinishId);

  const categoryLabel =
    product.category === 'headphones'
      ? 'Headphones'
      : product.category === 'earbuds'
        ? 'Earbuds'
        : 'Speakers';

  return (
    <article className="group flex flex-col h-full bg-[#ECEEF2] border border-[#D4D8DF] rounded-md overflow-hidden transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(24,26,31,0.08)]">
      {/* 4:3 Studio Product Photography Container */}
      <button
        type="button"
        onClick={() => onInspect(product)}
        className="relative aspect-[4/3] w-full bg-[#DDE0E5] overflow-hidden cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#181A1F]"
      >
        {!imgFailed ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#D5D9E0] to-[#C3C8D1] text-[#474D57] p-6">
            <Headphones className="w-9 h-9 mb-2 opacity-60" />
            <span className="text-sm font-medium">{product.name}</span>
          </div>
        )}
      </button>

      {/* Clean Card Content */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between gap-2 text-[12px] text-[#666D79]">
          <div className="flex items-center gap-1.5 truncate">
            <span>{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{defaultFinish.name}</span>
          </div>
          {product.model3D && (
            <span className="text-[11px] font-medium text-[#181A1F] whitespace-nowrap shrink-0">
              3D Ready
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onInspect(product)}
          className="mt-1.5 text-left cursor-pointer"
        >
          <h3 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-[#181A1F] group-hover:text-[#3A404A] transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="mt-1 text-[13px] leading-snug text-[#525864] line-clamp-2">
          {product.subtitle}
        </p>

        {/* Baseline-aligned Price & Action Row */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#D8DCE3]">
          <span className="font-mono-num text-[15px] font-medium text-[#181A1F]">
            {formatINR(product.price)}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            {product.model3D && (
              <button
                type="button"
                onClick={() => onPreview3D(product.model3D!, product.defaultFinishId)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium text-[#181A1F] bg-[#DFE3E9] rounded-sm hover:bg-[#D1D6DF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" />
                3D View
              </button>
            )}
            <button
              type="button"
              onClick={() => onAddToBag(product, product.defaultFinishId)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium text-white bg-[#181A1F] rounded-sm hover:bg-[#2F333C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
