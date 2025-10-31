import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface CategoryRevenueChartProps {
  data: Array<{ category: string; revenue: number; orders: number }>;
}

export function CategoryRevenueChart({ data }: CategoryRevenueChartProps) {
  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart 
          data={data}
          margin={{
            top: 0,
            right: 5,
            left: 0,
            bottom: 0,
          }}
          barSize={28}
          barGap={4}
          barCategoryGap={12}
        >
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="#f3f4f6" 
            vertical={false}
          />
          
          <XAxis
            dataKey="category"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 500 }}
            tickMargin={6}
            height={36}
            interval={0}
          />
          
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6b7280', fontSize: 10 }}
            tickFormatter={(value) => `$${value}`}
            width={45}
            domain={[0, 'dataMax * 1.1']}
          />
          
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
              padding: '6px 10px',
              fontSize: '12px',
              fontWeight: 500
            }}
            formatter={(value: number) => [`$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Revenue']}
            labelFormatter={(label) => `Category: ${label}`}
          />
          
          <Bar 
            dataKey="revenue" 
            fill="#8b5cf6"
            radius={[4, 4, 0, 0]}
            animationDuration={800}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
