import { useState } from 'react';
import { Plus, Edit2, Trash2, MapPin, Building2 } from 'lucide-react';
import { usePGs } from '../hooks/usePGs';
import { PGForm } from './PGForm';
import { PG } from '../types';

export function PGList() {
  const { pgs, loading, deletePG } = usePGs();
  const [showForm, setShowForm] = useState(false);
  const [editingPG, setEditingPG] = useState<PG | null>(null);

  const handleEdit = (pg: PG) => {
    setEditingPG(pg);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this PG? All rooms and beds will be deleted.')) {
      try {
        await deletePG(id);
      } catch (error) {
        alert('Error deleting PG: ' + (error instanceof Error ? error.message : 'Unknown error'));
      }
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingPG(null);
  };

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
        <h1 className="text-3xl font-bold text-gray-900">PG Properties</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add PG</span>
        </button>
      </div>

      {showForm && (
        <div className="mb-6">
          <PGForm pg={editingPG} onClose={handleCloseForm} />
        </div>
      )}

      {pgs.length === 0 ? (
        <div className="text-center py-12">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No PGs found. Add your first PG to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pgs.map((pg) => (
            <div
              key={pg.id}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">{pg.name}</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(pg)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(pg.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <p className="font-medium text-gray-700">Owner: {pg.owner_name}</p>
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <p>{pg.address}</p>
                      <p>{pg.landmark}, {pg.city}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Floors:</span>
                    <span className="ml-2 font-semibold text-gray-900">{pg.total_floors}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Rooms:</span>
                    <span className="ml-2 font-semibold text-gray-900">{pg.total_rooms}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
