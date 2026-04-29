const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());
app.use(express.static('public'));

const db = new sqlite3.Database('./database.db');

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT, description TEXT, price INTEGER,
        image TEXT, label TEXT, inStock INTEGER, featured INTEGER,
        dimensions TEXT, weight TEXT
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderNumber TEXT, customerName TEXT, customerPhone TEXT,
        customerEmail TEXT, comment TEXT, items TEXT, total INTEGER
    )`);
});

db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (row && row.count === 0) {
        const stmt = db.prepare(`INSERT INTO products (title, description, price, dimensions, weight, image, label, inStock, featured) 
                                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        
        stmt.run('Морская волна', 'Эпоксидная смола с эффектом морской волны', 8900, '60?40 см', '2.4 кг', 'https://images.pexels.com/photos/4045034/pexels-photo-4045034.jpeg', 'hit', 1, 1);
        stmt.run('Золотое сияние', 'Интерьерное панно с добавлением золотой потали', 14500, '80?50 см', '3.8 кг', 'https://images.pexels.com/photos/4045034/pexels-photo-4045034.jpeg', 'new', 1, 1);
        stmt.run('Лазурный берег', 'Панно, вдохновлённое Азовским морем', 12400, '70?45 см', '3.2 кг', 'https://images.pexels.com/photos/4045034/pexels-photo-4045034.jpeg', 'limited', 1, 1);
        
        stmt.finalize();
        console.log('? 3 товара добавлены');
    }
});

app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products WHERE inStock = 1 ORDER BY featured DESC", (err, rows) => {
        res.json(rows || []);
    });
});

app.get('/api/backgrounds', (req, res) => {
    res.json([
        { id: 0, url: 'https://images.pexels.com/photos/189349/pexels-photo-189349.jpeg', sortOrder: 0 },
        { id: 1, url: 'https://images.pexels.com/photos/994605/pexels-photo-994605.jpeg', sortOrder: 1 },
        { id: 2, url: 'https://images.pexels.com/photos/3601425/pexels-photo-3601425.jpeg', sortOrder: 2 }
    ]);
});

app.get('/api/info', (req, res) => {
    res.json({
        address: 'Ейск, Таганрогская набережная, 15',
        phone: '+7 (861) 123-45-67',
        email: 'info@mirbleska.ru',
        heroSubtitle: 'Студия эпоксидной смолы',
        heroTitle: 'Искусство в каждой детали',
        heroDescription: 'Эксклюзивные изделия ручной работы',
        footerCopyright: '© 2025 Мир Блеска',
        footerLocation: 'Сделано в Ейске'
    });
});

app.post('/api/orders', (req, res) => {
    const { customerName, customerPhone, customerEmail, comment, items, total } = req.body;
    const orderNumber = 'ORD' + Date.now();
    
    db.run(`INSERT INTO orders (orderNumber, customerName, customerPhone, customerEmail, comment, items, total) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderNumber, customerName, customerPhone, customerEmail || null, comment || null, JSON.stringify(items), total],
        function(err) {
            if (err) {
                console.error('Order error:', err);
                res.status(500).json({ error: 'Database error' });
                return;
            }
            
            console.log(`\n?? НОВЫЙ ЗАКАЗ!`);
            console.log(`?? Номер: ${orderNumber}`);
            console.log(`?? Клиент: ${customerName}`);
            console.log(`?? Телефон: ${customerPhone}`);
            if (customerEmail) console.log(`?? Email: ${customerEmail}`);
            if (comment) console.log(`?? Комментарий: ${comment}`);
            console.log(`?? Товары:`);
            items.forEach(i => console.log(`   - ${i.title} x${i.quantity} = ${i.price * i.quantity}?`));
            console.log(`?? Итого: ${total}?`);
            console.log(`? Заказ сохранён`);
            console.log(`???????????????????????????????????????\n`);
            
            res.json({ success: true, orderNumber: orderNumber });
        });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`
г============================================¬
¦     ?? МИР БЛЕСКА - Сервер запущен! ??    ¦
¦============================================¦
¦  ?? http://localhost:${PORT}                ¦
¦  ?? База данных: SQLite                   ¦
¦  ?? Заказы сохраняются                   ¦
L============================================-
    `);
});