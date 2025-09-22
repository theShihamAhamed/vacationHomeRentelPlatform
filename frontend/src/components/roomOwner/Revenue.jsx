import React, { useState } from 'react';
import { TrendingUp, DollarSign, Calendar, BarChart3, PieChart, Download } from 'lucide-react';

const Revenue = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  const revenueData = {
    month: {
      total: 24580,
      growth: 12,
      bookings: 28,
      avgBookingValue: 878
    },
    quarter: {
      total: 68420,
      growth: 18,
      bookings: 84,
      avgBookingValue: 814
    },
    year: {
      total: 245600,
      growth: 25,
      bookings: 312,
      avgBookingValue: 787
    }
  };

  const propertyRevenue = [
    { name: 'Sunset Villa', revenue: 8450, bookings: 9, percentage: 34 },
    { name: 'Ocean View Apartment', revenue: 6720, bookings: 12, percentage: 27 },
    { name: 'Mountain Cabin', revenue: 5890, bookings: 8, percentage: 24 },
    { name: 'Downtown Loft', revenue: 3520, bookings: 6, percentage: 15 }
  ];

  const monthlyTrends = [
    { month: 'Aug', revenue: 18200 },
    { month: 'Sep', revenue: 21500 },
    { month: 'Oct', revenue: 19800 },
    { month: 'Nov', revenue: 22100 },
    { month: 'Dec', revenue: 24580 }
  ];

  const currentData = revenueData[selectedPeriod];

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Revenue Analytics</h1>
        <div className="flex items-center space-x-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900">Total Revenue</h3>
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-green-600">${currentData.total.toLocaleString()}</p>
          <p className="text-sm text-green-600 mt-1">+{currentData.growth}% from last period</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900">Total Bookings</h3>
            <Calendar className="w-6 h-6 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-blue-600">{currentData.bookings}</p>
          <p className="text-sm text-blue-600 mt-1">Completed bookings</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900">Avg Booking Value</h3>
            <TrendingUp className="w-6 h-6 text-purple-600" />
          </div>
          <p className="text-3xl font-bold text-purple-600">${currentData.avgBookingValue}</p>
          <p className="text-sm text-purple-600 mt-1">Per booking average</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900">Occupancy Rate</h3>
            <BarChart3 className="w-6 h-6 text-orange-600" />
          </div>
          <p className="text-3xl font-bold text-orange-600">78%</p>
          <p className="text-sm text-orange-600 mt-1">Average across properties</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Revenue Trend */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            Revenue Trend
          </h3>
          <div className="space-y-4">
            {monthlyTrends.map((item, index) => (
              <div key={item.month} className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">{item.month}</span>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(item.revenue / Math.max(...monthlyTrends.map(m => m.revenue))) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-gray-900 font-semibold w-20 text-right">
                    ${item.revenue.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Property Performance */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <PieChart className="w-5 h-5 mr-2" />
            Property Performance
          </h3>
          <div className="space-y-4">
            {propertyRevenue.map((property, index) => (
              <div key={property.name} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-900 font-medium">{property.name}</span>
                  <span className="text-gray-600 text-sm">{property.percentage}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex-1 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        index === 0 ? 'bg-blue-600' :
                        index === 1 ? 'bg-green-600' :
                        index === 2 ? 'bg-purple-600' : 'bg-orange-600'
                      }`}
                      style={{ width: `${property.percentage}%` }}
                    ></div>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-900 font-semibold">${property.revenue.toLocaleString()}</div>
                    <div className="text-gray-500 text-xs">{property.bookings} bookings</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">Recent Transactions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Date</th>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Property</th>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Guest</th>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Amount</th>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="py-4 px-6 text-gray-900">Jan 14, 2024</td>
                <td className="py-4 px-6 text-gray-900">Sunset Villa</td>
                <td className="py-4 px-6 text-gray-600">Sarah Johnson</td>
                <td className="py-4 px-6 font-semibold text-green-600">$1,350</td>
                <td className="py-4 px-6">
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                    Completed
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-4 px-6 text-gray-900">Jan 12, 2024</td>
                <td className="py-4 px-6 text-gray-900">Ocean View Apartment</td>
                <td className="py-4 px-6 text-gray-600">Michael Chen</td>
                <td className="py-4 px-6 font-semibold text-green-600">$1,400</td>
                <td className="py-4 px-6">
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                    Completed
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-4 px-6 text-gray-900">Jan 10, 2024</td>
                <td className="py-4 px-6 text-gray-900">Mountain Cabin</td>
                <td className="py-4 px-6 text-gray-600">Emily Rodriguez</td>
                <td className="py-4 px-6 font-semibold text-yellow-600">$1,280</td>
                <td className="py-4 px-6">
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                    Pending
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Revenue;