import { format } from 'date-fns';
import { Order } from '../lib/api';
import { Clock, Truck, CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface RecentOrdersProps {
  orders: Order[];
}

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800'
};

const statusIcons = {
  PENDING: <Clock className="w-4 h-4 mr-1 text-yellow-500" />,
  PROCESSING: <Loader2 className="w-4 h-4 mr-1 text-blue-500 animate-spin" />,
  SHIPPED: <Truck className="w-4 h-4 mr-1 text-purple-500" />,
  DELIVERED: <CheckCircle className="w-4 h-4 mr-1 text-green-500" />,
  CANCELLED: <XCircle className="w-4 h-4 mr-1 text-red-500" />,
};

export function RecentOrders({ orders }: RecentOrdersProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left text-sm font-semibold text-gray-900 pb-3">Order #</th>
              <th className="text-left text-sm font-semibold text-gray-900 pb-3">Date</th>
              <th className="text-left text-sm font-semibold text-gray-900 pb-3">Total</th>
              <th className="text-left text-sm font-semibold text-gray-900 pb-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, idx) => (
              <tr
                key={order.id}
                className={`border-b border-gray-100 last:border-0 transition-colors ${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-indigo-50`}
              >
                <td className="py-2 text-sm text-gray-900 font-medium">{order.orderNumber}</td>
                <td className="py-2 text-sm text-gray-600">
                  {format(new Date(order.orderDate), 'MMM dd, yyyy')}
                </td>
                <td className="py-2 text-sm text-gray-900 font-medium">
                  ${order.totalAmount.toFixed(2)}
                </td>
                <td className="py-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColors[order.status as keyof typeof statusColors]}`}>
                    {statusIcons[order.status as keyof typeof statusIcons]}
                    {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
