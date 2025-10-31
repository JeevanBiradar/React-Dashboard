import { useEffect, useState } from 'react';
import { DollarSign, ShoppingCart, Users, Package, BarChart2 } from 'lucide-react';
import { api, Order, Product, Customer } from '../lib/api';
import { useWebSocket } from '../context/WebSocketContext';
import { MetricCard } from '../components/MetricCard';
import { SalesTrendChart } from '../components/SalesTrendChart';
import { CategoryRevenueChart } from '../components/CategoryRevenueChart';
import { OrderStatusChart } from '../components/OrderStatusChart';
import { RecentOrders } from '../components/RecentOrders';
import { TopProducts } from '../components/TopProducts';
import { SearchBar } from '../components/SearchBar';
import { NotificationBell } from '../components/NotificationBell';
import { ProfileMenu } from '../components/ProfileMenu';
import { format, subDays } from 'date-fns';

interface DashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  averageOrderValue: number;
  revenueChange: string;
  ordersChange: string;
}

interface SalesTrendData {
  date: string;
  revenue: number;
  orders: number;
}

interface CategoryData {
  category: string;
  revenue: number;
  orders: number;
}

interface OrderStatusData {
  name: string;
  value: number;
}

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [salesTrend, setSalesTrend] = useState<SalesTrendData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [orderStatus, setOrderStatus] = useState<OrderStatusData[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [topProducts, setTopProducts] = useState<Product[]>([]);
  const { subscribe } = useWebSocket();
  const [productSales, setProductSales] = useState<Array<{
  id: string;
  name: string;
  category: string;
  totalSold: number;
  revenue: number;
}>>([]);

  useEffect(() => {
    fetchDashboardData();

    // Subscribe to real-time updates for all entities
    const unsubscribeProducts = subscribe('products', () => {
      console.log('Dashboard: Product change detected, refreshing...');
      fetchDashboardData();
    });

    const unsubscribeCustomers = subscribe('customers', () => {
      console.log('Dashboard: Customer change detected, refreshing...');
      fetchDashboardData();
    });

    const unsubscribeOrders = subscribe('orders', () => {
      console.log('Dashboard: Order change detected, refreshing...');
      fetchDashboardData();
    });

    return () => {
      unsubscribeProducts();
      unsubscribeCustomers();
      unsubscribeOrders();
    };
  }, [subscribe]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      console.log('Fetching dashboard data...');

      // Fetch all data in parallel
      const [dashboardData, salesData] = await Promise.all([
        api.getDashboardData(),
        api.getProductSales()
      ]);
      
      console.log('Dashboard data received:', dashboardData);
      console.log('Sales data received:', salesData);
      
      setProductSales(salesData);
      
      const orders = dashboardData.orders || [];
      const customersData = dashboardData.customers || [];
      const productsData = dashboardData.products || [];
      const orderItems = dashboardData.orderItems || [];
      
      console.log(`Orders: ${orders.length}, Customers: ${customersData.length}, Products: ${productsData.length}, Order Items: ${orderItems.length}`);

      // Store full data in state
      setCustomers(customersData);
      setProducts(productsData);

      const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount), 0);
      const totalOrders = orders.length;
      const totalCustomers = customersData.length;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      const thirtyDaysAgo = subDays(new Date(), 30);
      const recentOrdersData = orders.filter(
        order => new Date(order.orderDate) >= thirtyDaysAgo
      );

      const oldOrders = orders.filter(
        order => new Date(order.orderDate) < thirtyDaysAgo
      );

      const oldRevenue = oldOrders.reduce((sum, order) => sum + Number(order.totalAmount), 0);
      const recentRevenue = recentOrdersData.reduce((sum, order) => sum + Number(order.totalAmount), 0);

      const revenueChange = oldRevenue > 0
        ? ((recentRevenue - oldRevenue) / oldRevenue * 100).toFixed(1)
        : '0.0';

      const ordersChange = oldOrders.length > 0
        ? ((recentOrdersData.length - oldOrders.length) / oldOrders.length * 100).toFixed(1)
        : '0.0';

      setMetrics({
        totalRevenue,
        totalOrders,
        totalCustomers,
        averageOrderValue,
        revenueChange: `${Number(revenueChange) >= 0 ? '+' : ''}${revenueChange}%`,
        ordersChange: `${Number(ordersChange) >= 0 ? '+' : ''}${ordersChange}%`
      });

      const last30Days = Array.from({ length: 30 }, (_, i) => {
        const date = subDays(new Date(), 29 - i);
        const dayOrders = orders.filter(
          order => format(new Date(order.orderDate), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        );
        return {
          date: format(date, 'yyyy-MM-dd'),
          revenue: dayOrders.reduce((sum, order) => sum + Number(order.totalAmount), 0),
          orders: dayOrders.length
        };
      });
      setSalesTrend(last30Days);

      // Calculate REAL category revenue from actual order items
      console.log('Order Items:', orderItems.length);
      console.log('Products:', productsData.length);
      
      const categoryMap = new Map<string, { revenue: number; orderCount: number }>();
      
      orderItems.forEach(item => {
        // Find the product to get its category
       const product = productsData.find(p => p.id === item.productId);
  if (product) {
    // Normalize category name
    const category = product.category.trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
      
    if (!categoryMap.has(category)) {
      categoryMap.set(category, { revenue: 0, orderCount: 0 });
    }
    const categoryStats = categoryMap.get(category)!;
    categoryStats.revenue += Number(item.subtotal);
    categoryStats.orderCount += 1;
  }
});

const categoryDataArray = Array.from(categoryMap.entries())
  .map(([category, stats]) => ({
    category,
    revenue: stats.revenue,
    orders: stats.orderCount
  }))
  .sort((a, b) => b.revenue - a.revenue); // Sort by revenue descending

setCategoryData(categoryDataArray);
      

      const statusMap = new Map<string, number>();
      orders.forEach(order => {
        statusMap.set(order.status, (statusMap.get(order.status) || 0) + 1);
      });

      const orderStatusArray = Array.from(statusMap.entries()).map(([name, value]) => ({
        name,
        value
      }));
      setOrderStatus(orderStatusArray);

      const sortedOrders = [...orders].sort(
        (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
      );
      setRecentOrders(sortedOrders.slice(0, 8));

      const sortedProducts = [...productsData].sort((a, b) => a.stockLevel - b.stockLevel);
      setTopProducts(sortedProducts.slice(0, 8));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Left - Title */}
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-gray-900">E-Commerce Dashboard</h1>
              <p className="text-xs text-gray-500 mt-0.5">Monitor your business performance</p>
            </div>

            {/* Center - Search Bar */}
            <div className="flex-1 max-w-2xl">
              <SearchBar products={products} customers={customers} />
            </div>

            {/* Right - Notifications and Profile */}
            <div className="flex items-center space-x-2">
              <NotificationBell />
              <ProfileMenu />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Revenue"
            value={`$${metrics?.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            change={metrics?.revenueChange}
            trend={metrics?.revenueChange.startsWith('+') ? 'up' : 'down'}
            icon={DollarSign}
            color="orange"
          />
          <MetricCard
            title="Total Orders"
            value={metrics?.totalOrders || 0}
            change={metrics?.ordersChange}
            trend={metrics?.ordersChange.startsWith('+') ? 'up' : 'down'}
            icon={ShoppingCart}
            color="blue"
          />
          <MetricCard
            title="Total Customers"
            value={metrics?.totalCustomers || 0}
            change="+5.7%"
            trend="up"
            icon={Users}
            color="green"
          />
          <MetricCard
            title="Avg Order Value"
            value={`$${metrics?.averageOrderValue.toFixed(2)}`}
            change="+3.2%"
            trend="up"
            icon={Package}
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <SalesTrendChart data={salesTrend} />
          </div>
          <div>
            <OrderStatusChart data={orderStatus} />
          </div>
        </div>

  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 gap-y-4 mb-6 items-stretch min-h-[540px]">
      {/* Revenue by Category + Product Performance vertically stacked */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full justify-between">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900 flex items-center">
            <BarChart2 className="w-4 h-4 mr-2 text-indigo-600" />
            Revenue by Category
          </h3>
        </div>
        <div className="p-2">
          <CategoryRevenueChart data={categoryData} />
        </div>
        {/* Product Performance section below chart */}
        <div className="border-t border-gray-100">
            <div className="p-6 border-b border-gray-100 flex flex-col flex-1 justify-between">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <BarChart2 className="w-5 h-5 mr-2 text-indigo-600" />
                Product Performance
              </h2>
              <div className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                Last 30 days
              </div>
            </div>
          </div>
            <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-gray-100 flex-1">
            {/* Top Performers */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-medium text-gray-900 flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Top Performers
                </h3>
                <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-full">
                  Best Sellers
                </span>
              </div>
              <div className="space-y-3">
                {productSales.slice(0, 5).map((product, index) => {
                  const maxSales = Math.max(...productSales.map(p => p.totalSold), 1);
                  const widthPercentage = (product.totalSold / maxSales) * 100;
                  return (
                    <div key={product.id} className="group">
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex items-center">
                          <span className="w-5 h-5 flex items-center justify-center bg-gray-100 text-gray-600 text-xs font-medium rounded-full mr-3">
                            {index + 1}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">
                              {product.name}
                            </p>
                            <p className="text-xs text-gray-500">{product.category}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-900">{product.totalSold} sold</p>
                          <p className="text-xs font-medium text-green-600">${product.revenue.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div 
                          className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-700"
                          style={{ width: `${widthPercentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Low Performers */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-medium text-gray-900 flex items-center">
                  <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                  Needs Attention
                </h3>
                <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-1 rounded-full">
                  Low Performance
                </span>
              </div>
              <div className="space-y-3">
                {[...productSales].sort((a, b) => a.totalSold - b.totalSold).slice(0, 5).map((product, index) => {
                  const minSales = Math.min(...productSales.map(p => p.totalSold));
                  const maxSales = Math.max(...productSales.map(p => p.totalSold), 1);
                  const widthPercentage = ((product.totalSold - minSales) / (maxSales - minSales)) * 100 || 10;
                  return (
                    <div key={product.id} className="group">
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex items-center">
                          <span className="w-5 h-5 flex items-center justify-center bg-gray-100 text-gray-600 text-xs font-medium rounded-full mr-3">
                            {index + 1}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">
                              {product.name}
                            </p>
                            <p className="text-xs text-gray-500">{product.category}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-900">{product.totalSold} sold</p>
                          <p className="text-xs font-medium text-amber-600">${product.revenue.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div 
                          className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-700"
                          style={{ width: `${widthPercentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="px-6 py-2 bg-gray-50 text-center border-t border-gray-100 flex flex-col md:flex-row md:justify-between gap-2">
            <p className="text-xs text-gray-500">
              Showing {productSales.length} products • Updated {new Date().toLocaleTimeString()}
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-end">
              <span className="text-xs text-gray-700 font-semibold">Total Revenue: ${metrics?.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              <span className="text-xs text-gray-700 font-semibold">Avg Order Value: ${metrics?.averageOrderValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              <a href="#" className="text-xs text-indigo-600 hover:underline font-semibold">View All Products</a>
            </div>
          </div>
        </div>
      </div>
      {/* Top Products (right column) */}
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-full">
        <TopProducts products={topProducts} />
      </div>
    </div>


{/* Recent Orders */}
<div className="mt-8">
  <RecentOrders orders={recentOrders} />
</div>
      </main>
    </div>
  );
}
