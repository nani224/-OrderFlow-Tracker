import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import connectDB from './src/connection.js';
import User from './src/models/User.js';
import Restaurant from './src/models/Restaurant.js';
import Driver from './src/models/Driver.js';
import Order from './src/models/Order.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, 'data', 'routesync-demo.json');
const app = express();
const PORT = Number(process.env.PORT || 5000);
let mongoReady = false;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json());

const seedRestaurants = [
  { name: 'Spice Garden', cuisine: 'Indian', rating: 4.8, prepTimeMinutes: 18, priceForTwo: 420, location: { lat: 28.6186, lng: 77.2094, address: 'Connaught Place' }, image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80' },
  { name: 'Urban Pizza Co.', cuisine: 'Italian', rating: 4.6, prepTimeMinutes: 16, priceForTwo: 520, location: { lat: 28.6215, lng: 77.2131, address: 'Janpath Market' }, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80' },
  { name: 'Cafe Metro', cuisine: 'Cafe', rating: 4.7, prepTimeMinutes: 12, priceForTwo: 330, location: { lat: 28.6154, lng: 77.2187, address: 'Barakhamba Road' }, image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80' },
  { name: 'Green Bowl', cuisine: 'Healthy', rating: 4.9, prepTimeMinutes: 14, priceForTwo: 390, location: { lat: 28.6264, lng: 77.2058, address: 'Rajiv Chowk' }, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80' },
];

const seedDrivers = [
  { name: 'Rajesh Kumar', vehicleType: 'Bike', vehicleNumber: 'DL 01 RS 2026', status: 'idle', rating: 4.9, location: { lat: 28.6139, lng: 77.209 } },
  { name: 'Neha Singh', vehicleType: 'Scooter', vehicleNumber: 'DL 02 NX 8891', status: 'idle', rating: 4.8, location: { lat: 28.618, lng: 77.215 } },
  { name: 'Aman Verma', vehicleType: 'Auto', vehicleNumber: 'DL 03 AV 5501', status: 'idle', rating: 4.7, location: { lat: 28.61, lng: 77.205 } },
];

function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

const demoState = {
  users: [{ _id: 'u1', name: 'Demo User', email: 'demo@routesync.app', phone: '9876543210', passwordHash: hashPassword('password123'), ecoPoints: 250 }],
  restaurants: seedRestaurants.map((item, index) => ({ ...item, _id: `r${index + 1}`, isOpen: true })),
  drivers: seedDrivers.map((item, index) => ({ ...item, _id: `d${index + 1}`, currentQueue: [], earningsToday: 2450 + index * 170, tripsToday: 12 - index })),
  orders: [],
};

const publicUser = (user) => ({ _id: user._id, name: user.name, email: user.email, phone: user.phone, ecoPoints: user.ecoPoints || 0, isVerified: true });
const makeId = (prefix) => `${prefix}${Date.now()}${crypto.randomBytes(3).toString('hex')}`;

async function loadDemoStore() {
  try {
    const raw = await fs.readFile(dataFile, 'utf8');
    return JSON.parse(raw);
  } catch {
    await saveDemoStore(demoState);
    return structuredClone(demoState);
  }
}

async function saveDemoStore(state) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(state, null, 2));
}

function buildQueue(type, pickup, dropoff, restaurant) {
  if (type === 'combo') {
    return [
      { type: 'food_pickup', location: restaurant?.location || { lat: 28.6186, lng: 77.2094, address: 'Restaurant pickup' }, status: 'pending' },
      { type: 'rider_pickup', location: pickup, status: 'pending' },
      { type: 'rider_drop', location: dropoff, status: 'pending' },
      { type: 'food_drop', location: dropoff, status: 'pending' },
    ];
  }
  return [
    { type: 'rider_pickup', location: pickup, status: 'pending' },
    { type: 'rider_drop', location: dropoff, status: 'pending' },
  ];
}

function buildTimeline(type) {
  const labels = type === 'combo'
    ? ['Driver assigned', 'Food pickup', 'Rider pickup', 'Rider drop', 'Food handoff']
    : ['Driver assigned', 'Rider pickup', 'Rider drop'];
  return labels.map((label, index) => ({ label, status: index === 0 ? 'active' : 'pending', timestamp: index === 0 ? new Date() : null }));
}

async function bootstrapMongo() {
  if (await Restaurant.countDocuments() === 0) await Restaurant.insertMany(seedRestaurants);
  if (await Driver.countDocuments() === 0) await Driver.insertMany(seedDrivers);
  if (!(await User.findOne({ email: 'demo@routesync.app' }))) {
    await User.create({ name: 'Demo User', email: 'demo@routesync.app', phone: '9876543210', passwordHash: hashPassword('password123'), ecoPoints: 250 });
  }
}

app.get('/api/health', async (_req, res) => {
  res.json({ ok: true, database: mongoReady ? 'mongodb' : 'json-demo', port: PORT, timestamp: new Date().toISOString() });
});

app.post('/api/auth/signup', async (req, res) => {
  const { name, fullName, email, phone = '', password } = req.body;
  if (!email || !password || !(name || fullName)) return res.status(400).json({ error: 'Name, email, and password are required.' });

  const payload = { name: name || fullName, email: email.toLowerCase(), phone, passwordHash: hashPassword(password), ecoPoints: 0 };
  if (mongoReady) {
    const existing = await User.findOne({ email: payload.email });
    if (existing) return res.status(409).json({ error: 'Account already exists. Please sign in.' });
    const user = await User.create(payload);
    return res.status(201).json({ user: publicUser(user) });
  }

  const db = await loadDemoStore();
  if (db.users.some((user) => user.email === payload.email)) return res.status(409).json({ error: 'Account already exists. Please sign in.' });
  const user = { ...payload, _id: makeId('u') };
  db.users.push(user);
  await saveDemoStore(db);
  res.status(201).json({ user: publicUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
  const passwordHash = hashPassword(password);

  if (mongoReady) {
    const user = await User.findOne({ email: email.toLowerCase(), passwordHash });
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });
    return res.json({ user: publicUser(user) });
  }

  const db = await loadDemoStore();
  const user = db.users.find((item) => item.email === email.toLowerCase() && item.passwordHash === passwordHash);
  if (!user) return res.status(401).json({ error: 'Invalid email or password.' });
  res.json({ user: publicUser(user) });
});

app.get('/api/restaurants', async (_req, res) => {
  const restaurants = mongoReady ? await Restaurant.find({ isOpen: true }).sort({ rating: -1 }) : (await loadDemoStore()).restaurants;
  res.json(restaurants);
});

app.get('/api/dashboard', async (_req, res) => {
  if (mongoReady) {
    const [orders, drivers, restaurants] = await Promise.all([Order.find().sort({ createdAt: -1 }).limit(5), Driver.find(), Restaurant.find()]);
    const revenue = orders.reduce((sum, order) => sum + (order.transaction?.totalFare || 0), 0);
    return res.json({ orders, drivers, restaurants, metrics: { revenue, orders: orders.length, driversOnline: drivers.filter((driver) => driver.status !== 'idle').length } });
  }
  const db = await loadDemoStore();
  const revenue = db.orders.reduce((sum, order) => sum + (order.transaction?.totalFare || 0), 0);
  res.json({ orders: db.orders.slice(-5).reverse(), drivers: db.drivers, restaurants: db.restaurants, metrics: { revenue, orders: db.orders.length, driversOnline: db.drivers.filter((driver) => driver.status !== 'idle').length } });
});

app.post('/api/bookings', async (req, res) => {
  const { userId, type = 'ride', pickup, dropoff, transaction = {}, restaurantId } = req.body;
  if (!pickup || !dropoff) return res.status(400).json({ error: 'Pickup and dropoff are required.' });

  const totalFare = transaction.totalFare ?? ((transaction.baseFare || 150) + (transaction.deliveryFee || 0) - (transaction.comboDiscount || 0));
  const normalizedTransaction = { baseFare: transaction.baseFare || 150, deliveryFee: transaction.deliveryFee || 0, comboDiscount: transaction.comboDiscount || 0, totalFare, ecoPointsEarned: transaction.ecoPointsEarned || 0, paymentStatus: 'pending' };

  if (mongoReady) {
    const session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        const restaurant = restaurantId ? await Restaurant.findById(restaurantId).session(session) : await Restaurant.findOne().session(session);
        const driver = await Driver.findOne({ status: 'idle' }).session(session);
        if (!driver) throw new Error('No drivers available right now.');
        driver.status = type === 'combo' ? 'dual-mode' : 'active';
        driver.currentQueue = buildQueue(type, pickup, dropoff, restaurant);
        await driver.save({ session });
        const [order] = await Order.create([{
          userId: userId || undefined,
          driverId: driver._id,
          restaurantId: type === 'combo' ? restaurant?._id : null,
          type,
          status: 'accepted',
          pickup,
          dropoff,
          transaction: normalizedTransaction,
          qrCodeString: `RS-${Date.now()}`,
          timeline: buildTimeline(type),
        }], { session });
        result = { order, driver };
      });
      return res.status(201).json(result);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    } finally {
      await session.endSession();
    }
  }

  const db = await loadDemoStore();
  const driver = db.drivers.find((item) => item.status === 'idle') || db.drivers[0];
  const restaurant = db.restaurants.find((item) => item._id === restaurantId) || db.restaurants[0];
  driver.status = type === 'combo' ? 'dual-mode' : 'active';
  driver.currentQueue = buildQueue(type, pickup, dropoff, restaurant);
  const order = { _id: makeId('o'), userId, driverId: driver._id, restaurantId: type === 'combo' ? restaurant._id : null, type, status: 'accepted', pickup, dropoff, transaction: normalizedTransaction, qrCodeString: `RS-${Date.now()}`, timeline: buildTimeline(type), createdAt: new Date().toISOString() };
  db.orders.push(order);
  await saveDemoStore(db);
  res.status(201).json({ order, driver, restaurant });
});

app.post('/api/payments/:orderId', async (req, res) => {
  const { method = 'upi' } = req.body;
  const transactionId = `TXN-${Date.now()}`;
  if (mongoReady) {
    const order = await Order.findByIdAndUpdate(req.params.orderId, { 'transaction.paymentStatus': 'paid', 'transaction.paymentMethod': method, 'transaction.transactionId': transactionId }, { new: true });
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    return res.json({ order, transactionId });
  }
  const db = await loadDemoStore();
  const order = db.orders.find((item) => item._id === req.params.orderId || item.qrCodeString === req.params.orderId);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  order.transaction.paymentStatus = 'paid';
  order.transaction.paymentMethod = method;
  order.transaction.transactionId = transactionId;
  await saveDemoStore(db);
  res.json({ order, transactionId });
});

app.patch('/api/driver-status/:id', async (req, res) => {
  const { stepIndex = 0 } = req.body;
  if (mongoReady) {
    const driver = await Driver.findById(req.params.id);
    if (!driver) return res.status(404).json({ error: 'Driver not found.' });
    if (driver.currentQueue[stepIndex]) driver.currentQueue[stepIndex].status = 'completed';
    if (driver.currentQueue.every((step) => step.status === 'completed')) {
      driver.status = 'idle';
      driver.earningsToday += 180;
      driver.tripsToday += 1;
    }
    await driver.save();
    return res.json(driver);
  }
  const db = await loadDemoStore();
  const driver = db.drivers.find((item) => item._id === req.params.id);
  if (!driver) return res.status(404).json({ error: 'Driver not found.' });
  if (driver.currentQueue[stepIndex]) driver.currentQueue[stepIndex].status = 'completed';
  if (driver.currentQueue.every((step) => step.status === 'completed')) driver.status = 'idle';
  await saveDemoStore(db);
  res.json(driver);
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Unexpected server error.' });
});

mongoReady = await connectDB();
if (mongoReady) await bootstrapMongo();
app.listen(PORT, () => console.log(`Routesync API running on http://localhost:${PORT} (${mongoReady ? 'MongoDB' : 'JSON demo store'})`));
