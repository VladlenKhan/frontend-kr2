const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// ====================== НАСТРОЙКИ ======================
const ACCESS_SECRET = "access-secret-2026";
const REFRESH_SECRET = "refresh-secret-2026";
const ACCESS_EXPIRES_IN = "15m";
const REFRESH_EXPIRES_IN = "7d";

// ====================== SWAGGER ======================
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: { title: 'RBAC — Магазин кроссовок', version: '1.0.0' },
        servers: [{ url: `http://localhost:${port}` }],
        components: {
            securitySchemes: {
                bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
            }
        }
    },
    apis: ['./app.js'],
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerJsdoc(swaggerOptions)));

// ====================== ДАННЫЕ ======================
let users = [];
const refreshTokens = new Set();

// ====================== ФУНКЦИИ ======================
async function hashPassword(password) { return bcrypt.hash(password, 10); }
async function verifyPassword(password, hash) { return bcrypt.compare(password, hash); }

function generateAccessToken(user) {
    return jwt.sign({ id: user.id, username: user.username, role: user.role }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
}

function generateRefreshToken(user) {
    return jwt.sign({ id: user.id, username: user.username, role: user.role }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES_IN });
}

// ====================== MIDDLEWARE ======================
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Missing or invalid token" });
    }
    const token = authHeader.split(" ")[1];
    try {
        req.user = jwt.verify(token, ACCESS_SECRET);
        next();
    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}

function roleMiddleware(allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: "Forbidden: insufficient permissions" });
        }
        next();
    };
}

// ====================== МАРШРУТЫ ======================

app.post("/api/auth/register", async (req, res) => {
    const { username, password, role = "user" } = req.body;
    if (!username || !password) return res.status(400).json({ error: "username and password required" });

    if (users.some(u => u.username === username)) return res.status(409).json({ error: "username already exists" });

    const passwordHash = await hashPassword(password);
    const user = { id: nanoid(8), username, passwordHash, role };
    users.push(user);

    res.status(201).json({ id: user.id, username: user.username, role: user.role });
});

app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
        return res.status(401).json({ error: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    refreshTokens.add(refreshToken);

    res.json({ accessToken, refreshToken, user: { id: user.id, username: user.username, role: user.role } });
});

app.post("/api/auth/refresh", (req, res) => { /* код из практики 9 */ });

app.get("/api/auth/me", authMiddleware, (req, res) => {
    res.json({ user: req.user });
});

// Защищённые маршруты товаров
app.get("/api/products", authMiddleware, (req, res) => res.json([{ id: 1, name: "Nike Air Force 1", price: 8990 }]));

app.post("/api/products", authMiddleware, roleMiddleware(["seller", "admin"]), (req, res) => {
    res.status(201).json({ message: "Товар добавлен (только для seller и admin)" });
});

app.listen(port, () => {
    console.log(`✅ Практика 11 (RBAC) запущена: http://localhost:${port}`);
    console.log(`📖 Swagger: http://localhost:${port}/api-docs`);
});