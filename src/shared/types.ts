export type UserRole = 'member' | 'vendor' | 'admin';

export type VendorCategory =
  | 'caterer'
  | 'baker'
  | 'butcher'
  | 'takeaway'
  | 'street_food'
  | 'other';

export type VendorStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type PostMediaType = 'photo' | 'reel';
export type PostStatus = 'published' | 'flagged' | 'removed';
export type ReportStatus = 'open' | 'resolved' | 'dismissed';

export interface OverviewStats {
  members: number;
  approvedVendors: number;
  pendingVendors: number;
  publishedPosts: number;
  flaggedPosts: number;
  reelsCount: number;
  photosCount: number;
  chatMessages: number;
  openReports: number;
  activeRooms: number;
}

export interface AdminUser {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  role: UserRole;
  location: string | null;
  created_at: string;
}

export interface AdminVendor {
  id: string;
  owner_user_id: string;
  owner_name?: string;
  name: string;
  slug: string;
  category: VendorCategory;
  bio: string;
  area: string;
  whatsapp_number: string | null;
  cover_image_url: string | null;
  price_tier: 'R' | 'RR' | 'RRR';
  status: VendorStatus;
  featured: number;
  created_at: string;
}

export interface AdminPost {
  id: string;
  author_id: string;
  author_name?: string;
  vendor_id: string | null;
  vendor_name?: string | null;
  media_type: PostMediaType;
  media_url: string;
  caption: string;
  location: string | null;
  likes_count: number;
  saves_count: number;
  comments_count: number;
  status: PostStatus;
  created_at: string;
}

export interface AdminMessage {
  id: string;
  room_id: string;
  room_name?: string;
  author_id: string;
  author_name?: string;
  vendor_name?: string | null;
  body: string;
  status: 'visible' | 'removed';
  created_at: string;
}

export interface AdminReport {
  id: string;
  reporter_id: string;
  reporter_name?: string;
  target_type: 'post' | 'comment' | 'message' | 'vendor';
  target_id: string;
  reason: string;
  status: ReportStatus;
  resolved_by: string | null;
  created_at: string;
}

export interface AdminRoom {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  is_active: number;
  message_count?: number;
  created_at: string;
}

export interface AdminAnnouncement {
  id: string;
  title: string;
  body: string;
  pinned: number;
  author_id: string;
  created_at: string;
}
