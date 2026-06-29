'use client';

import { useState, useEffect } from 'react';
import { translations, type Language } from '@/lib/translations';

interface Product {
  id: number;
  name: string;
  price: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function ShoppingCart() {
  const [language, setLanguage] = useState<Language>('en');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const t = translations[language];

  useEffect(() => {
    setTimeout(() => {
      setProducts([
        { id: 1, name: 'Wireless Bluetooth Earphones', price: 2999 },
        { id: 2, name: 'Smart Watch', price: 8999 },
        { id: 3, name: 'Portable Charger', price: 1299 },
        { id: 4, name: 'Wireless Mouse', price: 899 },
        { id: 5, name: 'Mechanical Keyboard', price: 3999 },
        { id: 6, name: 'Webcam', price: 2199 },
        { id: 7, name: 'USB Flash Drive', price: 599 },
        { id: 8, name: 'Desktop Speaker', price: 1599 },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message: string) => {
    setNotification(message);
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      alert(t.enterKeyword);
      return;
    }
    const filtered = products.filter((p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredProducts(filtered);
    setIsSearching(true);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setIsSearching(false);
    setFilteredProducts([]);
  };

  const addToCart = (productId: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product.id === productId);
      if (existingItem) {
        return prevCart.map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });

    showNotification(`✓ ${product.name} ${t.addedToCart}`);
  };

  const removeFromCart = (productId: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
    showNotification(t.itemRemoved);
  };

  const updateQuantity = (productId: number, change: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const productsToShow = isSearching ? filteredProducts : products;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-foreground">{t.storeName}</h1>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="rounded border border-input bg-background px-2 py-1 text-foreground"
            >
              <option value="en">English</option>
              <option value="zh">中文</option>
              <option value="es">Español</option>
            </select>
          </div>
          <button
            onClick={() => setCartOpen(!cartOpen)}
            className="relative rounded bg-primary px-4 py-2 text-primary-foreground hover:opacity-90"
          >
            🛒 {t.cart}
            {totalItems > 0 && (
              <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex">
        {/* Products Section */}
        <div className="flex-1 px-4 py-6 sm:px-6">
          {/* Search Bar */}
          <div className="mb-6 flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={t.searchPlaceholder}
              className="flex-1 rounded border border-input bg-background px-3 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none"
            />
            <button
              onClick={handleSearch}
              className="rounded bg-primary px-4 py-2 text-primary-foreground hover:opacity-90"
            >
              {t.search}
            </button>
            <button
              onClick={handleClearSearch}
              className="rounded bg-muted px-4 py-2 text-muted-foreground hover:opacity-90"
            >
              {t.clear}
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center text-muted-foreground">{t.loading}</div>
          )}

          {/* Products Grid */}
          {!loading && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {productsToShow.map((product) => (
                <div
                  key={product.id}
                  className="rounded border border-border bg-card p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="mb-3 h-32 bg-muted flex items-center justify-center rounded text-muted-foreground">
                    📦 {t.image}
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">{product.name}</h3>
                  <p className="mb-3 text-lg font-bold text-primary">NT$ {product.price}</p>
                  <button
                    onClick={() => addToCart(product.id)}
                    className="w-full rounded bg-primary px-3 py-2 text-primary-foreground hover:opacity-90"
                  >
                    {t.addToCart}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* No Results */}
          {!loading && isSearching && productsToShow.length === 0 && (
            <div className="text-center text-muted-foreground">{t.noResults}</div>
          )}
        </div>

        {/* Cart Sidebar */}
        <div
          className={`fixed inset-y-0 right-0 w-96 transform bg-card shadow-lg transition-transform duration-300 ease-in-out ${
            cartOpen ? 'translate-x-0' : 'translate-x-full'
          } border-l border-border`}
        >
          <div className="flex h-full flex-col">
            <div className="border-b border-border px-6 py-4">
              <h2 className="text-xl font-bold text-foreground">{t.cart}</h2>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <p className="text-center text-muted-foreground">{t.emptyCart}</p>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item.product.id} className="border-b border-border pb-4">
                      <p className="font-semibold text-foreground">{item.product.name}</p>
                      <p className="text-sm text-muted-foreground">NT$ {item.product.price}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="rounded bg-muted px-2 py-1 text-sm text-muted-foreground hover:opacity-90"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-foreground">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, 1)}
                          className="rounded bg-muted px-2 py-1 text-sm text-muted-foreground hover:opacity-90"
                        >
                          +
                        </button>
                        <button
                          onClick={() => {
                            setItemToRemove(item.product.id);
                            setShowRemoveModal(true);
                          }}
                          className="ml-auto rounded bg-red-500 px-2 py-1 text-sm text-white hover:opacity-90"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="border-t border-border px-6 py-4 space-y-3">
                <div className="flex justify-between text-lg font-bold text-foreground">
                  <span>{t.total}</span>
                  <span>NT$ {totalPrice}</span>
                </div>
                <button
                  onClick={() => setShowCheckoutModal(true)}
                  className="w-full rounded bg-primary px-4 py-2 text-primary-foreground hover:opacity-90"
                >
                  {t.checkout}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Overlay */}
        {cartOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/50"
            onClick={() => setCartOpen(false)}
          />
        )}
      </main>

      {/* Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-right rounded bg-primary px-4 py-3 text-primary-foreground shadow-lg">
          {notification}
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="rounded bg-card p-6 shadow-lg">
            <h2 className="mb-4 text-xl font-bold text-foreground">{t.confirmCheckout}</h2>
            <p className="mb-4 text-foreground">{t.confirmCheckoutMessage}</p>
            <p className="mb-6 text-lg font-bold text-primary">
              {t.totalAmount}: NT$ {totalPrice}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="flex-1 rounded border border-input bg-muted px-4 py-2 text-muted-foreground hover:opacity-90"
              >
                {t.cancel}
              </button>
              <button
                onClick={() => {
                  setShowCheckoutModal(false);
                  setShowSuccessModal(true);
                  setTimeout(() => {
                    setCart([]);
                    setShowSuccessModal(false);
                    setCartOpen(false);
                  }, 1500);
                }}
                className="flex-1 rounded bg-red-500 px-4 py-2 text-white hover:opacity-90"
              >
                {t.confirmCheckout}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Modal */}
      {showRemoveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="rounded bg-card p-6 shadow-lg">
            <h2 className="mb-4 text-xl font-bold text-foreground">{t.removeItem}</h2>
            <p className="mb-6 text-foreground">{t.removeConfirm}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowRemoveModal(false)}
                className="flex-1 rounded border border-input bg-muted px-4 py-2 text-muted-foreground hover:opacity-90"
              >
                {t.cancel}
              </button>
              <button
                onClick={() => {
                  if (itemToRemove) {
                    removeFromCart(itemToRemove);
                  }
                  setShowRemoveModal(false);
                }}
                className="flex-1 rounded bg-red-500 px-4 py-2 text-white hover:opacity-90"
              >
                {t.confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="rounded bg-card p-6 shadow-lg text-center">
            <h2 className="mb-2 text-xl font-bold text-foreground">✓ {t.checkoutSuccess}</h2>
            <p className="mb-6 text-foreground">{t.thankYou}</p>
            <button
              onClick={() => setShowSuccessModal(false)}
              className="w-full rounded bg-primary px-4 py-2 text-primary-foreground hover:opacity-90"
            >
              {t.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
