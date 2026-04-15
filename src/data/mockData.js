// ===== KURIFTU RESORT & SPA — ALL LOCATIONS DATA =====

// ===== ROOMS (African Village — Burayu) =====
export const rooms = [
  {
    id: 'r1', number: 'V-101', name: 'Kuriftu Deluxe Suite', type: 'deluxe',
    description: 'An intimate earth-toned villa with garden paths, city views, and a private fireplace. Perfect for couples seeking serenity.',
    price: 8500, maxGuests: 2,
    amenities: ['WiFi', 'Fireplace', 'Air Conditioning', 'City View', 'Work Desk', 'Mini Bar'],
    status: 'available', image: '/rooms/deluxe-1.jpg', rating: 4.8, location: 'african-village',
  },
  {
    id: 'r2', number: 'V-102', name: 'Kuriftu Deluxe Suite', type: 'deluxe',
    description: 'A beautifully appointed villa blending traditional African heritage with modern luxury. Enjoy garden views from your private terrace.',
    price: 8500, maxGuests: 2,
    amenities: ['WiFi', 'Fireplace', 'Air Conditioning', 'Garden View', 'Work Desk', 'Mini Bar'],
    status: 'occupied', image: '/rooms/deluxe-2.jpg', rating: 4.7, location: 'african-village',
  },
  {
    id: 'r3', number: 'V-103', name: 'Kuriftu Premium Panorama', type: 'panorama',
    description: 'A sanctuary of calm with panoramic views. Decorated with authentic African art and equipped with every modern luxury.',
    price: 9000, maxGuests: 2,
    amenities: ['WiFi', 'Fireplace', 'Air Conditioning', 'Panoramic View', 'Plunge Pool', 'Mini Bar', 'Bathtub'],
    status: 'available', image: '/rooms/deluxe-3.jpg', rating: 4.9, location: 'african-village',
  },
  {
    id: 'r4', number: 'V-201', name: 'Kuriftu Family Suite', type: 'family',
    description: 'Spacious family villa with twin beds on an elevated level, perfect for families exploring the African Village experience together.',
    price: 12000, maxGuests: 4,
    amenities: ['WiFi', 'Fireplace', 'Air Conditioning', 'Garden View', 'Work Desk', 'Mini Bar', 'Twin Beds', 'Living Area'],
    status: 'available', image: '/rooms/family-1.jpg', rating: 4.8, location: 'african-village',
  },
  {
    id: 'r5', number: 'V-202', name: 'Kuriftu Family Suite', type: 'family',
    description: 'A premium family escape with separate living areas and garden access. Designed for unforgettable family memories.',
    price: 12500, maxGuests: 4,
    amenities: ['WiFi', 'Fireplace', 'Air Conditioning', 'Garden Access', 'Work Desk', 'Mini Bar', 'Twin Beds', 'Living Area', 'Bathtub'],
    status: 'maintenance', image: '/rooms/family-2.jpg', rating: 4.9, location: 'african-village',
  },
  {
    id: 'r6', number: 'V-104', name: 'Kuriftu Deluxe Suite', type: 'deluxe',
    description: 'Nestled among lush gardens, this villa offers an intimate escape with earth-toned interiors and authentic décor.',
    price: 8500, maxGuests: 2,
    amenities: ['WiFi', 'Fireplace', 'Air Conditioning', 'Garden View', 'Work Desk', 'Mini Bar'],
    status: 'occupied', image: '/rooms/deluxe-4.jpg', rating: 4.6, location: 'african-village',
  },
]

// ===== STAFF =====
export const staff = [
  { id: 's1', name: 'Abebe Tadesse', role: 'Front Desk Manager', department: 'front-desk', email: 'abebe.t@kuriftu.com', phone: '+251911234567', status: 'active', avatar: null, shift: 'morning' },
  { id: 's2', name: 'Tigist Hailu', role: 'Spa Therapist', department: 'spa', email: 'tigist.h@kuriftu.com', phone: '+251922345678', status: 'active', avatar: null, shift: 'morning' },
  { id: 's3', name: 'Dawit Gebre', role: 'Head Chef', department: 'restaurant', email: 'dawit.g@kuriftu.com', phone: '+251933456789', status: 'active', avatar: null, shift: 'morning' },
  { id: 's4', name: 'Meron Bekele', role: 'Housekeeping Lead', department: 'housekeeping', email: 'meron.b@kuriftu.com', phone: '+251944567890', status: 'active', avatar: null, shift: 'morning' },
  { id: 's5', name: 'Yonas Alemu', role: 'Concierge', department: 'front-desk', email: 'yonas.a@kuriftu.com', phone: '+251955678901', status: 'active', avatar: null, shift: 'afternoon' },
  { id: 's6', name: 'Hanna Worku', role: 'Spa Therapist', department: 'spa', email: 'hanna.w@kuriftu.com', phone: '+251966789012', status: 'active', avatar: null, shift: 'afternoon' },
  { id: 's7', name: 'Solomon Tesfaye', role: 'Sous Chef', department: 'restaurant', email: 'solomon.t@kuriftu.com', phone: '+251977890123', status: 'active', avatar: null, shift: 'afternoon' },
  { id: 's8', name: 'Bethlehem Kebede', role: 'Housekeeper', department: 'housekeeping', email: 'bethlehem.k@kuriftu.com', phone: '+251988901234', status: 'active', avatar: null, shift: 'morning' },
  { id: 's9', name: 'Kidus Mulugeta', role: 'Security Officer', department: 'security', email: 'kidus.m@kuriftu.com', phone: '+251911012345', status: 'active', avatar: null, shift: 'evening' },
  { id: 's10', name: 'Selam Girma', role: 'Receptionist', department: 'front-desk', email: 'selam.g@kuriftu.com', phone: '+251922123456', status: 'on-leave', avatar: null, shift: 'morning' },
  { id: 's11', name: 'Natnael Demissie', role: 'Maintenance Tech', department: 'maintenance', email: 'natnael.d@kuriftu.com', phone: '+251933234567', status: 'active', avatar: null, shift: 'morning' },
  { id: 's12', name: 'Rahel Assefa', role: 'Restaurant Manager', department: 'restaurant', email: 'rahel.a@kuriftu.com', phone: '+251944345678', status: 'active', avatar: null, shift: 'morning' },
  { id: 's13', name: 'Ermias Sisay', role: 'Pool Attendant', department: 'recreation', email: 'ermias.s@kuriftu.com', phone: '+251955456789', status: 'active', avatar: null, shift: 'morning' },
  { id: 's14', name: 'Tsion Mekonnen', role: 'Spa Manager', department: 'spa', email: 'tsion.m@kuriftu.com', phone: '+251966567890', status: 'active', avatar: null, shift: 'morning' },
  { id: 's15', name: 'Bereket Yilma', role: 'Night Auditor', department: 'front-desk', email: 'bereket.y@kuriftu.com', phone: '+251977678901', status: 'active', avatar: null, shift: 'evening' },
]

// ===== BOOKINGS =====
export const bookings = [
  { id: 'b1', guestName: 'Daniel Haile', room: 'V-102', checkIn: '2026-03-28', checkOut: '2026-04-01', status: 'checked-in', guests: 2, totalAmount: 34000, occasion: 'honeymoon' },
  { id: 'b2', guestName: 'Sarah Johnson', room: 'V-104', checkIn: '2026-03-30', checkOut: '2026-04-03', status: 'checked-in', guests: 2, totalAmount: 34000, occasion: 'vacation' },
  { id: 'b3', guestName: 'Fikadu Lemma', room: 'V-201', checkIn: '2026-04-01', checkOut: '2026-04-04', status: 'confirmed', guests: 4, totalAmount: 36000, occasion: 'family' },
  { id: 'b4', guestName: 'Maria Chen', room: 'V-101', checkIn: '2026-04-02', checkOut: '2026-04-05', status: 'confirmed', guests: 2, totalAmount: 25500, occasion: 'business' },
  { id: 'b5', guestName: 'Amanuel Desta', room: 'V-103', checkIn: '2026-04-03', checkOut: '2026-04-06', status: 'pending', guests: 2, totalAmount: 27000, occasion: 'anniversary' },
  { id: 'b6', guestName: 'Liya Mengistu', room: 'V-202', checkIn: '2026-04-05', checkOut: '2026-04-08', status: 'pending', guests: 3, totalAmount: 37500, occasion: 'vacation' },
]

// ===== REVIEWS =====
export const reviews = [
  { id: 'rev1', guestName: 'James Wilson', rating: 5, date: '2026-03-15', text: 'Absolutely stunning resort! The African Village concept is incredible. The spa massage was the best I\'ve ever had. Staff were incredibly friendly and attentive.', category: 'overall' },
  { id: 'rev2', guestName: 'Miriam Tadesse', rating: 4, date: '2026-03-12', text: 'Beautiful villas with authentic African decor. The restaurant food was delicious, especially the Ethiopian traditional dishes. Only minor issue was the WiFi speed in the evening.', category: 'rooms' },
  { id: 'rev3', guestName: 'Robert Andersen', rating: 5, date: '2026-03-10', text: 'The perfect getaway near Addis! The Moroccan bath experience was unique and the staff really made us feel special. The pool area is beautiful.', category: 'spa' },
  { id: 'rev4', guestName: 'Hiwot Tessema', rating: 3, date: '2026-03-08', text: 'Nice resort but a bit overpriced for what you get. The rooms are beautiful but the restaurant menu could use more variety.', category: 'value' },
  { id: 'rev5', guestName: 'Elena Petrova', rating: 5, date: '2026-03-05', text: 'A magical experience! The garden paths between villas feel like walking through an African dream. The fireplace in the room was perfect for the cool Burayu evenings.', category: 'rooms' },
  { id: 'rev6', guestName: 'Dawit Bekele', rating: 4, date: '2026-03-01', text: 'Great conference facilities and the staff handled our corporate event perfectly. The food was excellent.', category: 'service' },
  { id: 'rev7', guestName: 'Anna Müller', rating: 5, date: '2026-02-25', text: 'Best resort experience in Ethiopia! The combination of luxury and African culture is unique. The spa therapists are highly skilled.', category: 'overall' },
  { id: 'rev8', guestName: 'Tesfaye Amare', rating: 4, date: '2026-02-20', text: 'Took my family for the weekend. Kids loved the pool and the spacious family suite. Great breakfast buffet.', category: 'dining' },
]

// ===== ANALYTICS DATA =====
export const analyticsData = {
  occupancyRate: 78,
  averageDailyRate: 9250,
  revPAR: 7215,
  totalRevenue: 2450000,
  guestSatisfaction: 4.5,
  staffEfficiency: 87,
  monthlyRevenue: [
    { month: 'Sep', revenue: 1850000, occupancy: 65 },
    { month: 'Oct', revenue: 2100000, occupancy: 72 },
    { month: 'Nov', revenue: 1950000, occupancy: 68 },
    { month: 'Dec', revenue: 2800000, occupancy: 85 },
    { month: 'Jan', revenue: 2650000, occupancy: 82 },
    { month: 'Feb', revenue: 2200000, occupancy: 75 },
    { month: 'Mar', revenue: 2450000, occupancy: 78 },
  ],
  revenueBySource: [
    { source: 'Rooms', amount: 1470000, percent: 60 },
    { source: 'Spa & Wellness', amount: 490000, percent: 20 },
    { source: 'Dining', amount: 367500, percent: 15 },
    { source: 'Events', amount: 122500, percent: 5 },
  ],
  departmentPerformance: [
    { department: 'Front Desk', score: 92, trend: 'up' },
    { department: 'Spa', score: 95, trend: 'up' },
    { department: 'Restaurant', score: 88, trend: 'stable' },
    { department: 'Housekeeping', score: 90, trend: 'up' },
    { department: 'Maintenance', score: 85, trend: 'down' },
  ],
}

// ===== INVENTORY =====
export const inventory = [
  { id: 'inv1', item: 'Bath Towels', category: 'linens', current: 120, minimum: 80, unit: 'pieces', status: 'adequate' },
  { id: 'inv2', item: 'Bed Sheets (King)', category: 'linens', current: 45, minimum: 40, unit: 'sets', status: 'low' },
  { id: 'inv3', item: 'Massage Oil (Lavender)', category: 'spa', current: 18, minimum: 10, unit: 'liters', status: 'adequate' },
  { id: 'inv4', item: 'Coffee Beans (Ethiopian)', category: 'food', current: 25, minimum: 15, unit: 'kg', status: 'adequate' },
  { id: 'inv5', item: 'Shampoo Bottles', category: 'toiletries', current: 150, minimum: 100, unit: 'bottles', status: 'adequate' },
  { id: 'inv6', item: 'Pool Chemicals', category: 'maintenance', current: 8, minimum: 12, unit: 'kg', status: 'critical' },
  { id: 'inv7', item: 'Wine (Local)', category: 'beverage', current: 36, minimum: 24, unit: 'bottles', status: 'adequate' },
  { id: 'inv8', item: 'Candles (Scented)', category: 'spa', current: 22, minimum: 20, unit: 'pieces', status: 'low' },
  { id: 'inv9', item: 'Teff Flour', category: 'food', current: 40, minimum: 20, unit: 'kg', status: 'adequate' },
  { id: 'inv10', item: 'Hand Soap', category: 'toiletries', current: 5, minimum: 30, unit: 'bottles', status: 'critical' },
]

// ===== AMENITIES =====
export const amenities = [
  { icon: 'Sparkles', name: 'Luxury Spa', description: 'Full-service wellness center with traditional and modern treatments' },
  { icon: 'Waves', name: 'Infinity Pool', description: 'Heated infinity pool with stunning lake and garden views' },
  { icon: 'UtensilsCrossed', name: 'Fine Dining', description: 'African, Ethiopian & international cuisine by expert chefs' },
  { icon: 'Dumbbell', name: 'Fitness Center', description: 'State-of-the-art gym with personal training options' },
  { icon: 'Wifi', name: 'High-Speed WiFi', description: '25+ Mbps complimentary WiFi throughout the resort' },
  { icon: 'Car', name: 'Airport Shuttle', description: 'Complimentary transfer service from Bole International Airport' },
  { icon: 'Flame', name: 'Private Fireplace', description: 'Cozy fireplace in every villa for cool evenings' },
  { icon: 'TreePine', name: 'Garden Trails', description: 'Lush garden paths connecting villas in the African Village' },
]

// ===== TESTIMONIALS =====
export const testimonials = [
  { name: 'James Wilson', location: 'London, UK', text: 'An extraordinary blend of African heritage and modern luxury. The spa experience alone is worth the visit.', rating: 5 },
  { name: 'Miriam Tadesse', location: 'Addis Ababa, Ethiopia', text: 'The perfect weekend escape from the city. The villas are beautifully decorated and the staff treats you like family.', rating: 5 },
  { name: 'Robert Andersen', location: 'Copenhagen, Denmark', text: 'We came for one night and stayed for three. The Moroccan bath, the garden walks, the incredible food — every moment was curated for perfection.', rating: 5 },
  { name: 'Sarah Chen', location: 'Beijing, China', text: 'The Bishoftu property is breathtaking. Waking up to the crater lake view was unforgettable. The food was exceptional.', rating: 5 },
  { name: 'Alemu Desta', location: 'Dessie, Ethiopia', text: 'Bahir Dar is the crown jewel. Lake Tana boat trips and the Blue Nile Falls — nothing compares. Kuriftu makes it magical.', rating: 4 },
  { name: 'Maria Santos', location: 'Lisbon, Portugal', text: 'Entoto mountain retreat was exactly what we needed. Cool air, stunning views, incredible spa. A true sanctuary.', rating: 5 },
]

// ===== SCHEDULE TEMPLATE =====
export const scheduleTemplate = {
  shifts: {
    morning: { start: '06:00', end: '14:00', label: 'Morning' },
    afternoon: { start: '14:00', end: '22:00', label: 'Afternoon' },
    evening: { start: '22:00', end: '06:00', label: 'Night' },
  },
  departments: ['front-desk', 'spa', 'restaurant', 'housekeeping', 'maintenance', 'security', 'recreation'],
  daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
}

// ===== ALL LOCATIONS =====
export const locations = [
  {
    id: 'bishoftu',
    name: 'Kuriftu Resort & Spa Bishoftu',
    shortName: 'Bishoftu',
    tagline: 'Lakeside Luxury on the Crater',
    description: 'Nestled along the shores of Lake Bishoftu, one of five stunning crater lakes, this resort offers panoramic lake views, world-class dining, and serene spa experiences.',
    location: 'Bishoftu (Debre Zeit), ~47 km southeast of Addis Ababa',
    phone: '+251 221 110 555',
    email: 'bishoftu@kurifturesorts.com',
    image: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200&q=80',
    heroImage: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80',
    rooms: 68,
    rating: 4.8,
    highlights: ['Crater lake views', 'Boat rides', 'Infinity pool', 'Lakeside spa'],
  },
  {
    id: 'bahirdar',
    name: 'Kuriftu Resort & Spa Bahir Dar',
    shortName: 'Bahir Dar',
    tagline: 'Where the Blue Nile Begins',
    description: 'Located on the shores of Lake Tana, the largest lake in Ethiopia, with views of the Blue Nile. Experience ancient monasteries, waterfalls, and pristine natural beauty.',
    location: 'Bahir Dar, on the shores of Lake Tana',
    phone: '+251 582 200 777',
    email: 'bahirdar@kurifturesorts.com',
    image: 'https://images.unsplash.com/photo-1500463959177-e0869687df26?w=1200&q=80',
    heroImage: 'https://images.unsplash.com/photo-1432405972618-c6b0cfba8673?w=1200&q=80',
    rooms: 56,
    rating: 4.7,
    highlights: ['Lake Tana monasteries', 'Blue Nile Falls', 'Hippos viewing', 'Birdwatching'],
  },
  {
    id: 'entoto',
    name: 'Kuriftu Resort & Spa Entoto',
    shortName: 'Entoto',
    tagline: 'Mountain Sanctuary of Peace',
    description: 'A mountain retreat at 3,000m elevation surrounded by eucalyptus forests and historic churches. Cool mountain air, panoramic views of Addis Ababa, and spiritual tranquility.',
    location: 'Entoto Mountains, north of Addis Ababa',
    phone: '+251 116 673 333',
    email: 'entoto@kurifturesorts.com',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80',
    heroImage: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&q=80',
    rooms: 42,
    rating: 4.9,
    highlights: ['Mountain hiking', 'Historic churches', 'Forest spa', 'Panoramic views'],
  },
  {
    id: 'waterpark',
    name: 'Kuriftu Water Park',
    shortName: 'Water Park',
    tagline: 'African Adventure Awaits',
    description: 'An African-themed water adventure park with thrilling slides, wave pools, lazy rivers, and dedicated kids zones. Perfect for family fun near Lake Bishoftu.',
    location: 'Near Kuriftu Resort Bishoftu',
    phone: '+251 221 110 666',
    email: 'waterpark@kurifturesorts.com',
    image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200&q=80',
    heroImage: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=1200&q=80',
    rooms: 0,
    rating: 4.6,
    highlights: ['Water slides', 'Wave pool', 'Lazy river', 'Kids splash zone'],
  },
]

// ===== SPA TREATMENTS =====
export const spaTreatments = [
  { name: 'Swedish Relaxation Massage', duration: '60 min', price: 2200, category: 'massage', description: 'A classic full-body massage using long, flowing strokes to promote relaxation and circulation.' },
  { name: 'Deep Tissue Massage', duration: '60 / 90 min', price: 2500, category: 'massage', description: 'Targeted pressure on deeper muscle layers to release chronic tension and knots.' },
  { name: 'Hot Stone Therapy', duration: '75 min', price: 3000, category: 'massage', description: 'Heated basalt stones placed on key points to melt away stress and restore balance.' },
  { name: 'Ethiopian Traditional Honey Massage', duration: '60 min', price: 2800, category: 'massage', description: 'A unique treatment using Ethiopian honey and traditional techniques passed down through generations.' },
  { name: 'Aromatherapy Journey', duration: '90 min', price: 3500, category: 'massage', description: 'Essential oils selected for your mood combined with gentle massage for total mind-body rejuvenation.' },
  { name: 'Couples Spa Ritual', duration: '2 hours', price: 7000, category: 'couples', description: 'Private suite, champagne, dual massage, and shared bath experience for two.' },
  { name: 'Moroccan Hammam Bath', duration: '90 min', price: 4200, category: 'bath', description: 'Full body scrub, black soap cleanse, rhassoul clay mask, and luxurious moisturizing treatment.' },
  { name: 'Facial Treatment', duration: '60 min', price: 2000, category: 'facial', description: 'Customized facial using premium products to cleanse, exfoliate, and revitalize your skin.' },
  { name: 'Body Scrub & Wrap', duration: '75 min', price: 2800, category: 'body', description: 'Exfoliating body scrub followed by a nourishing wrap for silky smooth skin.' },
  { name: 'Reflexology', duration: '45 min', price: 1600, category: 'reflexology', description: 'Pressure point therapy on feet and hands to promote healing throughout the body.' },
  { name: 'Lakeside Couples Massage', duration: '90 min', price: 6500, category: 'couples', description: 'A romantic massage experience by the lake with panoramic views and champagne.' },
]

// ===== RESTAURANTS =====
export const restaurants = [
  {
    name: 'The Crater',
    type: 'Main Restaurant',
    location: 'Bishoftu',
    cuisine: 'Ethiopian Traditional, Pan-African, International Fusion',
    hours: 'Breakfast 6:30-10:30 AM | Lunch 12:00-3:00 PM | Dinner 6:30-10:30 PM',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
    signature: 'Lake Fish Grilled Platter, Kuriftu Special Mixed Grill',
  },
  {
    name: 'Blue Nile',
    type: 'Lakeside Restaurant',
    location: 'Bahir Dar',
    cuisine: 'Ethiopian, Lake Fish Specialties, International',
    hours: 'Breakfast 6:30-10:30 AM | Lunch 12:00-3:00 PM | Dinner 6:30-10:30 PM',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
    signature: 'Tana Tilapia, Injera Platter, Blue Nile Cocktail',
  },
  {
    name: 'The Summit',
    type: 'Mountain View Restaurant',
    location: 'Entoto',
    cuisine: 'Ethiopian, Mountain Herbs, International',
    hours: 'Breakfast 7:00-10:30 AM | Lunch 12:00-3:00 PM | Dinner 6:30-10:00 PM',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80',
    signature: 'Mountain Herb Grilled Lamb, Entoto Forest Mushroom Risotto',
  },
  {
    name: 'The Sundowner',
    type: 'Bar & Lounge',
    location: 'All Properties',
    cuisine: 'Craft Cocktails, Ethiopian Wines, Local Beers',
    hours: '11:00 AM – Midnight',
    image: 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=800&q=80',
    signature: 'Kuriftu Sunset Cocktail, Ethiopian Honey Wine',
  },
]

// ===== GALLERY IMAGES =====
export const galleryImages = [
  { src: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80', category: 'rooms', location: 'all', label: 'Deluxe Suite Interior' },
  { src: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80', category: 'rooms', location: 'all', label: 'Family Suite' },
  { src: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80', category: 'rooms', location: 'bishoftu', label: 'Executive Suite' },
  { src: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80', category: 'rooms', location: 'bishoftu', label: 'Presidential Suite' },
  { src: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80', category: 'spa', location: 'all', label: 'Spa Treatment Room' },
  { src: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=800&q=80', category: 'spa', location: 'all', label: 'Massage Therapy' },
  { src: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80', category: 'spa', location: 'all', label: 'Facial Treatment' },
  { src: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80', category: 'spa', location: 'all', label: 'Sauna & Steam' },
  { src: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80', category: 'pools', location: 'bishoftu', label: 'Infinity Pool' },
  { src: 'https://images.unsplash.com/photo-1572331165267-854da2b021b1?w=800&q=80', category: 'pools', location: 'all', label: 'Indoor Pool' },
  { src: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=800&q=80', category: 'pools', location: 'all', label: 'Outdoor Pool & Loungers' },
  { src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80', category: 'dining', location: 'all', label: 'Fine Dining Restaurant' },
  { src: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80', category: 'dining', location: 'all', label: 'Breakfast Buffet' },
  { src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80', category: 'dining', location: 'all', label: 'Outdoor Terrace Dining' },
  { src: 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=800&q=80', category: 'dining', location: 'all', label: 'Bar & Lounge' },
  { src: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&q=80', category: 'culture', location: 'all', label: 'Ethiopian Coffee Ceremony' },
  { src: 'https://images.unsplash.com/photo-1431540015159-0f9673fb2253?w=800&q=80', category: 'events', location: 'all', label: 'Conference Hall' },
  { src: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80', category: 'events', location: 'all', label: 'Wedding Venue' },
  { src: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80', category: 'resort', location: 'all', label: 'Lobby & Reception' },
  { src: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=800&q=80', category: 'rooms', location: 'all', label: 'Private Villa Balcony' },
  { src: 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=800&q=80', category: 'scenic', location: 'all', label: 'Sunset View' },
  { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', category: 'scenic', location: 'bishoftu', label: 'Lakeside View' },
  { src: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&q=80', category: 'resort', location: 'all', label: 'Garden Pathways' },
  { src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80', category: 'scenic', location: 'entoto', label: 'Mountain Views' },
  { src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80', category: 'scenic', location: 'entoto', label: 'Entoto Forest' },
  { src: 'https://images.unsplash.com/photo-1500463959177-e0869687df26?w=800&q=80', category: 'scenic', location: 'bahirdar', label: 'Lake Tana' },
  { src: 'https://images.unsplash.com/photo-1432405972618-c6b0cfba8673?w=800&q=80', category: 'scenic', location: 'bahirdar', label: 'Blue Nile Falls' },
  { src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80', category: 'amenities', location: 'all', label: 'Fitness Center' },
  { src: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=800&q=80', category: 'amenities', location: 'all', label: 'Gift Shop' },
  { src: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=800&q=80', category: 'nature', location: 'all', label: 'Birdwatching' },
  { src: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80', category: 'waterpark', location: 'waterpark', label: 'Water Slides' },
  { src: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&q=80', category: 'waterpark', location: 'waterpark', label: 'Water Park Pool' },
  { src: 'https://images.unsplash.com/photo-1566140967404-b8b3932483f5?w=800&q=80', category: 'amenities', location: 'all', label: 'Kids Play Area' },
]
