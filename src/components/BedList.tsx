import { useState, useEffect } from 'react';
import { Bed as BedIcon, User } from 'lucide-react';
import { useBeds } from '../hooks/useBeds';
import { useRooms } from '../hooks/useRooms';
import { usePGs } from '../hooks/usePGs';
import { useCustomers } from '../hooks/useCustomers';

export function BedList() {
  const [selectedPGId, setSelectedPGId] = useState<string>('');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const { pgs } = usePGs();
  const { rooms } = useRooms(selectedPGId || undefined);
  const { beds, loading } = useBeds(selectedRoomId || undefined);
  const { customers } = useCustomers();

  useEffect(() => {
    if (pgs.length > 0 && !selectedPGId) {
      setSelectedPGId(pgs[0].id);
    }
  }, [pgs, selectedPGId]);

  useEffect(() => {
    if (rooms.length > 0 && !selectedRoomId) {
      setSelectedRoomId(rooms[0].id);
    }
  }, [rooms, selectedRoomId]);

  const getBedCustomer = (bedId: string) => {
    return customers.find(c => c.bed_id === bedId && !c.check_out_date);
  };

  if (pgs.length === 0) {
    return (
      <div className="text-center py-12">
        <BedIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">Please add a PG and rooms first.</p>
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
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Beds</h1>

      <div className="mb-6 flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select PG</label>
          <select
            value={selectedPGId}
            onChange={(e) => {
              setSelectedPGId(e.target.value);
              setSelectedRoomId('');
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {pgs.map(pg => (
              <option key={pg.id} value={pg.id}>{pg.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Room</label>
          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {rooms.map(room => (
              <option key={room.id} value={room.id}>
                Room {room.room_number} ({room.room_type})
              </option>
            ))}
          </select>
        </div>
      </div>

      {beds.length === 0 ? (
        <div className="text-center py-12">
          <BedIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No beds found for this room.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {beds.map((bed) => {
            const customer = getBedCustomer(bed.id);
            return (
              <div
                key={bed.id}
                className={`border-2 rounded-xl p-6 text-center transition-all ${
                  bed.status === 'Available'
                    ? 'border-green-300 bg-green-50'
                    : 'border-orange-300 bg-orange-50'
                }`}
              >
                <div className="flex justify-center mb-3">
                  <div className={`p-3 rounded-full ${
                    bed.status === 'Available' ? 'bg-green-200' : 'bg-orange-200'
                  }`}>
                    <BedIcon className={`w-8 h-8 ${
                      bed.status === 'Available' ? 'text-green-700' : 'text-orange-700'
                    }`} />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Bed {bed.bed_number}
                </h3>
                <span className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${
                  bed.status === 'Available'
                    ? 'bg-green-200 text-green-800'
                    : 'bg-orange-200 text-orange-800'
                }`}>
                  {bed.status}
                </span>
                {customer && (
                  <div className="mt-3 pt-3 border-t border-gray-300">
                    <div className="flex items-center justify-center space-x-2 text-sm text-gray-700">
                      <User className="w-4 h-4" />
                      <span className="font-medium">{customer.full_name}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
