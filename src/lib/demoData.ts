import type {
  AdminAnnouncement,
  AdminMessage,
  AdminPost,
  AdminReport,
  AdminRoom,
  AdminUser,
  AdminVendor,
  OverviewStats,
} from '../shared/types';

export const DEMO_USERS: AdminUser[] = [
  { id: 'usr_demo_member', email: 'thabo@biteclub.example', display_name: 'Thabo Mokoena', avatar_url: null, role: 'member', location: 'Johannesburg', created_at: '2026-12-10T08:00:00Z' },
  { id: 'usr_demo_admin', email: 'admin@biteclub.example', display_name: 'Naledi Khumalo', avatar_url: null, role: 'admin', location: 'Cape Town', created_at: '2026-12-01T08:00:00Z' },
  { id: 'usr_vendor_1', email: 'braai@biteclub.example', display_name: 'Sipho Dlamini', avatar_url: null, role: 'vendor', location: 'Soweto', created_at: '2026-12-03T08:00:00Z' },
  { id: 'usr_vendor_2', email: 'crust@biteclub.example', display_name: 'Amira Patel', avatar_url: null, role: 'vendor', location: 'Rosebank', created_at: '2026-12-05T08:00:00Z' },
  { id: 'usr_vendor_5', email: 'ubuntu@biteclub.example', display_name: 'Zanele Ndlovu', avatar_url: null, role: 'vendor', location: 'Durban', created_at: '2026-12-18T08:00:00Z' },
];

export const DEMO_VENDORS: AdminVendor[] = [
  { id: 'vnd_1', owner_user_id: 'usr_vendor_1', owner_name: 'Sipho Dlamini', name: 'Braai Republic Soweto', slug: 'braai-republic-soweto', category: 'street_food', bio: 'Open-flame shisa nyama with chakalaka and pap.', area: 'Orlando West, Soweto', whatsapp_number: '+27821234501', cover_image_url: null, price_tier: 'RR', status: 'approved', featured: 1, created_at: '2026-12-12T09:00:00Z' },
  { id: 'vnd_2', owner_user_id: 'usr_vendor_2', owner_name: 'Amira Patel', name: 'Golden Crust Bakery', slug: 'golden-crust-bakery', category: 'baker', bio: 'Small-batch sourdough and pastries baked at 4 AM.', area: 'Rosebank, Joburg', whatsapp_number: '+27821234502', cover_image_url: null, price_tier: 'RR', status: 'approved', featured: 1, created_at: '2026-12-13T09:00:00Z' },
  { id: 'vnd_5', owner_user_id: 'usr_vendor_5', owner_name: 'Zanele Ndlovu', name: 'Ubuntu Harvest Catering', slug: 'ubuntu-harvest-catering', category: 'caterer', bio: 'Corporate lunches, lobola feasts & grazing tables.', area: 'Morningside, Durban', whatsapp_number: '+27821234505', cover_image_url: null, price_tier: 'RRR', status: 'pending', featured: 0, created_at: '2026-12-21T10:00:00Z' },
];

export const DEMO_POSTS: AdminPost[] = [
  { id: 'pst_1', author_id: 'usr_vendor_1', author_name: 'Sipho Dlamini', vendor_id: 'vnd_1', vendor_name: 'Braai Republic Soweto', media_type: 'photo', media_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80', caption: 'Sunday coals are lit! Half-rack ribs + spicy chakalaka platter.', location: 'Orlando West', likes_count: 142, saves_count: 48, comments_count: 2, status: 'published', created_at: '2026-12-22T10:30:00Z' },
  { id: 'pst_5', author_id: 'usr_vendor_1', author_name: 'Sipho Dlamini', vendor_id: 'vnd_1', vendor_name: 'Braai Republic Soweto', media_type: 'reel', media_url: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=600&q=80', caption: '15 seconds of pure sizzle — thick-cut rump on hot coals.', location: 'Soweto', likes_count: 384, saves_count: 145, comments_count: 1, status: 'published', created_at: '2026-12-22T11:00:00Z' },
  { id: 'pst_8', author_id: 'usr_demo_member', author_name: 'Thabo Mokoena', vendor_id: null, vendor_name: null, media_type: 'photo', media_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80', caption: 'Promo spam link check — buy cheap followers at example.invalid', location: 'Unknown', likes_count: 1, saves_count: 0, comments_count: 0, status: 'flagged', created_at: '2026-12-22T12:00:00Z' },
];

export const DEMO_MESSAGES: AdminMessage[] = [
  { id: 'msg_1', room_id: 'rm_1', room_name: 'Daily Specials', author_id: 'usr_vendor_2', author_name: 'Amira Patel', vendor_name: 'Golden Crust Bakery', body: '12 warm cinnamon babka loaves just hit the shelf — R95 each.', status: 'visible', created_at: '2026-12-22T08:15:00Z' },
  { id: 'msg_3', room_id: 'rm_1', room_name: 'Daily Specials', author_id: 'usr_vendor_4', author_name: 'Lerato Sithole', vendor_name: 'Ekasi Kota Lab', body: 'Lunch combo: Brisket Kota + Drink for R75 until 15:00.', status: 'visible', created_at: '2026-12-22T11:02:00Z' },
];

export const DEMO_REPORTS: AdminReport[] = [
  { id: 'rpt_1', reporter_id: 'usr_demo_member', reporter_name: 'Thabo Mokoena', target_type: 'post', target_id: 'pst_8', reason: 'Spam link unrelated to food community.', status: 'open', resolved_by: null, created_at: '2026-12-22T12:15:00Z' },
  { id: 'rpt_2', reporter_id: 'usr_vendor_2', reporter_name: 'Amira Patel', target_type: 'vendor', target_id: 'vnd_5', reason: 'Verify catering food-safety details before featuring.', status: 'open', resolved_by: null, created_at: '2026-12-22T12:30:00Z' },
];

export const DEMO_ROOMS: AdminRoom[] = [
  { id: 'rm_1', slug: 'daily-specials', name: 'Daily Specials', description: 'Fresh trays and daily local food drops.', category: 'drops', is_active: 1, message_count: 3, created_at: '2026-12-01T00:00:00Z' },
  { id: 'rm_2', slug: 'braai-and-butchers', name: 'Braai & Butchers', description: 'Biltong finds, braai packs & weekend fire plans.', category: 'butcher', is_active: 1, message_count: 2, created_at: '2026-12-01T00:01:00Z' },
  { id: 'rm_3', slug: 'bakers-and-cakes', name: 'Bakers & Cakes', description: 'Sourdough drops and celebration cakes.', category: 'baker', is_active: 1, message_count: 1, created_at: '2026-12-01T00:02:00Z' },
  { id: 'rm_4', slug: 'takeaway-hunt', name: 'Takeaway Hunt', description: 'Kotas, bunny chow & late-night grills.', category: 'takeaway', is_active: 1, message_count: 1, created_at: '2026-12-01T00:03:00Z' },
];

export const DEMO_ANNOUNCEMENTS: AdminAnnouncement[] = [
  { id: 'ann_1', title: 'Welcome to BiteClub — Share Your Weekend Drops!', body: 'Post daily specials, tag your favourite local butcher or baker, and upload sizzle reels.', pinned: 1, author_id: 'usr_demo_admin', created_at: '2026-12-20T08:00:00Z' },
];

export const DEMO_STATS: OverviewStats = {
  members: 5,
  approvedVendors: 2,
  pendingVendors: 1,
  publishedPosts: 2,
  flaggedPosts: 1,
  reelsCount: 1,
  photosCount: 1,
  chatMessages: 2,
  openReports: 2,
  activeRooms: 4,
};
