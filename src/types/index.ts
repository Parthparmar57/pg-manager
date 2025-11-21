export interface PG {
  id: string;
  name: string;
  owner_name: string;
  address: string;
  landmark: string;
  city: string;
  photos: string[];
  total_floors: number;
  total_rooms: number;
  created_at: string;
  updated_at: string;
}

export interface Room {
  id: string;
  pg_id: string;
  room_number: string;
  room_type: 'AC' | 'Non-AC';
  sharing_type: number;
  rent_per_bed: number;
  floor_number: number;
  status: 'Available' | 'Full';
  created_at: string;
  updated_at: string;
}

export interface Bed {
  id: string;
  room_id: string;
  bed_number: number;
  status: 'Available' | 'Booked';
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  bed_id: string;
  full_name: string;
  mobile_number: string;
  emergency_contact: string;
  aadhar_number: string;
  check_in_date: string;
  check_out_date: string | null;
  permanent_address: string;
  notes: string | null;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
  bed?: Bed & {
    room?: Room & {
      pg?: PG;
    };
  };
}

export interface DashboardStats {
  totalPGs: number;
  totalRooms: number;
  totalBeds: number;
  bookedBeds: number;
  availableBeds: number;
  totalCustomers: number;
}
