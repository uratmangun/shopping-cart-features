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

  // Load products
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

  const showNotificationMessage = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 2500);
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      alert('Please enter a search query');
      return;
    }

    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    setFilteredProducts(filtered);
    setIsSearching(true);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setFilteredProducts([]);
    setIsSearching(false);
  };

  const addToCart = (productId: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === productId);
      if (existingItem) {
        return prevCart.map(item =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });

    showNotificationMessage(`✓ ${product.name} ${t.added}`);
  };

  const updateQuantity = (productId: number, change: number) => {
    setCart(prevCart => {
      const item = prevCart.find(i => i.product.id === productId);
      if (!item) return prevCart;

      const newQuantity = item.quantity + change;
      if (newQuantity <= 0) {
        setItemToRemove(productId);
        setShowRemoveModal(true);
        return prevCart;
      }

      return prevCart.map(i =>
        i.product.id === productId ? { ...i, quantity: newQuantity } : i
      );
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
    showNotificationMessage(t.removed);
  };

  const confirmRemove = () => {
    if (itemToRemove !== null) {
      removeFromCart(itemToRemove);
      setShowRemoveModal(false);
      setItemToRemove(null);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert(t.empty);
      return;
    }
    setShowCheckoutModal(true);
  };

  const confirmCheckout = () => {
    setShowCheckoutModal(false);
    setTimeout(() => {
      setCart([]);
      setCartOpen(false);
      setShowSuccessModal(true);
    }, 500);
  };

  const displayProducts = isSearching ? filteredProducts : products;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{t.store}</h1>
          <div className="flex items-center gap-4">
            {/* Language Selector */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm font-medium hover:border-gray-400 transition"
              title={t.language}
            >
              <option value="en">English</option>
              <option value="zh">中文</option>
              <option value="es">Español</option>
            </select>

            {/* Cart Button */}
            <button
              onClick={() => setCartOpen(!cartOpen)}
              className="relative px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
            >
              🛒 {t.cart}
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 bg-green-600 text-white px-5 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-right z-50">
          {notification}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search Bar */}
        <div className="mb-8 flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder={t.searchPlaceholder}
            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-600 transition"
          />
          <button
            onClick={handleSearch}
            className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
          >
            {t.search}
          </button>
          <button
            onClick={handleClearSearch}
            className="px-6 py-3 bg-gray-400 text-white rounded-lg font-medium hover:bg-gray-500 transition"
          >
            {t.clear}
          </button>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-12 text-gray-500">Loading...</div>
          ) : displayProducts.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">{t.noResults}</div>
          ) : (
            displayProducts.map(product => (
              <div key={product.id} className="bg-gray-50 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition">
                <div className="bg-gray-200 h-48 flex items-center justify-center text-gray-400">
                  📦 Image
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{product.name}</h3>
                  <div className="text-lg font-bold text-gray-900 mb-4">
                    {t.priceLabel} {product.price}
                  </div>
                  <button
                    onClick={() => addToCart(product.id)}
                    className="w-full py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition"
                  >
                    {t.addToCart}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      {cartOpen && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setCartOpen(false)}
          />
          <aside className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">{t.cart}</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="text-2xl text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <p className="text-center text-gray-500 py-8">{t.empty}</p>
              ) : (
                <div className="space-y-4">
                  {cart.map(item => (
                    <div key={item.product.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 text-sm">{item.product.name}</h4>
                        <p className="text-gray-600 text-sm">{t.priceLabel} {item.product.price}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="px-2 py-1 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                        >
                          −
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, 1)}
                          className="px-2 py-1 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                        >
                          +
                        </button>
                        <button
                          onClick={() => {
                            setItemToRemove(item.product.id);
                            setShowRemoveModal(true);
                          }}
                          className="ml-2 px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-gray-200 p-6 space-y-4">
                <div className="flex items-center justify-between text-lg font-bold">
                  <span>{t.total}:</span>
                  <span>{t.priceLabel} {totalPrice}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition"
                >
                  {t.checkout}
                </button>
              </div>
            )}
          </aside>
        </>
      )}

      {/* Checkout Modal */}
      {showCheckoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-sm mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.confirmCheckout}</h2>
            <p className="text-gray-600 mb-4">{t.confirmCheckoutMsg}</p>
            <p className="text-lg font-semibold text-gray-900 mb-6">
              {t.totalAmount}: {t.priceLabel} {totalPrice}
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="flex-1 py-2 border border-gray-300 text-gray-900 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                {t.cancel}
              </button>
              <button
                onClick={confirmCheckout}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition"
              >
                {t.confirmCheckout}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Modal */}
      {showRemoveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-sm mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.confirmRemove}</h2>
            <p className="text-gray-600 mb-6">{t.confirmRemoveMsg}</p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowRemoveModal(false)}
                className="flex-1 py-2 border border-gray-300 text-gray-900 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                {t.cancel}
              </button>
              <button
                onClick={confirmRemove}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition"
              >
                {t.confirmRemove}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-sm mx-4 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.success}</h2>
            <p className="text-gray-600 mb-6">{t.successMsg}</p>
            <button
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
            >
              {t.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
