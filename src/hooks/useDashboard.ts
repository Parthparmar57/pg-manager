import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { DashboardStats } from '../types';

export function useDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalPGs: 0,
    totalRooms: 0,
    totalBeds: 0,
    bookedBeds: 0,
    availableBeds: 0,
    totalCustomers: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);

      const [pgsResult, roomsResult, bedsResult, customersResult] = await Promise.all([
        supabase.from('pgs').select('id', { count: 'exact', head: true }),
        supabase.from('rooms').select('id', { count: 'exact', head: true }),
        supabase.from('beds').select('status', { count: 'exact' }),
        supabase.from('customers').select('id', { count: 'exact', head: true }).is('check_out_date', null),
      ]);

      const totalBeds = bedsResult.data?.length || 0;
      const bookedBeds = bedsResult.data?.filter(bed => bed.status === 'Booked').length || 0;

      setStats({
        totalPGs: pgsResult.count || 0,
        totalRooms: roomsResult.count || 0,
        totalBeds,
        bookedBeds,
        availableBeds: totalBeds - bookedBeds,
        totalCustomers: customersResult.count || 0,
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return { stats, loading, refresh: fetchStats };
}
