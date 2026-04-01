const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

// ==================== CONFIG ====================
const JWT_SECRET = 'secret123';
const REFRESH_SECRET = 'refresh123';

// ==================== DB (SQLite) ====================
const DB_PATH = path.join(__dirname, 'db.sqlite');
const db = new sqlite3.Database(DB_PATH);

function dbRun(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) return reject(err);
            resolve(this);
        });
    });
}

function dbGet(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) return reject(err);
            resolve(row);
        });
    });
}

async function initDb() {
    await dbRun(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user',
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
    `);
}

// ==================== DATA ====================
let refreshTokens = [];

let sneakers = [
    {
        id: nanoid(8),
        name: "Nike Air Force 1",
        price: 8990,
        description: "Классические белые",
        image: "https://picsum.photos/id/1015/600/400"
    }
];

// ==================== SWAGGER ====================
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: { title: 'Sneaker Store API', version: '3.0.0' },
        servers: [{ url: `http://localhost:${PORT}` }]
    },
    apis: ['./app.js']
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerJsdoc(swaggerOptions)));

// ==================== HELPERS ====================
function generateTokens(user) {
    const accessToken = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
        { id: user.id },
        REFRESH_SECRET,
        { expiresIn: '7d' }
    );

    refreshTokens.push(refreshToken);

    return { accessToken, refreshToken };
}

// ==================== MIDDLEWARE ====================
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) return res.status(401).json({ error: 'Нет токена' });

    const token = authHeader.split(' ')[1];

    try {
        const user = jwt.verify(token, JWT_SECRET);
        req.user = user;
        next();
    } catch {
        res.status(401).json({ error: 'Неверный токен' });
    }
}

function adminOnly(req, res, next) {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Только для админа' });
    }
    next();
}

// ==================== AUTH ====================

// регистрация
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password, role } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'Введите username и password' });

        const normalizedRole = role === 'admin' || role === 'user' ? role : 'user';

        const existing = await dbGet('SELECT id FROM users WHERE username = ?', [username]);
        if (existing) return res.status(400).json({ error: 'Пользователь уже существует' });

        const hashed = await bcrypt.hash(password, 10);
        const id = nanoid();
        await dbRun(
            'INSERT INTO users (id, username, password_hash, role) VALUES (?, ?, ?, ?)',
            [id, username, hashed, normalizedRole]
        );

        res.json({ message: 'Регистрация успешна' });
    } catch (e) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// логин
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'Введите username и password' });

        const user = await dbGet(
            'SELECT id, username, password_hash as passwordHash, role FROM users WHERE username = ?',
            [username]
        );
        if (!user) return res.status(400).json({ error: 'Неверные данные' });

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return res.status(400).json({ error: 'Неверные данные' });

        const tokens = generateTokens({ id: user.id, username: user.username, role: user.role });
        res.json(tokens);
    } catch (e) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// refresh
app.post('/api/auth/refresh', async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken || !refreshTokens.includes(refreshToken)) {
        return res.status(401).json({ error: 'Нет доступа' });
    }

    try {
        const userData = jwt.verify(refreshToken, REFRESH_SECRET);
        const user = await dbGet('SELECT id, username, role FROM users WHERE id = ?', [userData.id]);
        if (!user) return res.status(401).json({ error: 'Нет доступа' });

        const tokens = generateTokens(user);
        res.json(tokens);
    } catch {
        res.status(401).json({ error: 'Невалидный refresh' });
    }
});

// ==================== SNEAKERS ====================

// получить все (публично)
app.get('/api/sneakers', (req, res) => {
    res.json(sneakers);
});

// добавить (только авторизованный)
app.post('/api/sneakers', authMiddleware, (req, res) => {
    const { name, price, description, image } = req.body;

    const sneaker = {
        id: nanoid(8),
        name,
        price: Number(price),
        description: description || "",
        image: image || ""
    };

    sneakers.push(sneaker);
    res.status(201).json(sneaker);
});

// обновить (только авторизованный)
app.patch('/api/sneakers/:id', authMiddleware, (req, res) => {
    const sneaker = sneakers.find(s => s.id === req.params.id);

    if (!sneaker) return res.status(404).json({ error: 'Не найдено' });

    Object.assign(sneaker, req.body);
    res.json(sneaker);
});

// удалить (только админ)
app.delete('/api/sneakers/:id', authMiddleware, adminOnly, (req, res) => {
    sneakers = sneakers.filter(s => s.id !== req.params.id);
    res.json({ message: 'Удалено' });
});

// ==================== PROFILE ====================

app.get('/api/me', authMiddleware, (req, res) => {
    res.json(req.user);
});

// ==================== START ====================

initDb()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`🚀 http://localhost:${PORT}`);
            console.log(`📖 Swagger: http://localhost:${PORT}/api-docs`);
            console.log(`🗄️ SQLite: ${DB_PATH}`);
        });
    })
    .catch((e) => {
        console.error('DB init failed', e);
        process.exit(1);
    });