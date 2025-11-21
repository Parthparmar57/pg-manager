import { Building2, Home, Bed, CheckCircle, XCircle, Users } from 'lucide-react';
import { useDashboard } from '../hooks/useDashboard';

export function Dashboard() {
  const { stats, loading } = useDashboard();

  const cards = [
    { title: 'Total PGs', value: stats.totalPGs, icon: Building2, color: 'bg-blue-500' },
    { title: 'Total Rooms', value: stats.totalRooms, icon: Home, color: 'bg-green-500' },
    { title: 'Total Beds', value: stats.totalBeds, icon: Bed, color: 'bg-purple-500' },
    { title: 'Booked Beds', value: stats.bookedBeds, icon: CheckCircle, color: 'bg-orange-500' },
    { title: 'Available Beds', value: stats.availableBeds, icon: XCircle, color: 'bg-teal-500' },
    { title: 'Active Customers', value: stats.totalCustomers, icon: Users, color: 'bg-pink-500' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                </div>
                <div className={`${card.color} p-4 rounded-full`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-blue-900 mb-2">Quick Stats</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-blue-700">Occupancy Rate:</span>
            <span className="ml-2 font-semibold text-blue-900">
              {stats.totalBeds > 0
                ? `${((stats.bookedBeds / stats.totalBeds) * 100).toFixed(1)}%`
                : '0%'}
            </span>
          </div>
          <div>
            <span className="text-blue-700">Average Rooms per PG:</span>
            <span className="ml-2 font-semibold text-blue-900">
              {stats.totalPGs > 0
                ? (stats.totalRooms / stats.totalPGs).toFixed(1)
                : '0'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
