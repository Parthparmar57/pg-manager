import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Bed } from '../types';

export function useBeds(roomId?: string) {
  const [beds, setBeds] = useState<Bed[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBeds = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('beds')
        .select('*')
        .order('bed_number', { ascending: true });

      if (roomId) {
        query = query.eq('room_id', roomId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setBeds(data || []);
    } catch (error) {
      console.error('Error fetching beds:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateBedStatus = async (id: string, status: 'Available' | 'Booked') => {
    const { error } = await supabase
      .from('beds')
      .update({ status })
      .eq('id', id);

    if (error) throw error;
    await fetchBeds();
  };

  useEffect(() => {
    if (roomId) {
      fetchBeds();
    }
  }, [roomId]);

  return { beds, loading, fetchBeds, updateBedStatus };
}
