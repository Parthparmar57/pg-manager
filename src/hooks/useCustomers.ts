import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Customer } from '../types';

export function useCustomers(bedId?: string) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('customers')
        .select(`
          *,
          bed:beds!customers_bed_id_fkey (
            id,
            bed_number,
            room_id,
            room:rooms!beds_room_id_fkey (
              id,
              room_number,
              room_type,
              floor_number,
              pg_id,
              pg:pgs!rooms_pg_id_fkey (
                id,
                name,
                address,
                city
              )
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (bedId) {
        query = query.eq('bed_id', bedId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const addCustomer = async (customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('customers')
      .insert([customer])
      .select()
      .single();

    if (error) throw error;

    await supabase
      .from('beds')
      .update({ status: 'Booked' })
      .eq('id', customer.bed_id);

    await fetchCustomers();
    return data;
  };

  const checkOutCustomer = async (id: string, bedId: string) => {
    const { error } = await supabase
      .from('customers')
      .update({ check_out_date: new Date().toISOString().split('T')[0] })
      .eq('id', id);

    if (error) throw error;

    await supabase
      .from('beds')
      .update({ status: 'Available' })
      .eq('id', bedId);

    await fetchCustomers();
  };

  const updateCustomer = async (id: string, updates: Partial<Customer>) => {
    const { error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
    await fetchCustomers();
  };

  const deleteCustomer = async (id: string, bedId: string) => {
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id);

    if (error) throw error;

    await supabase
      .from('beds')
      .update({ status: 'Available' })
      .eq('id', bedId);

    await fetchCustomers();
  };

  useEffect(() => {
    fetchCustomers();
  }, [bedId]);

  return { customers, loading, fetchCustomers, addCustomer, checkOutCustomer, updateCustomer, deleteCustomer };
}
