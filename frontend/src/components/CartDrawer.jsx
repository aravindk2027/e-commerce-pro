import React from 'react';
import { X, ShoppingBag, Trash2 } from 'lucide-react';

const CartDrawer = ({ isOpen, onClose, cartItems, onRemove, onCheckout }) => {
  const total = cartItems.reduce((sum, item) => sum + item.price, 0);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]" onClick={onClose} />
      )}

      {/* Drawer */}
      <div className={`fixed right-0 top-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        <div className="p-6 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingBag className="text-blue-600" /> Your Bag
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto h-[calc(100vh-220px)] space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center mt-20 text-gray-400 italic">Bag is empty</div>
          ) : (
            cartItems.map((item, index) => (
              <div key={index} className="flex gap-4 bg-gray-50 p-3 rounded-2xl border border-gray-100 group">
                <img src={item.image} alt="" className="w-16 h-16 object-cover rounded-xl" />
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-gray-800 line-clamp-1">{item.name}</h4>
                  <p className="text-blue-600 font-bold">${item.price}</p>
                </div>
                <button 
                  onClick={() => onRemove(index)}
                  className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="p-6 border-t bg-white absolute bottom-0 w-full">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-500">Total</span>
              <span className="text-2xl font-black">${total.toFixed(2)}</span>
            </div>
            <button 
              onClick={onCheckout}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 active:scale-95 transition-all"
            >
              Confirm Purchase
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;