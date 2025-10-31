import { useEffect, useState } from 'react';
import { Edit2, Trash2, X, Save, Plus, MapPin } from 'lucide-react';
import { api, Order, OrderItem as ApiOrderItem } from '../lib/api';

// Define a local OrderItem type that matches what we need in the UI
interface LocalOrderItem {
  id?: string;
  orderId?: string;
  productId: string;
  quantity: number;
  price: number;
  name: string;
  category: string;
  subtotal?: number;
  createdAt?: string;
}
import { Product as ApiProduct } from '../lib/api';
import { useWebSocket } from '../context/WebSocketContext';
import { format } from 'date-fns';

// interface OrderItem {
//   id?: string;
//   productId: string;
//   quantity: number;
//   price: number;
//   name: string;
//   category: string;
// }

// interface Product {
//   id: string;
//   name: string;
//   price: number;
//   category: string;
//   stock: number;
// }

export function OrdersManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<Partial<Order>>({});
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [orderItems, setOrderItems] = useState<LocalOrderItem[]>([]);
  const { subscribe } = useWebSocket();

  const statusOptions = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  useEffect(() => {
    fetchOrders();

    // Subscribe to real-time updates
    const unsubscribe = subscribe('orders', (event) => {
      console.log('Order update received:', event);
      fetchOrders(); // Refetch data on any change
    });

    return () => {
      unsubscribe();
    };
  }, [subscribe]);

  useEffect(() => {
  const fetchProducts = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };
  fetchProducts();
}, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await api.getOrders();
      setOrders(data.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()));
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

const handleCreate = () => {
  setIsCreating(true);
  const now = new Date();
  setFormData({
    orderNumber: `ORD-${Date.now()}`,
    status: 'Pending',
    totalAmount: 0,
    orderDate: now.toISOString(),
    shippingAddress: '',
    customerId: '',
  });
  setOrderItems([]);
};

 const handleEdit = async (order: Order) => {
    setEditingOrder(order);
    setFormData({
      customerId: order.customerId,
      status: order.status,
      totalAmount: order.totalAmount,
      shippingAddress: order.shippingAddress,
    });
    
    if (order.orderItems) {
      // Fetch product details to populate name and category
      const productDetails = await Promise.all(
        order.orderItems.map(item => 
          api.getProduct(item.productId).catch(() => null)
        )
      );
      
      const localItems = order.orderItems.map((item, index) => {
        const product = productDetails[index];
        return {
          id: item.id,
          orderId: item.orderId,
          productId: item.productId,
          quantity: item.quantity,
          price: item.pricePerUnit,
          name: product?.name || 'Product not found',
          category: product?.category || 'Unknown',
          subtotal: item.subtotal,
          createdAt: item.createdAt
        };
      });
      
      setOrderItems(localItems);
    } else {
      setOrderItems([]);
    }
};

 const handleSave = async () => {
  if (!formData.customerId || !formData.status) {
    alert('Please fill in all required fields');
    return;
  }

  try {
    // Convert local OrderItem to API OrderItem format
    const apiOrderItems = orderItems.map(item => ({
      id: item.id?.startsWith('temp-') ? undefined : item.id,
      orderId: item.orderId || '',
      productId: item.productId,
      quantity: item.quantity,
      pricePerUnit: item.price,
      subtotal: item.price * item.quantity,
      createdAt: item.createdAt || new Date().toISOString()
    })) as unknown as ApiOrderItem[]; // Cast to ApiOrderItem[] to satisfy TypeScript

    if (isCreating) {
      const orderData = {
        ...formData,
        orderItems: apiOrderItems,
        orderDate: new Date().toISOString()
      };
      await api.createOrder(orderData as Omit<Order, 'id' | 'createdAt' | 'updatedAt'>);
    } else if (editingOrder) {
      const orderData = {
        ...formData,
        orderItems: apiOrderItems,
        id: editingOrder.id
      };
      await api.updateOrder(editingOrder.id, orderData);
    }
    handleCancel();
  } catch (error) {
    console.error('Error saving order:', error);
    alert('Failed to save order. Please try again.');
  }
};

  const handleDelete = async (id: string, orderNumber: string) => {
    if (!confirm(`Are you sure you want to delete order "${orderNumber}"?`)) return;

    try {
      await api.deleteOrder(id);
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Failed to delete order. Please try again.');
    }
  };

  const handleCancel = () => {
  setEditingOrder(null);
  setIsCreating(false);
  setFormData({});
  setOrderItems([]);
};


  const addProductToOrder = () => {
    const product = products.find(p => p.id === selectedProduct);
    if (product) {
      const newItem: LocalOrderItem = {
        productId: product.id,
        quantity,
        price: product.price,
        name: product.name,
        category: product.category,
        subtotal: product.price * quantity,
        id: `temp-${Date.now()}`,
        orderId: '',
        createdAt: new Date().toISOString()
      };
      setOrderItems([...orderItems, newItem]);
      updateOrderTotal([...orderItems, newItem]);
      setSelectedProduct('');
      setQuantity(1);
    }
  };

const removeOrderItem = (index: number) => {
  const newItems = [...orderItems];
  newItems.splice(index, 1);
  setOrderItems(newItems);
  updateOrderTotal(newItems);
};

const updateOrderTotal = (items: LocalOrderItem[]) => {
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  setFormData(prev => ({ ...prev, totalAmount: parseFloat(total.toFixed(2)) }));
};

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Processing': 'bg-blue-100 text-blue-800',
      'Shipped': 'bg-purple-100 text-purple-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading orders...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Manage Orders ({orders.length})
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View, create, edit, and manage customer orders
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Order</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Order #
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Customer ID
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Total
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Status
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Date
              </th>
              <th className="text-right text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className="text-sm font-medium text-blue-600">
                    {order.orderNumber}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-600 font-mono text-xs">
                    {order.customerId.substring(0, 8)}...
                  </span>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  ${order.totalAmount.toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {format(new Date(order.orderDate), 'MMM dd, yyyy')}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleEdit(order)}
                    className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-700 mr-3"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span className="text-sm">Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(order.id, order.orderNumber)}
                    className="inline-flex items-center space-x-1 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="text-sm">Delete</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {(editingOrder || isCreating) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  {isCreating ? 'Create Order' : 'Edit Order'}
                </h3>
                <button
                  onClick={handleCancel}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Number
                </label>
                <input
                  type="text"
                  value={formData.orderNumber ?? ''}
                  onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={!isCreating}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer ID
                </label>
                <input
                  type="text"
                  value={formData.customerId ?? ''}
                  onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Amount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.totalAmount ?? ''}
                    onChange={(e) => setFormData({ ...formData, totalAmount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status ?? ''}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {statusOptions.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Order Items Section */}
              <div className="space-y-4">
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium text-gray-700 mb-3">Order Items</h4>
                  
                  {/* Product Selection */}
                  <div className="flex gap-2 mb-4">
                    <select
                      value={selectedProduct}
                      onChange={(e) => setSelectedProduct(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a product</option>
                      {products.map(product => (
                        <option key={product.id} value={product.id}>
                          {product.name} - ${product.price} ({product.category})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                      className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center"
                      placeholder="Qty"
                    />
                    <button
                      onClick={addProductToOrder}
                      disabled={!selectedProduct}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      Add
                    </button>
                  </div>

                  {/* Order Items List */}
                  <div className="space-y-2 max-h-40 overflow-y-auto mb-4">
                    {orderItems.length === 0 ? (
                      <p className="text-gray-500 text-sm text-center py-2">No items added to this order</p>
                    ) : (
                      orderItems.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div>
                            <span className="font-medium">{item.name}</span>
                            <span className="text-sm text-gray-500 ml-2">({item.category})</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span>${item.price} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}</span>
                            <button
                              onClick={() => removeOrderItem(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Total */}
                  <div className="text-right font-medium border-t pt-2">
                    Order Total: ${formData.totalAmount?.toFixed(2) || '0.00'}
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Shipping Address
                </label>
                <textarea
                  value={formData.shippingAddress ?? ''}
                  onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Date
                </label>
                <input
                  type="datetime-local"
                  value={formData.orderDate ? new Date(formData.orderDate).toISOString().slice(0, 16) : ''}
                  onChange={(e) => setFormData({ ...formData, orderDate: new Date(e.target.value).toISOString() })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={handleCancel}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{isCreating ? 'Create' : 'Save Changes'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
