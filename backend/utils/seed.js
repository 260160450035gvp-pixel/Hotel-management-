// Fills the database with sample data.  npm run seed        (only into an empty database)
//                                      npm run seed:reset  (deletes everything first)
//                                      npm run seed:add    (adds missing rooms/facilities, keeps data)
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Facility = require('../models/Facility');
const Contact = require('../models/Contact');
const { rooms, facilities } = require('./seedData');
const { calculatePrice, todayString } = require('./booking');

const addDays = (n) => new Date(new Date(`${todayString()}T00:00:00.000Z`).getTime() + n * 86400000);

// Adds only the sample rooms and facilities that are not already in the database.
async function addMissing() {
  await connectDB();
  const insert = async (Model, items, key) => {
    const existing = new Set(await Model.distinct(key));
    const missing = items.filter((item) => !existing.has(item[key]));
    await Model.insertMany(missing);
    return missing.length;
  };
  const addedRooms = await insert(Room, rooms, 'roomNumber');
  const addedFacilities = await insert(Facility, facilities, 'name');
  console.log(`Added ${addedRooms} rooms and ${addedFacilities} facilities.`);
}

async function seed() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, DEMO_USER_EMAIL, DEMO_USER_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env');
  }
  if (!DEMO_USER_EMAIL || !DEMO_USER_PASSWORD || DEMO_USER_PASSWORD.length < 8) {
    throw new Error('Set DEMO_USER_EMAIL and DEMO_USER_PASSWORD (8+ characters) in .env');
  }

  await connectDB();
  const models = [User, Room, Booking, Facility, Contact];
  if (process.argv.includes('--reset')) {
    await Promise.all(models.map((m) => m.deleteMany({})));
  } else if ((await User.countDocuments()) || (await Room.countDocuments())) {
    console.log('Database already has data. Run "npm run seed:reset" to erase and reseed.');
    return;
  }
  await Promise.all(models.map((m) => m.init())); // builds unique indexes

  await User.create({ name: 'Hotel Administrator', email: ADMIN_EMAIL, phone: '9000000001', password: ADMIN_PASSWORD, role: 'admin' });
  const guest = await User.create({ name: 'Demo Guest', email: DEMO_USER_EMAIL, phone: '9000000002', password: DEMO_USER_PASSWORD });
  const createdRooms = await Room.insertMany(rooms);
  await Facility.insertMany(facilities);

  const samples = [
    { room: 0, from: 5, nights: 2, status: 'Pending', payment: 'Unpaid' },
    { room: 2, from: 10, nights: 3, status: 'Confirmed', payment: 'Unpaid' },
    { room: 4, from: 15, nights: 1, status: 'Cancelled', payment: 'Unpaid' },
  ];
  await Booking.insertMany(
    samples.map((s, i) => {
      const room = createdRooms[s.room];
      return {
        ...calculatePrice(room.price, s.nights),
        userId: guest._id,
        roomId: room._id,
        roomSnapshot: { name: room.name, roomNumber: room.roomNumber, roomType: room.roomType },
        bookingId: `BK-SAMPLE-${i + 1}`,
        guestName: guest.name,
        guestEmail: guest.email,
        guestPhone: guest.phone,
        checkIn: addDays(s.from),
        checkOut: addDays(s.from + s.nights),
        guests: 1,
        bookingStatus: s.status,
        paymentStatus: s.payment,
        history: [{ status: s.status, by: 'Seed script' }],
      };
    })
  );
  await Contact.create({
    name: 'Priya Sharma',
    email: 'priya@example.com',
    phone: '9000000003',
    subject: 'Airport pickup',
    message: 'Do you provide airport pickup for late evening arrivals?',
  });

  console.log(`Seed complete: ${createdRooms.length} rooms, ${facilities.length} facilities.`);
  console.log(`Admin login: ${ADMIN_EMAIL}  |  Guest login: ${DEMO_USER_EMAIL}`);
  console.log('Passwords are the ones in your .env file.');
}

(process.argv.includes('--add') ? addMissing() : seed())
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
