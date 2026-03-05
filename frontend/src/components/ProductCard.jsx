import React from 'react';
import { Star } from 'lucide-react';

// We pass "product" and "onAdd" as PROPS (Professional standard)
const ProductCard = ({ product, onAdd }) => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all group">
      <div className="h-64 overflow-hidden relative">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
        />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg text-[10px] font-bold text-blue-600 uppercase">
          {product.category}
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-2">{product.name}</h3>
        <div className="flex items-center gap-1 text-yellow-500 mb-4">
          <Star size={14} fill="currentColor" />
          <Star size={14} fill="currentColor" />
          <Star size={14} fill="currentColor" />
          <Star size={14} fill="currentColor" />
          <Star size={14} />
          <span className="text-gray-400 text-xs ml-2">(120+)</span>
        </div>
        
        <div className="flex items-center justify-between mt-4">
          <span className="text-2xl font-black text-gray-900">${product.price}</span>
          <button 
            onClick={() => onAdd(product)}
            className="bg-gray-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-600 active:scale-95 transition-all shadow-lg shadow-gray-200"
          >
            Add to Bag
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;