export type UserRole = 'customer' | 'admin' | 'staff';

export interface User {
  id: number;
  email: string;
  role: UserRole;
  profileId?: number;
  staffId?: number;
  name: string;
  boutiqueId?: number;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pin_code?: string;
  preferred_boutique_id?: number | null;
  avatar_url?: string | null;
  designation?: string;
  employee_code?: string;
  boutique_name?: string;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo_url: string;
  banner_url?: string | null;
  country_of_origin: string;
  founded_year: number;
  description: string;
  website_url?: string | null;
  is_active: number | boolean;
  watch_count?: number;
  available_units?: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url?: string | null;
  is_active: number | boolean;
  watch_count?: number;
}

export interface Watch {
  id: number;
  brand_id: number;
  category_id: number;
  model_name: string;
  reference_number: string;
  description: string;
  price: number | string;
  movement: 'Automatic' | 'Manual-wind' | 'Quartz' | 'Tourbillon' | 'Spring Drive';
  case_material: string;
  case_diameter_mm: number | string;
  case_thickness_mm?: number | string;
  dial_color: string;
  strap_material: string;
  water_resistance: string;
  power_reserve_hours: number;
  crystal_material: string;
  complications: string;
  warranty_years: number;
  release_year?: number | null;
  gender: 'Men' | 'Women' | 'Unisex';
  primary_image_url: string;
  is_featured: number | boolean;
  is_limited_edition: number | boolean;
  status: 'active' | 'inactive';
  brand_name?: string;
  brand_slug?: string;
  brand_logo_url?: string;
  category_name?: string;
  category_slug?: string;
  available_units?: number;
  total_units?: number;
  images?: Array<{ id: number; image_url: string; caption?: string; is_primary: boolean }>;
  boutiqueStock?: Array<{
    boutique_id: number;
    boutique_name: string;
    city: string;
    country: string;
    available_units: number;
  }>;
  certificates?: any[];
  relatedWatches?: Watch[];
}

export interface Boutique {
  id: number;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  phone: string;
  email: string;
  opening_hours: string;
  image_url?: string | null;
  is_active: number | boolean;
  total_inventory_units?: number;
  staff_count?: number;
}

export interface InventoryItem {
  id: number;
  watch_id: number;
  boutique_id: number;
  serial_number: string;
  inventory_code: string;
  status: 'available' | 'reserved' | 'sold' | 'maintenance';
  condition_grade: 'Brand New' | 'Mint' | 'Near Mint' | 'Store Display';
  purchase_price: number | string;
  acquisition_date: string;
  notes?: string | null;
  model_name?: string;
  reference_number?: string;
  retail_price?: number | string;
  primary_image_url?: string;
  brand_name?: string;
  category_name?: string;
  boutique_name?: string;
  boutique_city?: string;
}

export interface Booking {
  id: number;
  booking_reference: string;
  customer_id: number;
  watch_id: number;
  inventory_id?: number | null;
  boutique_id: number;
  assigned_staff_id?: number | null;
  booking_date: string;
  preferred_time: string;
  booking_type: 'reservation' | 'viewing' | 'inquiry';
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
  special_instructions?: string | null;
  cancellation_reason?: string | null;
  created_at: string;
  updated_at: string;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  model_name?: string;
  reference_number?: string;
  price?: number | string;
  primary_image_url?: string;
  brand_name?: string;
  boutique_name?: string;
  boutique_city?: string;
  boutique_address?: string;
  serial_number?: string | null;
  staff_name?: string | null;
  history?: Array<{
    id: number;
    old_status: string | null;
    new_status: string;
    changed_by_email?: string | null;
    comment?: string | null;
    created_at: string;
  }>;
}

export interface Appointment {
  id: number;
  appointment_reference: string;
  customer_id: number;
  boutique_id: number;
  staff_id?: number | null;
  assigned_staff_id?: number | null;
  appointment_date: string;
  appointment_time?: string;
  preferred_time?: string;
  duration_minutes: number;
  status: 'scheduled' | 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
  guest_count: number;
  purpose?: string;
  notes?: string | null;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  boutique_name?: string;
  boutique_city?: string;
  staff_name?: string | null;
  created_at?: string;
}

export interface Order {
  id: number;
  order_reference: string;
  customer_id: number;
  boutique_id: number;
  total_amount: number | string;
  tax_amount: number | string;
  status: 'pending' | 'confirmed' | 'processing' | 'completed' | 'cancelled';
  payment_status?: 'pending' | 'paid' | 'failed' | 'refunded' | string;
  payment_method?: string;
  shipping_address: string;
  notes?: string | null;
  created_at: string;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  boutique_name?: string;
  total_items?: number;
  items?: Array<{
    id: number;
    watch_id: number;
    unit_price: number | string;
    quantity: number;
    model_name: string;
    reference_number: string;
    primary_image_url: string;
    brand_name: string;
    serial_number?: string | null;
  }>;
  payments?: Payment[];
}

export interface Payment {
  id: number;
  payment_reference: string;
  customer_id: number;
  booking_id?: number | null;
  order_id?: number | null;
  amount: number | string;
  payment_method: 'cash' | 'upi' | 'card' | 'bank_transfer' | string;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded' | string;
  transaction_reference: string;
  payment_date?: string;
  created_at?: string;
  notes?: string | null;
  customer_name?: string;
  customer_email?: string;
  order_reference?: string;
  booking_reference?: string;
}

export interface Staff {
  id: number;
  user_id: number;
  full_name: string;
  employee_code: string;
  phone: string;
  designation: string;
  boutique_id: number;
  boutique_name?: string;
  boutique_city?: string;
  email?: string;
  is_active: number | boolean;
  assigned_bookings_count?: number;
  assigned_appointments_count?: number;
}

export interface DashboardMetrics {
  totalLuxuryWatches: number;
  totalBrands: number;
  totalCustomers: number;
  totalStaff: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  availableWatches: number;
  reservedWatches: number;
  soldWatches: number;
  maintenanceWatches: number;
  totalRevenue: number;
  totalOrders: number;
}

export interface AnalyticsCharts {
  monthlyRevenue: Array<{ month: string; revenue: number; transactions: number }>;
  monthlyBookings: Array<{ month: string; bookings: number; confirmed: number; completed: number }>;
  brandDistribution: Array<{ name: string; watch_count: number; catalog_value: number }>;
  mostBookedWatches: Array<{ name: string; brand: string; bookings: number; price: number }>;
  bookingStatusDistribution: Array<{ name: string; value: number }>;
  inventoryStatusDistribution: Array<{ name: string; value: number }>;
}
