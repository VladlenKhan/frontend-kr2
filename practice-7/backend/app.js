const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// ====================== SWAGGER ======================
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Авторизации — Магазин кроссовок',
            version: '1.0.0',
            description: 'Практика 7 — bcrypt + регистрация + логин',
        },
        servers: [{ url: `http://localhost:${port}` }],
    },
    apis: ['./app.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ====================== ДАННЫЕ ======================
let users = [];

// ====================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ======================
async function hashPassword(password) {
    const rounds = 10; // рекомендуемое значение
    return bcrypt.hash(password, rounds);
}

async function verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
}

// ====================== МАРШРУТЫ ======================

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация нового пользователя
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
 */
app.post("/api/auth/register", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "username and password are required" });
    }

    const exists = users.some(u => u.username === username);
    if (exists) {
        return res.status(409).json({ error: "username already exists" });
    }

    const passwordHash = await hashPassword(password);

    const user = {
        id: nanoid(8),
        username,
        passwordHash,
    };

    users.push(user);

    res.status(201).json({
        id: user.id,
        username: user.username,
    });
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вход в систему
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username: { type: string }
 *               password: { type: string }
 *     responses:
 *       200: { description: Успешный вход }
 *       401: { description: Неверные данные }
 */
app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "username and password are required" });
    }

    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
    }

    res.json({
        message: "Login successful",
        user: { id: user.id, username: user.username },
    });
});

app.listen(port, () => {
    console.log(`✅ Практика 7 запущена: http://localhost:${port}`);
    console.log(`📖 Swagger: http://localhost:${port}/api-docs`);
});