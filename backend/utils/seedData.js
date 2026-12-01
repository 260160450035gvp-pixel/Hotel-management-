// Sample rooms and facilities. Image paths point to frontend/public/images.
const img = (name) => `/images/${name}.svg`;
const common = ['Free Wi-Fi', 'Air Conditioning', 'Smart TV', 'Room Service'];

const room = (roomNumber, name, roomType, price, capacity, bedType, roomSize, art, extra, description, status = 'Available') => ({
  roomNumber, name, roomType, price, capacity, bedType, roomSize, description, status,
  images: [img(`room-${art}`), img(`room-${(art % 6) + 1}`), img('bathroom')],
  facilities: [...common, ...extra],
});

const rooms = [
  room('101', 'Classic Comfort Room', 'Standard', 2800, 2, 'Queen', 240, 1, ['Work Desk'], 'A calm, well-planned room with a queen bed, work desk and rain shower, ideal for short business or leisure stays.'),
  room('102', 'Garden View Standard', 'Standard', 3200, 2, 'Twin', 260, 2, ['Garden View'], 'Twin beds and a large window overlooking the courtyard garden.'),
  room('201', 'Deluxe City Room', 'Deluxe', 4500, 2, 'King', 340, 3, ['Mini Bar', 'City View'], 'A spacious deluxe room with a king bed, lounge chair and evening views of the old city.'),
  room('202', 'Deluxe Balcony Room', 'Deluxe', 5200, 3, 'King', 380, 4, ['Mini Bar', 'Balcony'], 'Private balcony, king bed and a day bed for a third guest.'),
  room('301', 'Family Residence', 'Family', 6800, 5, 'Two Queen Beds', 520, 5, ['Mini Fridge', 'Sofa Bed'], 'Two queen beds and a sitting corner, designed for families travelling together.'),
  room('401', 'Royal Heritage Suite', 'Suite', 9500, 3, 'King', 650, 6, ['Living Room', 'Bathtub', 'Mini Bar'], 'A separate living room, soaking tub and heritage-inspired furnishings.'),
  room('402', 'Skyline Suite', 'Suite', 11000, 3, 'King', 700, 1, ['Balcony', 'Bathtub', 'Coffee Machine'], 'Corner suite with a wraparound view and a private balcony.'),
  room('501', 'Aurelia Presidential Suite', 'Presidential', 22000, 4, 'Super King', 1200, 4, ['Dining Area', 'Jacuzzi', 'Butler Service'], 'Our finest residence with a dining area, jacuzzi and dedicated butler service.'),
  room('103', 'Compact Solo Room', 'Standard', 2100, 1, 'Single', 180, 2, ['Work Desk'], 'An efficient room for solo travellers.', 'Maintenance'),
  room('104', 'Courtyard Twin Room', 'Standard', 3000, 2, 'Twin', 250, 3, ['Courtyard View'], 'A quiet ground-floor twin room opening towards the central courtyard.'),
  room('203', 'Deluxe Pool View', 'Deluxe', 5600, 3, 'King', 390, 5, ['Mini Bar', 'Pool View', 'Balcony'], 'King bed and a balcony overlooking the swimming pool.'),
  room('204', 'Business Deluxe Room', 'Deluxe', 4900, 2, 'King', 350, 6, ['Work Desk', 'Coffee Machine'], 'Built for work trips, with a large desk, ergonomic chair and coffee machine.'),
  room('302', 'Grand Family Room', 'Family', 7500, 6, 'King and Two Singles', 600, 1, ['Mini Fridge', 'Sofa Bed', 'Dining Table'], 'Generous space for up to six, with a king bed, two singles and a dining table.'),
  room('303', 'Family Garden Room', 'Family', 6200, 4, 'Two Double Beds', 480, 2, ['Mini Fridge', 'Garden View'], 'Two double beds and garden views for a relaxed family stay.'),
  room('403', 'Honeymoon Suite', 'Suite', 12500, 2, 'Super King', 680, 3, ['Bathtub', 'Balcony', 'Mini Bar'], 'A romantic suite with a canopy bed, soaking tub and private balcony.'),
];

const facility = (name, art, description) => ({ name, description, image: img(`facility-${art}`), status: 'Available' });

const facilities = [
  facility('Swimming Pool', 'pool', 'Temperature-controlled rooftop pool with loungers, open 6 AM to 9 PM.'),
  facility('Free Wi-Fi', 'wifi', 'High-speed internet in every room and public area at no extra cost.'),
  facility('Restaurant', 'restaurant', 'All-day dining with regional Rajasthani and international dishes.'),
  facility('Gym', 'gym', 'Cardio and strength equipment, open round the clock for guests.'),
  facility('Spa', 'spa', 'Relaxing massage and wellness therapies by trained therapists.'),
  facility('Parking', 'parking', 'Free covered parking with valet assistance.'),
  facility('Conference Room', 'conference', 'Meeting space for up to 60 people with projector and video conferencing.'),
  facility('Room Service', 'roomservice', 'Meals and refreshments delivered to your room, 24 hours a day.'),
  facility('Air Conditioning', 'ac', 'Individually controlled air conditioning in all rooms.'),
  facility('Laundry', 'laundry', 'Same-day laundry and pressing service.'),
  facility('24/7 Reception', 'reception', 'Our front desk team is available day and night.'),
  facility('Kids Play Area', 'kids', 'A supervised indoor play space with games and activities for children.'),
  facility('Airport Pickup', 'airport', 'Pre-arranged airport transfers, on request and at an extra charge.'),
  facility('Rooftop Lounge', 'lounge', 'Evening refreshments and city views on the terrace.'),
  facility('Banquet Hall', 'banquet', 'An elegant hall for weddings and celebrations of up to 250 guests.'),
];

module.exports = { rooms, facilities };
