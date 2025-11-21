import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Room } from '../types';

export function useRooms(pgId?: string) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('rooms')
        .select('*')
        .order('floor_number', { ascending: true });

      if (pgId) {
        query = query.eq('pg_id', pgId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const addRoom = async (room: Omit<Room, 'id' | 'created_at' | 'updated_at' | 'status'>) => {
    const { data, error } = await supabase
      .from('rooms')
      .insert([{ ...room, status: 'Available' }])
      .select()
      .single();

    if (error) throw error;
    await fetchRooms();
    return data;
  };

  const updateRoom = async (id: string, updates: Partial<Room>) => {
    const { error } = await supabase
      .from('rooms')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
    await fetchRooms();
  };

  const deleteRoom = async (id: string) => {
    const { error } = await supabase
      .from('rooms')
      .delete()
      .eq('id', id);

    if (error) throw error;
    await fetchRooms();
  };

  useEffect(() => {
    fetchRooms();
  }, [pgId]);

  return { rooms, loading, fetchRooms, addRoom, updateRoom, deleteRoom };
}
