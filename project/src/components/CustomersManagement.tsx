import { useEffect, useState } from 'react';
import { Edit2, Trash2, X, Save, Plus, Mail, Phone } from 'lucide-react';
import { api, Customer } from '../lib/api';
import { useWebSocket } from '../context/WebSocketContext';

export function CustomersManagement() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  interface CustomerFormData extends Omit<Partial<Customer>, 'totalOrders' | 'lifetimeValue'> {
    totalOrders?: string | number;
    lifetimeValue?: string | number;
  }
  
  const [formData, setFormData] = useState<CustomerFormData>({});
  const { subscribe } = useWebSocket();

  useEffect(() => {
    fetchCustomers();

    // Subscribe to real-time updates
    const unsubscribe = subscribe('customers', (event) => {
      console.log('Customer update received:', event);
      fetchCustomers(); // Refetch data on any change
    });

    return () => {
      unsubscribe();
    };
  }, [subscribe]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await api.getCustomers();
      setCustomers(data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setIsCreating(true);
    setFormData({
      totalOrders: '',
      lifetimeValue: '',
      registrationDate: new Date().toISOString().split('T')[0],
    });
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone,
      lifetimeValue: customer.lifetimeValue,
      totalOrders: customer.totalOrders,
    });
  };

  const handleSave = async () => {
    try {
      // Convert string values to numbers before saving
      const customerData = {
        ...formData,
        totalOrders: formData.totalOrders ? Number(formData.totalOrders) : 0,
        lifetimeValue: formData.lifetimeValue ? Number(formData.lifetimeValue) : 0,
      };
      
      if (isCreating) {
        await api.createCustomer(customerData as Omit<Customer, 'id' | 'createdAt'>);
      } else if (editingCustomer) {
        await api.updateCustomer(editingCustomer.id, customerData);
      }
      handleCancel();
    } catch (error) {
      console.error('Error saving customer:', error);
      alert('Failed to save customer. Please try again.');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      await api.deleteCustomer(id);
    } catch (error) {
      console.error('Error deleting customer:', error);
      alert('Failed to delete customer. Please try again.');
    }
  };

  const handleCancel = () => {
    setEditingCustomer(null);
    setIsCreating(false);
    setFormData({});
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading customers...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Manage Customers ({customers.length})
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View, create, edit, and manage customer information
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Customer</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Name
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Email
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Phone
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Total Orders
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Lifetime Value
              </th>
              <th className="text-right text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {customers.map((customer) => (
              <tr key={customer.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className="text-sm font-medium text-gray-900">
                    {customer.firstName} {customer.lastName}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center space-x-1 text-sm text-gray-600">
                    <Mail className="w-3 h-3" />
                    <span>{customer.email}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center space-x-1 text-sm text-gray-600">
                    <Phone className="w-3 h-3" />
                    <span>{customer.phone || 'N/A'}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-900">{customer.totalOrders}</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  ${customer.lifetimeValue.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleEdit(customer)}
                    className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-700 mr-3"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span className="text-sm">Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(customer.id, `${customer.firstName} ${customer.lastName}`)}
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
      {(editingCustomer || isCreating) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  {isCreating ? 'Create Customer' : 'Edit Customer'}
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={formData.firstName ?? ''}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={formData.lastName ?? ''}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email ?? ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={formData.phone ?? ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Orders
                  </label>
                  <input
                    type="number"
                    value={formData.totalOrders ?? ''}
                    onChange={(e) => setFormData({ ...formData, totalOrders: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lifetime Value ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.lifetimeValue ?? ''}
                    onChange={(e) => setFormData({ ...formData, lifetimeValue: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {isCreating && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Registration Date
                  </label>
                  <input
                    type="date"
                    value={formData.registrationDate ?? ''}
                    onChange={(e) => setFormData({ ...formData, registrationDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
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
