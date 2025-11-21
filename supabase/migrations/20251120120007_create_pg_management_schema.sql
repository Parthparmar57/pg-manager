/*
  # PG Management System Database Schema

  ## Overview
  Complete database schema for managing Paying Guest (PG) accommodations with rooms, beds, and customer bookings.

  ## Tables Created

  1. **pgs** - Stores PG property information
     - id (uuid, primary key)
     - name (text) - PG name
     - owner_name (text) - Owner's name
     - address (text) - Street address
     - landmark (text) - Nearby landmark
     - city (text) - City name
     - photos (text[]) - Array of photo URLs
     - total_floors (integer) - Number of floors
     - total_rooms (integer) - Total room count
     - created_at (timestamptz) - Creation timestamp
     - updated_at (timestamptz) - Last update timestamp

  2. **rooms** - Stores room information for each PG
     - id (uuid, primary key)
     - pg_id (uuid, foreign key) - References pgs table
     - room_number (text) - Room identifier
     - room_type (text) - 'AC' or 'Non-AC'
     - sharing_type (integer) - Number of beds (1,2,3,4, etc.)
     - rent_per_bed (decimal) - Monthly rent per bed
     - floor_number (integer) - Floor location
     - status (text) - 'Available' or 'Full'
     - created_at (timestamptz)
     - updated_at (timestamptz)

  3. **beds** - Stores individual bed information
     - id (uuid, primary key)
     - room_id (uuid, foreign key) - References rooms table
     - bed_number (integer) - Bed number within room
     - status (text) - 'Available' or 'Booked'
     - created_at (timestamptz)
     - updated_at (timestamptz)

  4. **customers** - Stores tenant/customer information
     - id (uuid, primary key)
     - bed_id (uuid, foreign key) - References beds table
     - full_name (text) - Customer full name
     - mobile_number (text) - Contact number
     - emergency_contact (text) - Emergency contact number
     - aadhar_number (text) - Aadhar card number
     - check_in_date (date) - Move-in date
     - check_out_date (date, nullable) - Move-out date
     - permanent_address (text) - Home address
     - notes (text, nullable) - Additional notes
     - photo_url (text, nullable) - Customer photo
     - created_at (timestamptz)
     - updated_at (timestamptz)

  5. **admin_users** - Stores admin login credentials
     - id (uuid, primary key)
     - email (text, unique) - Admin email
     - full_name (text) - Admin name
     - created_at (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Policies restrict access to authenticated users only
  - Admin users can perform all CRUD operations

  ## Indexes
  - Foreign key indexes for optimal join performance
  - Status indexes for filtering queries
*/

-- Create pgs table
CREATE TABLE IF NOT EXISTS pgs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  owner_name text NOT NULL,
  address text NOT NULL,
  landmark text NOT NULL,
  city text NOT NULL,
  photos text[] DEFAULT '{}',
  total_floors integer NOT NULL DEFAULT 1,
  total_rooms integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pg_id uuid NOT NULL REFERENCES pgs(id) ON DELETE CASCADE,
  room_number text NOT NULL,
  room_type text NOT NULL CHECK (room_type IN ('AC', 'Non-AC')),
  sharing_type integer NOT NULL CHECK (sharing_type > 0),
  rent_per_bed decimal(10,2) NOT NULL CHECK (rent_per_bed >= 0),
  floor_number integer NOT NULL CHECK (floor_number > 0),
  status text NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Full')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(pg_id, room_number)
);

-- Create beds table
CREATE TABLE IF NOT EXISTS beds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  bed_number integer NOT NULL CHECK (bed_number > 0),
  status text NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Booked')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(room_id, bed_number)
);

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bed_id uuid NOT NULL REFERENCES beds(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  mobile_number text NOT NULL,
  emergency_contact text NOT NULL,
  aadhar_number text NOT NULL,
  check_in_date date NOT NULL DEFAULT CURRENT_DATE,
  check_out_date date,
  permanent_address text NOT NULL,
  notes text,
  photo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_rooms_pg_id ON rooms(pg_id);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_beds_room_id ON beds(room_id);
CREATE INDEX IF NOT EXISTS idx_beds_status ON beds(status);
CREATE INDEX IF NOT EXISTS idx_customers_bed_id ON customers(bed_id);
CREATE INDEX IF NOT EXISTS idx_customers_check_out ON customers(check_out_date);

-- Enable Row Level Security
ALTER TABLE pgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for pgs table
CREATE POLICY "Authenticated users can view all PGs"
  ON pgs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert PGs"
  ON pgs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update PGs"
  ON pgs FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete PGs"
  ON pgs FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for rooms table
CREATE POLICY "Authenticated users can view all rooms"
  ON rooms FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert rooms"
  ON rooms FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update rooms"
  ON rooms FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete rooms"
  ON rooms FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for beds table
CREATE POLICY "Authenticated users can view all beds"
  ON beds FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert beds"
  ON beds FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update beds"
  ON beds FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete beds"
  ON beds FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for customers table
CREATE POLICY "Authenticated users can view all customers"
  ON customers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert customers"
  ON customers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update customers"
  ON customers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete customers"
  ON customers FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for admin_users table
CREATE POLICY "Authenticated users can view all admin users"
  ON admin_users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert admin users"
  ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for auto-updating timestamps
CREATE TRIGGER update_pgs_updated_at BEFORE UPDATE ON pgs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_beds_updated_at BEFORE UPDATE ON beds
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to auto-create beds when room is created
CREATE OR REPLACE FUNCTION create_beds_for_room()
RETURNS TRIGGER AS $$
DECLARE
  i integer;
BEGIN
  FOR i IN 1..NEW.sharing_type LOOP
    INSERT INTO beds (room_id, bed_number, status)
    VALUES (NEW.id, i, 'Available');
  END LOOP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-create beds
CREATE TRIGGER auto_create_beds AFTER INSERT ON rooms
  FOR EACH ROW EXECUTE FUNCTION create_beds_for_room();

-- Function to update room status based on bed availability
CREATE OR REPLACE FUNCTION update_room_status()
RETURNS TRIGGER AS $$
DECLARE
  available_beds integer;
  total_beds integer;
BEGIN
  SELECT COUNT(*) INTO total_beds
  FROM beds
  WHERE room_id = COALESCE(NEW.room_id, OLD.room_id);
  
  SELECT COUNT(*) INTO available_beds
  FROM beds
  WHERE room_id = COALESCE(NEW.room_id, OLD.room_id)
  AND status = 'Available';
  
  IF available_beds = 0 THEN
    UPDATE rooms SET status = 'Full' WHERE id = COALESCE(NEW.room_id, OLD.room_id);
  ELSE
    UPDATE rooms SET status = 'Available' WHERE id = COALESCE(NEW.room_id, OLD.room_id);
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to update room status when bed status changes
CREATE TRIGGER update_room_status_on_bed_change
AFTER INSERT OR UPDATE OR DELETE ON beds
FOR EACH ROW EXECUTE FUNCTION update_room_status();