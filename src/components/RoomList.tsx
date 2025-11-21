import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Home, Filter } from 'lucide-react';
import { useRooms } from '../hooks/useRooms';
import { usePGs } from '../hooks/usePGs';
import { RoomForm } from './RoomForm';
import { Room } from '../types';

export function RoomList() {
  const [selectedPGId, setSelectedPGId] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterSharing, setFilterSharing] = useState<string>('all');
  const { pgs } = usePGs();
  const { rooms, loading, deleteRoom } = useRooms(selectedPGId || undefined);
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  useEffect(() => {
    if (pgs.length > 0 && !selectedPGId) {
      setSelectedPGId(pgs[0].id);
    }
  }, [pgs, selectedPGId]);

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this room? All beds will be deleted.')) {
      try {
        await deleteRoom(id);
      } catch (error) {
        alert('Error deleting room: ' + (error instanceof Error ? error.message : 'Unknown error'));
      }
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingRoom(null);
  };

  const filteredRooms = rooms.filter(room => {
    if (filterType !== 'all' && room.room_type !== filterType) return false;
    if (filterSharing !== 'all' && room.sharing_type !== parseInt(filterSharing)) return false;
    return true;
  });

  if (pgs.length === 0) {
    return (
      <div className="text-center py-12">
        <Home className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">Please add a PG first before adding rooms.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Rooms</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Room</span>
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select PG</label>
          <select
            value={selectedPGId}
            onChange={(e) => setSelectedPGId(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {pgs.map(pg => (
              <option key={pg.id} value={pg.id}>{pg.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Room Type</label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Types</option>
            <option value="AC">AC</option>
            <option value="Non-AC">Non-AC</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sharing</label>
          <select
            value={filterSharing}
            onChange={(e) => setFilterSharing(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Sharing</option>
            <option value="1">1-Sharing</option>
            <option value="2">2-Sharing</option>
            <option value="3">3-Sharing</option>
            <option value="4">4-Sharing</option>
          </select>
        </div>
      </div>

      {showForm && (
        <div className="mb-6">
          <RoomForm room={editingRoom} pgId={selectedPGId} onClose={handleCloseForm} />
        </div>
      )}

      {filteredRooms.length === 0 ? (
        <div className="text-center py-12">
          <Filter className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No rooms found matching the filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Room {room.room_number}</h3>
                  <span className={`inline-block mt-2 px-2 py-1 text-xs font-medium rounded ${
                    room.status === 'Available'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {room.status}
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(room)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(room.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-medium text-gray-900">{room.room_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sharing:</span>
                  <span className="font-medium text-gray-900">{room.sharing_type}-Sharing</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Floor:</span>
                  <span className="font-medium text-gray-900">{room.floor_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Rent/Bed:</span>
                  <span className="font-medium text-gray-900">₹{room.rent_per_bed}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
