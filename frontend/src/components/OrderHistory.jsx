import React, { useEffect, useState } from 'react';
import { Package, Clock } from 'lucide-react';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/orders')
      .then(res => res.json())
      .then(data => setOrders(data));
  }, []);

  return (
    <div className="mt-10 p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
      <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
        <Package className="text-blue-600" /> Recent Orders
      </h2>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="p-4 border border-gray-50 rounded-2xl bg-gray-50/50">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs text-gray-400 font-mono">{order._id}</span>
              <span className="font-black text-blue-600">${order.totalAmount}</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {order.items.map((item, i) => (
                <span key={i} className="text-xs bg-white px-2 py-1 rounded-lg border border-gray-100">
                  {item.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderHistory;