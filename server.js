const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000; // Использует PORT из переменных окружения или 3000 по умолчанию

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Инициализация базы данных
const db = new sqlite3.Database('users.db', (err) => {
    if (err) {
        console.error('Ошибка подключения к базе данных:', err.message);
    } else {
        console.log('Подключено к базе данных SQLite');
        
        // Создание таблиц
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            password TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        
        db.run(`CREATE TABLE IF NOT EXISTS admin (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )`);
        
        // Создание администратора по умолчанию (логин: admin, пароль: admin123)
        const defaultAdminPassword = crypto.createHash('sha256').update('admin123').digest('hex');
        db.run(`INSERT OR IGNORE INTO admin (username, password) VALUES (?, ?)`, 
            ['admin', defaultAdminPassword], (err) => {
                if (err) {
                    console.error('Ошибка создания администратора:', err.message);
                } else {
                    console.log('Администратор создан: логин - admin, пароль - admin123');
                }
            });
    }
});

// Генерация токена
function generateToken() {
    return crypto.randomBytes(32).toString('hex');
}

// Хранение токенов (в продакшене использовать Redis или JWT)
const adminTokens = new Map();

// API: Сохранение данных пользователя
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Логин и пароль обязательны' });
    }
    
    db.run(`INSERT INTO users (username, password) VALUES (?, ?)`, 
        [username, password], 
        function(err) {
            if (err) {
                console.error('Ошибка сохранения пользователя:', err.message);
                return res.status(500).json({ error: 'Ошибка сохранения данных' });
            }
            
            res.json({ 
                success: true, 
                message: 'Данные успешно сохранены',
                id: this.lastID 
            });
        });
});

// API: Вход администратора
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Логин и пароль обязательны' });
    }
    
    const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
    
    db.get(`SELECT * FROM admin WHERE username = ? AND password = ?`, 
        [username, hashedPassword], 
        (err, row) => {
            if (err) {
                console.error('Ошибка проверки администратора:', err.message);
                return res.status(500).json({ error: 'Ошибка сервера' });
            }
            
            if (!row) {
                return res.status(401).json({ error: 'Неверный логин или пароль' });
            }
            
            const token = generateToken();
            adminTokens.set(token, { username: row.username, id: row.id });
            
            res.json({ 
                success: true, 
                token: token,
                message: 'Успешный вход' 
            });
        });
});

// Middleware для проверки токена администратора
function verifyAdminToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token || !adminTokens.has(token)) {
        return res.status(401).json({ error: 'Неавторизован' });
    }
    
    req.admin = adminTokens.get(token);
    next();
}

// API: Получение списка пользователей (только для администратора)
app.get('/api/admin/users', verifyAdminToken, (req, res) => {
    db.all(`SELECT * FROM users ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) {
            console.error('Ошибка получения пользователей:', err.message);
            return res.status(500).json({ error: 'Ошибка получения данных' });
        }
        
        res.json({ 
            success: true, 
            users: rows 
        });
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log('Откройте index.html в браузере');
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Ошибка закрытия базы данных:', err.message);
        } else {
            console.log('База данных закрыта');
        }
        process.exit(0);
    });
});

