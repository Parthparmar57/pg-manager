import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { PG } from '../types';

export function usePGs() {
  const [pgs, setPGs] = useState<PG[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPGs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pgs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPGs(data || []);
    } catch (error) {
      console.error('Error fetching PGs:', error);
    } finally {
      setLoading(false);
    }
  };

  const addPG = async (pg: Omit<PG, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('pgs')
      .insert([pg])
      .select()
      .single();

    if (error) throw error;
    await fetchPGs();
    return data;
  };

  const updatePG = async (id: string, updates: Partial<PG>) => {
    const { error } = await supabase
      .from('pgs')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
    await fetchPGs();
  };

  const deletePG = async (id: string) => {
    const { error } = await supabase
      .from('pgs')
      .delete()
      .eq('id', id);

    if (error) throw error;
    await fetchPGs();
  };

  useEffect(() => {
    fetchPGs();
  }, []);

  return { pgs, loading, fetchPGs, addPG, updatePG, deletePG };
}
