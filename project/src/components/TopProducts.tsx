import { Product } from '../lib/api';
import { AlertTriangle, BarChart2, TrendingUp, TrendingDown, Package } from 'lucide-react';

interface TopProductsProps {
  products: Product[];
}

const getStockStatus = (stockLevel: number, threshold = 10) => {
  if (stockLevel === 0) return { color: 'bg-red-500', text: 'Out of Stock' };
  if (stockLevel < threshold) return { color: 'bg-amber-500', text: 'Low Stock' };
  return { color: 'bg-emerald-500', text: 'In Stock' };
};

export function TopProducts({ products }: TopProductsProps) {
  // Sort products by stock level (lowest first)
  const sortedProducts = [...products].sort((a, b) => a.stockLevel - b.stockLevel);
  
  // Calculate total stock value
  const totalStockValue = products.reduce((sum, product) => sum + (product.price * product.stockLevel), 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Package className="w-5 h-5 mr-2 text-blue-600" />
              Inventory Overview
            </h3>
            <p className="text-sm text-gray-500 mt-1">Track your product inventory status</p>
          </div>
          <div className="bg-blue-50 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
            {products.length} Products
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{products.length}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <BarChart2 className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Low Stock Items</p>
                <p className="text-2xl font-bold text-amber-600">
                  {products.filter(p => p.stockLevel < 10).length}
                </p>
              </div>
              <div className="p-2 bg-amber-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Total Stock Value</p>
                <p className="text-2xl font-bold text-emerald-600">
                  ${totalStockValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="p-2 bg-emerald-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>

        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <span>Product Status</span>
          <span className="ml-2 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
            Sorted by stock level
          </span>
        </h4>
      </div>

      <div className="border-t border-gray-100">
        {sortedProducts.map((product) => {
          const stockStatus = getStockStatus(product.stockLevel);
          const stockPercentage = Math.min(100, (product.stockLevel / 100) * 100); // Assuming 100 as max for percentage
          
          return (
            <div key={product.id} className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
              <div className="flex items-start space-x-4">
                <div className="w-14 h-14 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                      <span className="text-xs font-medium text-gray-500">No Image</span>
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 truncate">{product.name}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">{product.category}</p>
                    </div>
                    <div className="text-right ml-2">
                      <p className="text-sm font-semibold text-gray-900">
                        ${product.price.toFixed(2)}
                      </p>
                      <div className="flex items-center justify-end space-x-1">
                        <span className={`inline-block w-2 h-2 rounded-full ${stockStatus.color}`}></span>
                        <span className="text-xs font-medium text-gray-500">
                          {stockStatus.text}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Stock Level</span>
                      <span className="font-medium">{product.stockLevel} units</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${stockStatus.color} transition-all duration-500`}
                        style={{ width: `${stockPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
