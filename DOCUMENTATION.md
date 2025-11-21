# PG Management System - Complete Documentation

## Overview

A comprehensive web application for managing Paying Guest (PG) accommodations, including multiple properties, rooms, beds, and customer bookings. Built with React, TypeScript, Tailwind CSS, and Supabase.

---

## Database Schema

### Tables and Relations

```
pgs (PG Properties)
├── id (uuid, PK)
├── name (text)
├── owner_name (text)
├── address (text)
├── landmark (text)
├── city (text)
├── photos (text[])
├── total_floors (integer)
├── total_rooms (integer)
├── created_at (timestamptz)
└── updated_at (timestamptz)

rooms (Rooms in each PG)
├── id (uuid, PK)
├── pg_id (uuid, FK → pgs.id)
├── room_number (text)
├── room_type (text: 'AC' | 'Non-AC')
├── sharing_type (integer: 1-6)
├── rent_per_bed (decimal)
├── floor_number (integer)
├── status (text: 'Available' | 'Full')
├── created_at (timestamptz)
└── updated_at (timestamptz)

beds (Beds in each room)
├── id (uuid, PK)
├── room_id (uuid, FK → rooms.id)
├── bed_number (integer)
├── status (text: 'Available' | 'Booked')
├── created_at (timestamptz)
└── updated_at (timestamptz)

customers (Tenant information)
├── id (uuid, PK)
├── bed_id (uuid, FK → beds.id)
├── full_name (text)
├── mobile_number (text)
├── emergency_contact (text)
├── aadhar_number (text)
├── check_in_date (date)
├── check_out_date (date, nullable)
├── permanent_address (text)
├── notes (text, nullable)
├── photo_url (text, nullable)
├── created_at (timestamptz)
└── updated_at (timestamptz)

admin_users (Admin authentication)
├── id (uuid, PK)
├── email (text, unique)
├── full_name (text)
└── created_at (timestamptz)
```

### Relationships
- One PG has many Rooms (CASCADE DELETE)
- One Room has many Beds (CASCADE DELETE)
- One Bed can have one active Customer

### Automatic Features
- **Auto-create beds**: When a room is created, beds are automatically generated based on sharing_type
- **Auto-update room status**: Room status changes to 'Full' when all beds are booked
- **Timestamps**: Auto-update updated_at on every record change

---

## API Design (Supabase Client-Side Queries)

### PG Operations
```typescript
// Fetch all PGs
supabase.from('pgs').select('*').order('created_at', { ascending: false })

// Create PG
supabase.from('pgs').insert([{ name, owner_name, address, ... }])

// Update PG
supabase.from('pgs').update({ name, ... }).eq('id', pgId)

// Delete PG (cascades to rooms and beds)
supabase.from('pgs').delete().eq('id', pgId)
```

### Room Operations
```typescript
// Fetch rooms for a PG
supabase.from('rooms').select('*').eq('pg_id', pgId).order('floor_number')

// Create room (auto-creates beds)
supabase.from('rooms').insert([{ pg_id, room_number, room_type, ... }])

// Update room
supabase.from('rooms').update({ room_type, ... }).eq('id', roomId)

// Delete room (cascades to beds)
supabase.from('rooms').delete().eq('id', roomId)
```

### Bed Operations
```typescript
// Fetch beds for a room
supabase.from('beds').select('*').eq('room_id', roomId).order('bed_number')

// Update bed status
supabase.from('beds').update({ status: 'Booked' }).eq('id', bedId)
```

### Customer Operations
```typescript
// Fetch all active customers
supabase.from('customers').select('*').is('check_out_date', null)

// Add customer (books bed)
supabase.from('customers').insert([{ bed_id, full_name, ... }])

// Check out customer
supabase.from('customers').update({ check_out_date: today }).eq('id', customerId)

// Delete customer record
supabase.from('customers').delete().eq('id', customerId)
```

---

## Folder Structure

```
project/
├── src/
│   ├── components/          # UI Components
│   │   ├── Layout.tsx       # Main layout with sidebar navigation
│   │   ├── Login.tsx        # Authentication screen
│   │   ├── Dashboard.tsx    # Dashboard with stats
│   │   ├── PGList.tsx       # List all PGs
│   │   ├── PGForm.tsx       # Add/Edit PG form
│   │   ├── RoomList.tsx     # List rooms with filters
│   │   ├── RoomForm.tsx     # Add/Edit room form
│   │   ├── BedList.tsx      # View beds in a room
│   │   ├── CustomerList.tsx # List all customers
│   │   └── CustomerForm.tsx # Add/Edit customer form
│   │
│   ├── contexts/            # React Context providers
│   │   └── AuthContext.tsx  # Authentication context
│   │
│   ├── hooks/               # Custom React hooks
│   │   ├── useDashboard.ts  # Dashboard statistics
│   │   ├── usePGs.ts        # PG CRUD operations
│   │   ├── useRooms.ts      # Room CRUD operations
│   │   ├── useBeds.ts       # Bed operations
│   │   └── useCustomers.ts  # Customer CRUD operations
│   │
│   ├── lib/                 # Configuration
│   │   └── supabase.ts      # Supabase client setup
│   │
│   ├── types/               # TypeScript types
│   │   └── index.ts         # All interface definitions
│   │
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # App entry point
│   └── index.css            # Global styles
│
├── .env.example             # Environment variables template
├── package.json             # Dependencies
├── vite.config.ts           # Vite configuration
├── tailwind.config.js       # Tailwind CSS config
└── tsconfig.json            # TypeScript config
```

---

## Features Implemented

### 1. Dashboard
- Total PGs count
- Total rooms count
- Total beds count
- Booked beds count
- Available beds count
- Active customers count
- Occupancy rate calculation
- Average rooms per PG

### 2. PG Management
- Add new PG properties
- Edit PG details
- Delete PG (with cascade)
- View all PGs in card layout
- Store: name, owner, address, landmark, city, floors

### 3. Room Management
- Add rooms to any PG
- Edit room details
- Delete rooms
- Filter by PG, room type (AC/Non-AC), sharing type
- Auto-status update (Available/Full)
- Beds auto-created on room creation

### 4. Bed Management
- View all beds in a room
- Visual status indicators (Available/Booked)
- Display current customer occupying bed
- Organized grid layout

### 5. Customer Management
- Add customer to available bed
- Edit customer details
- Check-out customer (releases bed)
- Delete customer record
- Search by name, mobile, or Aadhar
- View all active customers in table
- Form validation (10-digit mobile, 12-digit Aadhar)

### 6. Authentication
- Email/password sign up
- Email/password sign in
- Secure JWT-based auth
- Protected routes
- Admin user management

### 7. UI/UX Features
- Responsive design (mobile, tablet, desktop)
- Clean, modern interface
- Sidebar navigation
- Loading states
- Error handling
- Confirmation dialogs for destructive actions
- Form validation
- Status badges and color coding
- Hover effects and transitions

---

## How to Run the Project

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account

### Step 1: Clone and Install
```bash
npm install
```

### Step 2: Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

You can get these values from:
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to Settings → API
4. Copy the Project URL and anon/public key

### Step 3: Database Migration

The database schema has already been applied. To verify:
1. Open Supabase dashboard
2. Go to Database → Tables
3. Verify these tables exist: pgs, rooms, beds, customers, admin_users

### Step 4: Run Development Server
```bash
npm run dev
```

The app will open at http://localhost:5173

### Step 5: Build for Production
```bash
npm run build
```

The production build will be in the `dist/` folder.

---

## Sample JSON Requests/Responses

### Create PG
**Request:**
```json
{
  "name": "Sunshine PG",
  "owner_name": "Rajesh Kumar",
  "address": "123 MG Road",
  "landmark": "Near City Mall",
  "city": "Mumbai",
  "photos": [],
  "total_floors": 3,
  "total_rooms": 0
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Sunshine PG",
  "owner_name": "Rajesh Kumar",
  "address": "123 MG Road",
  "landmark": "Near City Mall",
  "city": "Mumbai",
  "photos": [],
  "total_floors": 3,
  "total_rooms": 0,
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

### Create Room (Auto-creates beds)
**Request:**
```json
{
  "pg_id": "550e8400-e29b-41d4-a716-446655440000",
  "room_number": "101",
  "room_type": "AC",
  "sharing_type": 3,
  "rent_per_bed": 8000,
  "floor_number": 1
}
```

**Response:**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "pg_id": "550e8400-e29b-41d4-a716-446655440000",
  "room_number": "101",
  "room_type": "AC",
  "sharing_type": 3,
  "rent_per_bed": 8000.00,
  "floor_number": 1,
  "status": "Available",
  "created_at": "2024-01-15T10:35:00Z",
  "updated_at": "2024-01-15T10:35:00Z"
}
```

### Add Customer
**Request:**
```json
{
  "bed_id": "770e8400-e29b-41d4-a716-446655440002",
  "full_name": "Amit Sharma",
  "mobile_number": "9876543210",
  "emergency_contact": "9876543211",
  "aadhar_number": "123456789012",
  "check_in_date": "2024-01-15",
  "permanent_address": "456 Park Street, Delhi",
  "notes": "Vegetarian, no pets",
  "photo_url": null,
  "check_out_date": null
}
```

**Response:**
```json
{
  "id": "880e8400-e29b-41d4-a716-446655440003",
  "bed_id": "770e8400-e29b-41d4-a716-446655440002",
  "full_name": "Amit Sharma",
  "mobile_number": "9876543210",
  "emergency_contact": "9876543211",
  "aadhar_number": "123456789012",
  "check_in_date": "2024-01-15",
  "check_out_date": null,
  "permanent_address": "456 Park Street, Delhi",
  "notes": "Vegetarian, no pets",
  "photo_url": null,
  "created_at": "2024-01-15T10:40:00Z",
  "updated_at": "2024-01-15T10:40:00Z"
}
```

---

## Technology Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Lucide React** - Icon library

### Backend/Database
- **Supabase** - Backend as a Service
- **PostgreSQL** - Database (via Supabase)
- **Row Level Security** - Data security

### Authentication
- **Supabase Auth** - JWT-based authentication
- Email/password authentication

---

## Future Improvements

### 1. Payment & Billing
- Monthly rent tracking
- Payment history per customer
- Automatic rent reminders
- Generate rent receipts
- Late payment penalties

### 2. Advanced Search & Filters
- Search PGs by city
- Filter rooms by price range
- Find available beds by date range
- Search customers by check-in date

### 3. Reports & Analytics
- Monthly revenue reports
- Occupancy trends over time
- Customer turnover rate
- Room-wise revenue analysis
- PDF report generation with charts

### 4. File Uploads
- Upload PG photos
- Upload customer photos
- Store Aadhar/ID card images
- Cloud storage integration

### 5. Notifications
- Email notifications for check-in/check-out
- SMS reminders for rent due
- Vacancy alerts
- Birthday reminders for tenants

### 6. Maintenance Management
- Track maintenance requests
- Schedule repairs
- Maintenance cost tracking
- Room condition logs

### 7. Mobile App
- React Native mobile app
- Push notifications
- Mobile-optimized UI
- Offline support

### 8. Multi-tenant Support
- Multiple admin users
- Role-based access control
- PG-specific admin access
- Activity logs

### 9. Enhanced Dashboard
- Revenue graphs
- Occupancy charts
- Top performing PGs
- Customer demographics
- Predictive analytics

### 10. Integration
- Payment gateway integration (Razorpay/Stripe)
- SMS gateway for notifications
- Email service integration
- Google Maps integration for PG locations

---

## Security Features

1. **Row Level Security (RLS)**
   - All tables have RLS enabled
   - Only authenticated users can access data
   - Policies restrict operations to authorized users

2. **Authentication**
   - Secure JWT-based authentication
   - Password hashing by Supabase
   - Session management
   - Protected routes

3. **Input Validation**
   - Form validation on client side
   - Pattern matching for phone/Aadhar
   - Required field validation
   - Database constraints

4. **Data Integrity**
   - Foreign key constraints
   - Cascade deletes
   - Unique constraints
   - Check constraints

---

## Support

For issues or questions, refer to:
- Supabase Docs: https://supabase.com/docs
- React Docs: https://react.dev
- Tailwind Docs: https://tailwindcss.com

---

**Last Updated:** 2024
**Version:** 1.0.0
