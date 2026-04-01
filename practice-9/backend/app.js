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
        info: {
            title: 'API с Refresh-токенами — Магазин кроссовок',
            version: '1.0.0',
            description: 'Практика 9 — Refresh tokens',
        },
        servers: [{ url: `http://localhost:${port}` }],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        }
    },
    apis: ['./app.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ====================== ДАННЫЕ ======================
let users = [];
const refreshTokens = new Set();

// ====================== ФУНКЦИИ ======================
async function hashPassword(password) {
    return bcrypt.hash(password, 10);
}

async function verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
}

function generateAccessToken(user) {
    return jwt.sign({ id: user.id, username: user.username }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
}

function generateRefreshToken(user) {
    return jwt.sign({ id: user.id, username: user.username }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES_IN });
}

// ====================== МАРШРУТЫ ======================

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация пользователя
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username: { type: string, example: "ivan" }
 *               password: { type: string, example: "qwerty123" }
 *     responses:
 *       201: { description: Пользователь создан }
 *       400: { description: Некорректные данные }
 *       409: { description: Пользователь уже существует }
 */
app.post("/api/auth/register", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "username and password required" });

    if (users.some(u => u.username === username)) {
        return res.status(409).json({ error: "username already exists" });
    }

    const passwordHash = await hashPassword(password);
    const user = { id: nanoid(8), username, passwordHash };
    users.push(user);

    res.status(201).json({ id: user.id, username: user.username });
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вход в систему (возвращает access + refresh токены)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username: { type: string, example: "ivan" }
 *               password: { type: string, example: "qwerty123" }
 *     responses:
 *       200: { description: Успешный вход }
 *       401: { description: Неверные данные }
 */
app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "username and password required" });

    const user = users.find(u => u.username === username);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) return res.status(401).json({ error: "Invalid credentials" });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    refreshTokens.add(refreshToken);

    res.json({ accessToken, refreshToken, user: { id: user.id, username: user.username } });
});

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Обновление токенов (Refresh Token Rotation)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string, example: "eyJhbGciOi..." }
 *     responses:
 *       200: { description: Новая пара токенов }
 *       401: { description: Неверный refresh-токен }
 */
app.post("/api/auth/refresh", (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: "refreshToken is required" });

    if (!refreshTokens.has(refreshToken)) {
        return res.status(401).json({ error: "Invalid refresh token" });
    }

    try {
        const payload = jwt.verify(refreshToken, REFRESH_SECRET);
        const user = users.find(u => u.id === payload.id);
        if (!user) return res.status(401).json({ error: "User not found" });

        refreshTokens.delete(refreshToken);

        const newAccessToken = generateAccessToken(user);
        const newRefreshToken = generateRefreshToken(user);

        refreshTokens.add(newRefreshToken);

        res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired refresh token" });
    }
});

app.listen(port, () => {
    console.log(`✅ Практика 9 запущена: http://localhost:${port}`);
    console.log(`📖 Swagger: http://localhost:${port}/api-docs`);
});