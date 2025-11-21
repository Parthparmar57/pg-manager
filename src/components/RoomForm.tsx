import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useRooms } from '../hooks/useRooms';
import { Room } from '../types';

interface RoomFormProps {
  room: Room | null;
  pgId: string;
  onClose: () => void;
}

export function RoomForm({ room, pgId, onClose }: RoomFormProps) {
  const { addRoom, updateRoom } = useRooms(pgId);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    pg_id: pgId,
    room_number: '',
    room_type: 'Non-AC' as 'AC' | 'Non-AC',
    sharing_type: 1,
    rent_per_bed: 0,
    floor_number: 1,
  });

  useEffect(() => {
    if (room) {
      setFormData({
        pg_id: room.pg_id,
        room_number: room.room_number,
        room_type: room.room_type,
        sharing_type: room.sharing_type,
        rent_per_bed: room.rent_per_bed,
        floor_number: room.floor_number,
      });
    }
  }, [room]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (room) {
        await updateRoom(room.id, formData);
      } else {
        await addRoom(formData);
      }
      onClose();
    } catch (error) {
      alert('Error saving room: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          {room ? 'Edit Room' : 'Add New Room'}
        </h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Room Number *
            </label>
            <input
              type="text"
              required
              value={formData.room_number}
              onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., 101"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Room Type *
            </label>
            <select
              value={formData.room_type}
              onChange={(e) => setFormData({ ...formData, room_type: e.target.value as 'AC' | 'Non-AC' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Non-AC">Non-AC</option>
              <option value="AC">AC</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sharing Type *
            </label>
            <select
              value={formData.sharing_type}
              onChange={(e) => setFormData({ ...formData, sharing_type: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="1">1-Sharing</option>
              <option value="2">2-Sharing</option>
              <option value="3">3-Sharing</option>
              <option value="4">4-Sharing</option>
              <option value="5">5-Sharing</option>
              <option value="6">6-Sharing</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Floor Number *
            </label>
            <input
              type="number"
              required
              min="1"
              value={formData.floor_number}
              onChange={(e) => setFormData({ ...formData, floor_number: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rent per Bed (₹) *
            </label>
            <input
              type="number"
              required
              min="0"
              value={formData.rent_per_bed}
              onChange={(e) => setFormData({ ...formData, rent_per_bed: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 border border-gray-300 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving...' : room ? 'Update Room' : 'Add Room'}
          </button>
        </div>
      </form>
    </div>
  );
}
