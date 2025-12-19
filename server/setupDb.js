const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'fleet.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Drop existing tables
  db.run(`DROP TABLE IF EXISTS trips`);
  db.run(`DROP TABLE IF EXISTS service_log`);
  db.run(`DROP TABLE IF EXISTS vehicles`);
  db.run(`DROP TABLE IF EXISTS drivers`);
  db.run(`DROP TABLE IF EXISTS users`);

  // Create users table for authentication
  db.run(`CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT,
    driverId INTEGER
  )`);

  // Create drivers table
  db.run(`CREATE TABLE drivers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT,
    email TEXT,
    avatar TEXT,
    rating REAL,
    totalTrips INTEGER,
    totalEarnings REAL,
    status TEXT
  )`);

  // Create vehicles table with Bishkek coordinates
  db.run(`CREATE TABLE vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    plate TEXT,
    status TEXT,
    driver TEXT,
    driverId INTEGER,
    image TEXT,
    latitude REAL,
    longitude REAL,
    mileage INTEGER,
    lastServiceDate TEXT
  )`);

  // Create service_log table
  db.run(`CREATE TABLE service_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicleId INTEGER,
    serviceType TEXT,
    date TEXT,
    cost REAL,
    description TEXT
  )`);

  // Create trips table
  db.run(`CREATE TABLE trips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicleId INTEGER,
    driverId INTEGER,
    startDate TEXT,
    endDate TEXT,
    earnings REAL,
    distance REAL
  )`);

  // Seed users (admin and drivers)
  const users = [
    { username: 'admin', password: 'admin123', role: 'admin', driverId: null },
    { username: 'driver1', password: 'driver123', role: 'driver', driverId: 1 },
    { username: 'driver2', password: 'driver123', role: 'driver', driverId: 2 },
    { username: 'driver3', password: 'driver123', role: 'driver', driverId: 3 },
  ];

  const stmtUsers = db.prepare("INSERT INTO users (username, password, role, driverId) VALUES (?, ?, ?, ?)");
  users.forEach(u => stmtUsers.run(u.username, u.password, u.role, u.driverId));
  stmtUsers.finalize();

  // Seed drivers
  const drivers = [
    { name: 'Алексей Иванов', phone: '+996 555 123 456', email: 'alexey@fleet.kg', avatar: 'https://randomuser.me/api/portraits/men/32.jpg', rating: 4.8, totalTrips: 156, totalEarnings: 89500, status: 'active' },
    { name: 'Елена Смирнова', phone: '+996 555 234 567', email: 'elena@fleet.kg', avatar: 'https://randomuser.me/api/portraits/women/44.jpg', rating: 4.9, totalTrips: 203, totalEarnings: 124000, status: 'active' },
    { name: 'Бакыт Асанов', phone: '+996 555 345 678', email: 'bakyt@fleet.kg', avatar: 'https://randomuser.me/api/portraits/men/45.jpg', rating: 4.6, totalTrips: 89, totalEarnings: 52000, status: 'active' },
    { name: 'Айгуль Токтогулова', phone: '+996 555 456 789', email: 'aigul@fleet.kg', avatar: 'https://randomuser.me/api/portraits/women/68.jpg', rating: 4.7, totalTrips: 112, totalEarnings: 67500, status: 'inactive' },
    { name: 'Нурлан Жумабеков', phone: '+996 555 567 890', email: 'nurlan@fleet.kg', avatar: 'https://randomuser.me/api/portraits/men/22.jpg', rating: 4.5, totalTrips: 78, totalEarnings: 45000, status: 'active' },
  ];

  const stmtDrivers = db.prepare("INSERT INTO drivers (name, phone, email, avatar, rating, totalTrips, totalEarnings, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  drivers.forEach(d => stmtDrivers.run(d.name, d.phone, d.email, d.avatar, d.rating, d.totalTrips, d.totalEarnings, d.status));
  stmtDrivers.finalize();

  // Vehicles with Bishkek, Kyrgyzstan coordinates and working images
  const vehicles = [
    {
      name: 'Toyota Camry',
      plate: '01 KG 777 ABC',
      status: 'available',
      driver: '',
      driverId: null,
      image: 'https://images.unsplash.com/photo-1621007947382-bb3c3968e3cc?w=600&h=400&fit=crop',
      latitude: 42.8746,
      longitude: 74.5698,
      mileage: 45000,
      lastServiceDate: '2024-11-15'
    },
    {
      name: 'BMW 5 Series',
      plate: '01 KG 555 BMW',
      status: 'busy',
      driver: 'Алексей Иванов',
      driverId: 1,
      image: 'https://images.unsplash.com/photo-1555215695-3004980adade?w=600&h=400&fit=crop',
      latitude: 42.8821,
      longitude: 74.5821,
      mileage: 78000,
      lastServiceDate: '2024-09-20'
    },
    {
      name: 'Mercedes-Benz E-Class',
      plate: '01 KG 300 MER',
      status: 'available',
      driver: '',
      driverId: null,
      image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=600&h=400&fit=crop',
      latitude: 42.8656,
      longitude: 74.5889,
      mileage: 32000,
      lastServiceDate: '2024-12-01'
    },
    {
      name: 'Honda Accord',
      plate: '01 KG 999 HON',
      status: 'available',
      driver: '',
      driverId: null,
      image: 'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?w=600&h=400&fit=crop',
      latitude: 42.8612,
      longitude: 74.5524,
      mileage: 15000,
      lastServiceDate: '2024-10-05'
    },
    {
      name: 'Hyundai Sonata',
      plate: '01 KG 420 HYU',
      status: 'busy',
      driver: 'Елена Смирнова',
      driverId: 2,
      image: 'https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=600&h=400&fit=crop',
      latitude: 42.8789,
      longitude: 74.6012,
      mileage: 52000,
      lastServiceDate: '2024-08-10'
    },
    {
      name: 'Kia K5',
      plate: '01 KG 100 KIA',
      status: 'maintenance',
      driver: '',
      driverId: null,
      image: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=600&h=400&fit=crop',
      latitude: 42.8534,
      longitude: 74.5756,
      mileage: 95000,
      lastServiceDate: '2024-06-15'
    }
  ];

  const stmtVehicles = db.prepare("INSERT INTO vehicles (name, plate, status, driver, driverId, image, latitude, longitude, mileage, lastServiceDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  vehicles.forEach(v => stmtVehicles.run(v.name, v.plate, v.status, v.driver, v.driverId, v.image, v.latitude, v.longitude, v.mileage, v.lastServiceDate));
  stmtVehicles.finalize();

  // Seed trips
  const trips = [
    { vehicleId: 2, driverId: 1, startDate: '2024-12-15 08:00', endDate: '2024-12-15 12:00', earnings: 2500, distance: 45 },
    { vehicleId: 5, driverId: 2, startDate: '2024-12-14 09:00', endDate: '2024-12-14 14:00', earnings: 3200, distance: 62 },
    { vehicleId: 1, driverId: 3, startDate: '2024-12-13 10:00', endDate: '2024-12-13 15:00', earnings: 2800, distance: 51 },
    { vehicleId: 3, driverId: 1, startDate: '2024-12-12 07:00', endDate: '2024-12-12 11:00', earnings: 2100, distance: 38 },
    { vehicleId: 4, driverId: 2, startDate: '2024-12-11 14:00', endDate: '2024-12-11 18:00', earnings: 1900, distance: 35 },
  ];

  const stmtTrips = db.prepare("INSERT INTO trips (vehicleId, driverId, startDate, endDate, earnings, distance) VALUES (?, ?, ?, ?, ?, ?)");
  trips.forEach(t => stmtTrips.run(t.vehicleId, t.driverId, t.startDate, t.endDate, t.earnings, t.distance));
  stmtTrips.finalize();

  // Seed service logs
  const serviceLogs = [
    { vehicleId: 1, serviceType: 'Замена масла', date: '2024-11-15', cost: 2500, description: 'Замена масла и фильтров' },
    { vehicleId: 2, serviceType: 'Шиномонтаж', date: '2024-09-20', cost: 1500, description: 'Сезонная замена шин' },
    { vehicleId: 6, serviceType: 'Капремонт', date: '2024-06-15', cost: 45000, description: 'Капитальный ремонт двигателя' },
  ];

  const stmtLog = db.prepare("INSERT INTO service_log (vehicleId, serviceType, date, cost, description) VALUES (?, ?, ?, ?, ?)");
  serviceLogs.forEach(log => stmtLog.run(log.vehicleId, log.serviceType, log.date, log.cost, log.description));
  stmtLog.finalize();

  console.log('Database initialized with users, drivers, vehicles, trips, and service logs.');
});

db.close();
