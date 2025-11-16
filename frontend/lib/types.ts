// TypeScript types for API models

export interface User {
  id: number;
  email: string;
  college_email: string;
  registration_number?: string;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: 'student' | 'club_admin' | 'super_admin';
  is_verified: boolean;
  is_approved: boolean;
  phone?: string;
  bio?: string;
  profile_picture?: string;
  date_of_birth?: string;
  department?: string;
  year_of_study?: string;
  is_club_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Club {
  id: number;
  name: string;
  slug?: string;
  description: string;
  category: string;
  logo?: string;
  cover_image?: string;
  banner_image?: string;
  email?: string;
  contact_email?: string;
  website?: string;
  social_links?: {
    instagram?: string;
    twitter?: string;
    website?: string;
  };
  admin: User;
  member_count: number;
  is_active?: boolean;
  founded_date?: string;
  upcoming_events_count?: number;
  user_role?: string;
  created_at: string;
  updated_at: string;
  is_member?: boolean;
  registration_open?: boolean;
  registration_start_date?: string;
  registration_end_date?: string;
  is_registration_open?: boolean;
  has_pending_application?: boolean;
}

export interface Event {
  id: number;
  title: string;
  slug?: string;
  description: string;
  category: string; // Backend uses 'category' not 'event_type'
  status?: string;
  start_time: string;
  end_time: string;
  location: string;
  max_participants?: number;
  registration_deadline?: string;
  image?: string;
  banner?: string;
  club?: Club;
  club_name?: string; // For list view
  organizer?: User;
  participant_count?: number;
  registered_count?: number;
  spots_remaining?: number | null;
  is_registered?: boolean;
  is_registration_open?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Notification {
  id: number;
  user: number;
  title: string;
  message: string;
  notification_type: 'EVENT_REMINDER' | 'CLUB_ANNOUNCEMENT' | 'REGISTRATION_CONFIRMATION' | 'EVENT_UPDATE' | 'GENERAL';
  is_read: boolean;
  related_event?: number;
  related_club?: number;
  created_at: string;
}

export interface Membership {
  id: number;
  user: User;
  club: Club;
  role: string; // member, coordinator, vice_president, president
  joined_at: string;
  is_active: boolean;
}

export interface MembershipApplication {
  id: number;
  user: User;
  user_name: string;
  club: Club;
  club_name: string;
  status: 'pending' | 'approved' | 'rejected';
  message: string;
  reviewed_by: User | null;
  reviewed_by_name: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface Registration {
  id: number;
  user: User;
  event: Event;
  registered_at: string;
  attended: boolean;
  qr_code?: string;
}

export interface ClubAdminRequest {
  id: number;
  user: number;
  user_details?: User;
  club: number;
  club_name?: string;
  club_email?: string;
  status: 'pending' | 'verified' | 'approved' | 'rejected';
  requested_role: 'coordinator' | 'vice_president' | 'president';
  verification_token: string;
  approved_by?: number;
  approved_at?: string;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface SignupRequest {
  email: string;
  college_email: string;
  username: string;
  password: string;
  password_confirm: string;
  first_name: string;
  last_name: string;
  phone?: string;
  department?: string;
  year_of_study?: string;
  role?: 'student' | 'club_admin';
}

export interface ApiError {
  detail?: string;
  message?: string;
  [key: string]: any;
}
