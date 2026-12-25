import React, { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  formatINR,
  getFinishById,
  getProductById,
  type CartItem,
} from '../data/products';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

type PaymentMethod = 'upi' | 'card' | 'cod';

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [payment, setPayment] = useState<PaymentMethod>('upi');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postal, setPostal] = useState('');
  const [formError, setFormError] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && step === 'confirmed') {
      setStep('bag');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => {
    const p = getProductById(item.productId);
    return sum + (p ? p.price * item.quantity : 0);
  }, 0);
  const shipping = subtotal >= 10000 || subtotal === 0 ? 0 : 490;
  const total = subtotal + shipping;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim() || !postal.trim()) {
      setFormError('Please fill in your name, phone number, address, and postal code.');
      return;
    }
    setFormError('');
    const num = 1040 + Math.floor(Math.random() * 890);
    setOrderRef(`KF-${num}`);
    setOrderTotal(total);
    onClearCart();
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div className="absolute inset-0 bg-[#181A1F]/40" onClick={onClose} />

      <aside className="relative w-full max-w-[440px] h-full bg-[#F2F3F6] border-l border-[#CBD0D8] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D6DAE1]">
          <h2 className="font-display text-[17px] font-semibold text-[#181A1F]">
            {step === 'bag'
              ? `Shopping Bag (${items.reduce((s, i) => s + i.quantity, 0)})`
              : step === 'checkout'
                ? 'Delivery & Payment'
                : 'Order Confirmed'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="p-2 text-[#474D57] hover:text-[#181A1F] hover:bg-[#E4E7EC] rounded-sm transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Bag Items */}
        {step === 'bag' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 text-[#666D79]">
                  <ShoppingBag className="w-8 h-8 mb-3 opacity-50" />
                  <p className="text-[15px] font-medium text-[#181A1F]">Your bag is empty</p>
                  <p className="mt-1 text-[13px] max-w-[26ch]">
                    Add headphones, earbuds, or speakers from the 3D studio or collection.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#D8DCE3]">
                  {items.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return null;
                    const finish = getFinishById(item.finishId);
                    return (
                      <li key={item.key} className="py-4 flex gap-4">
                        <div className="w-20 h-16 bg-[#DDE0E5] rounded-sm overflow-hidden shrink-0 border border-[#D2D6DC]">
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-[14px] font-semibold text-[#181A1F] truncate">
                                {product.name}
                              </h3>
                              <p className="text-[12px] text-[#666D79]">{finish.name}</p>
                            </div>
                            <span className="font-mono-num text-[13px] text-[#181A1F] shrink-0">
                              {formatINR(product.price * item.quantity)}
                            </span>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#CBD0D8] rounded-sm bg-white">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                className="p-1.5 text-[#181A1F] hover:bg-[#ECEEF2] cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono-num text-[12px] w-7 text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                className="p-1.5 text-[#181A1F] hover:bg-[#ECEEF2] cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              className="p-1.5 text-[#666D79] hover:text-[#991B1B] transition-colors cursor-pointer"
                              aria-label={`Remove ${product.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#CFD4DC] bg-[#F4F5F7] space-y-3">
                <div className="flex justify-between text-[13px] text-[#525864]">
                  <span>Subtotal</span>
                  <span className="font-mono-num text-[#181A1F]">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[13px] text-[#525864]">
                  <span>Express Shipping</span>
                  <span className="font-mono-num text-[#181A1F]">
                    {shipping === 0 ? 'Free' : formatINR(shipping)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#D8DCE3] flex justify-between text-[15px] font-semibold text-[#181A1F]">
                  <span>Total</span>
                  <span className="font-mono-num">{formatINR(total)}</span>
                </div>
                <p className="text-[12px] text-[#666D79]">
                  Free express delivery on orders above ₹10,000 · 2-year warranty included
                </p>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full mt-1 py-3 text-[13px] font-medium text-white bg-[#181A1F] rounded-md hover:bg-[#2F333C] transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Verification Form */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div>
                <label htmlFor="chk-name" className="block text-[12px] font-medium text-[#373C45] mb-1">
                  Full Name
                </label>
                <input
                  id="chk-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full px-3 py-2.5 text-[14px] bg-white border border-[#C6CBD4] rounded-sm text-[#181A1F] focus:outline-none focus:border-[#181A1F]"
                />
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-[12px] font-medium text-[#373C45] mb-1">
                  Mobile Number
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2.5 text-[14px] bg-white border border-[#C6CBD4] rounded-sm text-[#181A1F] focus:outline-none focus:border-[#181A1F]"
                />
              </div>

              <div>
                <label htmlFor="chk-address" className="block text-[12px] font-medium text-[#373C45] mb-1">
                  Delivery Address
                </label>
                <textarea
                  id="chk-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat 402, Silver Oaks Residency, Bandra West, Mumbai"
                  className="w-full px-3 py-2.5 text-[14px] bg-white border border-[#C6CBD4] rounded-sm text-[#181A1F] focus:outline-none focus:border-[#181A1F] resize-none"
                />
              </div>

              <div>
                <label htmlFor="chk-postal" className="block text-[12px] font-medium text-[#373C45] mb-1">
                  Postal Code
                </label>
                <input
                  id="chk-postal"
                  type="text"
                  value={postal}
                  onChange={(e) => setPostal(e.target.value)}
                  placeholder="400050"
                  className="w-full px-3 py-2.5 text-[14px] bg-white border border-[#C6CBD4] rounded-sm text-[#181A1F] font-mono-num focus:outline-none focus:border-[#181A1F]"
                />
              </div>

              <div className="pt-2">
                <p className="text-[12px] font-medium text-[#373C45] mb-2">Payment Method</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'upi' as PaymentMethod, label: 'UPI' },
                    { id: 'card' as PaymentMethod, label: 'Card' },
                    { id: 'cod' as PaymentMethod, label: 'Cash on Delivery' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPayment(m.id)}
                      className={`px-2 py-2.5 text-[12px] font-medium rounded-sm border transition-colors cursor-pointer ${
                        payment === m.id
                          ? 'bg-[#181A1F] text-white border-[#181A1F]'
                          : 'bg-white text-[#373C45] border-[#C6CBD4] hover:border-[#8C939F]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-[12px] text-[#991B1B] bg-[#FEE2E2] px-3 py-2 rounded-sm">
                  {formError}
                </p>
              )}
            </div>

            <div className="p-6 border-t border-[#CFD4DC] bg-[#F4F5F7] space-y-3">
              <div className="flex justify-between text-[14px] font-semibold text-[#181A1F]">
                <span>Amount Payable</span>
                <span className="font-mono-num">{formatINR(total)}</span>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-2.5 text-[13px] font-medium text-[#373C45] bg-[#E2E5EB] rounded-md hover:bg-[#D5DAE2] transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 text-[13px] font-medium text-white bg-[#181A1F] rounded-md hover:bg-[#2F333C] transition-colors cursor-pointer"
                >
                  Place Demo Order
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation Receipt */}
        {step === 'confirmed' && (
          <div className="flex-1 px-6 py-12 flex flex-col items-center justify-center text-center">
            <CheckCircle2 className="w-11 h-11 text-[#181A1F] mb-4" />
            <h3 className="font-display text-[22px] font-semibold text-[#181A1F]">
              Order {orderRef} Confirmed
            </h3>
            <p className="mt-2 text-[14px] text-[#525864] max-w-[32ch]">
              Preparing your shipment in anodized studio packaging. Payment method:{' '}
              <span className="font-medium text-[#181A1F]">
                {payment === 'cod' ? 'Cash on Delivery' : payment.toUpperCase()}
              </span>
              .
            </p>
            <div className="mt-5 px-5 py-3 bg-[#E5E8EE] rounded-md border border-[#CFD4DC]">
              <span className="text-[12px] text-[#666D79] block">Total Receipt</span>
              <span className="font-mono-num text-[18px] font-semibold text-[#181A1F]">
                {formatINR(orderTotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 px-6 py-2.5 text-[13px] font-medium text-white bg-[#181A1F] rounded-md hover:bg-[#2F333C] transition-colors cursor-pointer"
            >
              Continue Exploring
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
