import { Request } from 'express';

export type UserRole = 'customer' | 'admin' | 'staff';

export interface AuthUser {
  id: number;
  email: string;
  role: UserRole;
  profileId?: number;
  staffId?: number;
  name?: string;
  boutiqueId?: number;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  role: UserRole;
  is_active: number | boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CustomerProfileRow {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin_code: string;
  preferred_boutique_id: number | null;
  avatar_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface WatchRow {
  id: number;
  brand_id: number;
  category_id: number;
  model_name: string;
  reference_number: string;
  description: string;
  price: number;
  movement: string;
  case_material: string;
  case_diameter_mm: number;
  case_thickness_mm: number;
  dial_color: string;
  strap_material: string;
  water_resistance: string;
  power_reserve_hours: number;
  crystal_material: string;
  complications: string;
  warranty_years: number;
  release_year: number | null;
  gender: string;
  primary_image_url: string;
  is_featured: boolean;
  is_limited_edition: boolean;
  status: 'active' | 'inactive';
  created_at: Date;
  updated_at: Date;
}
