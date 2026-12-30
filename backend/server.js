
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const seedUsers = require("./config/seedUsers");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

let initializationPromise;

// Initialize database and seed users only once
const initializeDatabase = () => {
    if (!initializationPromise) {
        initializationPromise = (async () => {
            await connectDB();
            await seedUsers();
        })();
    }

    return initializationPromise;
};

// Initialize MongoDB before processing API requests
app.use(async (req, res, next) => {
    try {
        await initializeDatabase();
        next();
    } catch (error) {
        console.error("Database initialization failed:", error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Default Route
app.get("/", (req, res) => {
    res.send("Student CRUD REST API is Running");
});

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/students", require("./routes/studentRoutes"));

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
