const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./fleet.db', (err) => {
    if (err) {
        console.error('Error opening database', err);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

// ============ AUTH ENDPOINTS ============

// POST login
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;

    db.get("SELECT * FROM users WHERE username = ? AND password = ?", [username, password], (err, user) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!user) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        // If driver, get driver info
        if (user.role === 'driver' && user.driverId) {
            db.get("SELECT * FROM drivers WHERE id = ?", [user.driverId], (err, driver) => {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }
                res.json({
                    success: true,
                    user: {
                        id: user.id,
                        username: user.username,
                        role: user.role,
                        driverId: user.driverId,
                        driverInfo: driver
                    }
                });
            });
        } else {
            res.json({
                success: true,
                user: {
                    id: user.id,
                    username: user.username,
                    role: user.role
                }
            });
        }
    });
});

// ============ VEHICLES ENDPOINTS ============

// GET all vehicles
app.get('/api/vehicles', (req, res) => {
    db.all("SELECT * FROM vehicles", [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// POST update vehicle status and driver
app.post('/api/vehicles/:id/status', (req, res) => {
    const { status, driver, driverId } = req.body;
    const { id } = req.params;

    db.run(
        `UPDATE vehicles SET status = ?, driver = ?, driverId = ? WHERE id = ?`,
        [status, driver || '', driverId || null, id],
        function (err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            db.get("SELECT * FROM vehicles WHERE id = ?", [id], (err, row) => {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }
                res.json({ message: 'Vehicle updated', vehicle: row });
            });
        }
    );
});

// ============ DRIVERS ENDPOINTS ============

// GET all drivers
app.get('/api/drivers', (req, res) => {
    db.all("SELECT * FROM drivers", [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// GET driver by ID with stats
app.get('/api/drivers/:id', (req, res) => {
    const { id } = req.params;

    db.get("SELECT * FROM drivers WHERE id = ?", [id], (err, driver) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!driver) {
            res.status(404).json({ error: 'Driver not found' });
            return;
        }

        // Get driver's trips
        db.all("SELECT t.*, v.name as vehicleName FROM trips t LEFT JOIN vehicles v ON t.vehicleId = v.id WHERE t.driverId = ? ORDER BY t.startDate DESC", [id], (err, trips) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ ...driver, trips });
        });
    });
});

// ============ TRIPS ENDPOINTS ============

// GET all trips
app.get('/api/trips', (req, res) => {
    db.all(`
    SELECT t.*, v.name as vehicleName, d.name as driverName 
    FROM trips t 
    LEFT JOIN vehicles v ON t.vehicleId = v.id 
    LEFT JOIN drivers d ON t.driverId = d.id
    ORDER BY t.startDate DESC
  `, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// GET trips by driver
app.get('/api/trips/driver/:driverId', (req, res) => {
    const { driverId } = req.params;
    db.all(`
    SELECT t.*, v.name as vehicleName 
    FROM trips t 
    LEFT JOIN vehicles v ON t.vehicleId = v.id 
    WHERE t.driverId = ?
    ORDER BY t.startDate DESC
  `, [driverId], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
