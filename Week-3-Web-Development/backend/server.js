require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { connectDatabase, mongoose } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

if (!JWT_SECRET) console.warn('WARNING: JWT_SECRET is not configured. Authentication routes will be unavailable until configured.');

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.static(FRONTEND_DIR));

const productSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' },
    category: { type: String, default: 'Furniture' },
    description: { type: String, default: '' },
    sale_price: { type: Number, default: 0, min: 0 }
}, { timestamps: true });

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false }
}, { timestamps: true });

const orderSchema = new mongoose.Schema({
    order_number: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [{
        product_id: { type: Number, required: true },
        name: { type: String, required: true },
        unit_price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 }
    }],
    total: { type: Number, required: true, min: 0 },
    payment_method: { type: String, default: 'Not selected' },
    customer: {
        name: String, email: String, phone: String, address: String,
        city: String, state: String, pincode: String, notes: String
    },
    status: { type: String, default: 'Placed' }
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
const User = mongoose.models.User || mongoose.model('User', userSchema);
const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

const sampleProducts = [
    { id: 1, name: 'Modern Sofa', price: 45000, image: 'images/sofa.jpg', category: 'Sofa', description: 'A comfortable modern sofa designed for stylish living rooms.', sale_price: 39999 },
    { id: 2, name: 'Classic Dining Table', price: 38000, image: 'images/dining-table.jpg', category: 'Tables', description: 'Elegant dining table with a spacious wooden top.', sale_price: 32999 },
    { id: 3, name: 'Ergonomic Office Chair', price: 18000, image: 'images/office-chair.jpg', category: 'Chairs', description: 'Comfortable ergonomic chair suitable for work and study.', sale_price: 14999 },
    { id: 4, name: 'King Size Bed', price: 55000, image: 'images/bed.jpg', category: 'Beds', description: 'Premium king-size bed with a strong wooden frame.', sale_price: 49999 },
    { id: 5, name: 'Premium Wardrobe', price: 42000, image: 'images/wardrobe.jpg', category: 'Storage', description: 'Spacious wardrobe with modern storage compartments.', sale_price: 37999 },
    { id: 6, name: 'Wooden Bookshelf', price: 16000, image: 'images/bookshelf.jpg', category: 'Storage', description: 'Minimal wooden bookshelf for books and decorative items.', sale_price: 13999 },
    { id: 7, name: 'Coffee Table', price: 14000, image: 'images/coffee-table.jpg', category: 'Tables', description: 'Compact coffee table designed for modern living spaces.', sale_price: 11999 },
    { id: 8, name: 'Modern TV Unit', price: 28000, image: 'images/tv-unit.jpg', category: 'Storage', description: 'Modern TV unit with storage space and clean design.', sale_price: 23999 }
];

async function seedProductsIfEmpty() {
    const count = await Product.countDocuments();
    if (count === 0) {
        await Product.insertMany(sampleProducts);
        console.log(`Seeded ${sampleProducts.length} sample products.`);
    }
}

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { success: false, message: 'Too many attempts. Please try again later.' } });

function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token || !JWT_SECRET) return res.status(401).json({ success: false, message: 'Please login to continue.' });
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.authUserId = payload.sub;
        next();
    } catch (_) {
        return res.status(401).json({ success: false, message: 'Your session is invalid or expired. Please login again.' });
    }
}

app.get('/api/health', (_req, res) => res.json({ success: true, message: "Furnisher's Web API is running." }));

app.get('/api/products', async (_req, res) => {
    try {
        const products = await Product.find().select('-_id id name price image category description sale_price').sort({ id: 1 }).lean();
        res.json({ success: true, products });
    } catch (error) {
        console.error('Product list error:', error);
        res.status(500).json({ success: false, message: 'Unable to fetch products.' });
    }
});

app.get('/api/products/:id', async (req, res) => {
    try {
        const product = await Product.findOne({ id: Number(req.params.id) }).select('-_id id name price image category description sale_price').lean();
        if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
        res.json({ success: true, product });
    } catch (error) {
        console.error('Single product error:', error);
        res.status(500).json({ success: false, message: 'Unable to fetch product.' });
    }
});

app.post('/api/users/register', authLimiter, async (req, res) => {
    try {
        const name = String(req.body.name || '').trim();
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');
        if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
        if (name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, message: 'Please enter valid name and email details.' });
        if (password.length < 6 || password.length > 72) return res.status(400).json({ success: false, message: 'Password must contain 6 to 72 characters.' });
        if (await User.exists({ email })) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        const hashedPassword = await bcrypt.hash(password, 12);
        const user = await User.create({ name, email, password: hashedPassword });
        res.status(201).json({ success: true, message: 'Account created successfully.', user: { id: user.id, name: user.name, email: user.email } });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Unable to create account.' });
    }
});

app.post('/api/users/login', authLimiter, async (req, res) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');
        if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required.' });
        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        if (!JWT_SECRET) return res.status(500).json({ success: false, message: 'Authentication is not configured on the server.' });
        const token = jwt.sign({}, JWT_SECRET, { subject: user._id.toString(), expiresIn: '7d' });
        res.json({ success: true, message: 'Login successful.', token, user: { id: user._id.toString(), name: user.name, email: user.email } });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Unable to login.' });
    }
});

app.post('/api/orders', requireAuth, async (req, res) => {
    try {
        const { payment_method, checkout, items } = req.body;
        if (!Array.isArray(items) || items.length === 0 || items.length > 50) return res.status(400).json({ success: false, message: 'Valid cart items are required.' });
        const normalized = new Map();
        for (const item of items) {
            const productId = Number(item.product_id);
            const quantity = Number(item.quantity);
            if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return res.status(400).json({ success: false, message: 'Invalid product or quantity in cart.' });
            normalized.set(productId, (normalized.get(productId) || 0) + quantity);
        }
        const products = await Product.find({ id: { $in: [...normalized.keys()] } }).lean();
        if (products.length !== normalized.size) return res.status(400).json({ success: false, message: 'One or more cart products are unavailable.' });
        const orderItems = products.map(product => {
            const quantity = normalized.get(product.id);
            const unitPrice = product.sale_price > 0 && product.sale_price < product.price ? product.sale_price : product.price;
            return { product_id: product.id, name: product.name, unit_price: unitPrice, quantity };
        });
        const total = orderItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
        const user = await User.findById(req.authUserId).select('name email');
        if (!user) return res.status(401).json({ success: false, message: 'User account not found. Please login again.' });
        const orderNumber = `FUR-${Date.now().toString().slice(-8)}-${Math.floor(100 + Math.random() * 900)}`;
        const customerData = checkout || {};
        await Order.create({
            order_number: orderNumber,
            user: user._id,
            items: orderItems,
            total,
            payment_method: String(payment_method || 'Not selected').slice(0, 40),
            customer: {
                name: String(customerData.name || user.name).slice(0, 100),
                email: String(customerData.email || user.email).slice(0, 150),
                phone: String(customerData.phone || '').slice(0, 20),
                address: String(customerData.address || '').slice(0, 255),
                city: String(customerData.city || '').slice(0, 100),
                state: String(customerData.state || '').slice(0, 100),
                pincode: String(customerData.pincode || '').slice(0, 12),
                notes: String(customerData.notes || '').slice(0, 1000)
            }
        });
        res.status(201).json({ success: true, message: 'Order placed successfully.', order_number: orderNumber, total });
    } catch (error) {
        console.error('Order creation error:', error);
        res.status(500).json({ success: false, message: 'Unable to place order.' });
    }
});

app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

app.use((err, _req, res, _next) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
});

connectDatabase()
    .then(seedProductsIfEmpty)
    .then(() => app.listen(PORT, () => console.log(`Furnisher's Web running on port ${PORT}`)))
    .catch(error => {
        console.error('Application startup failed:', error.message);
        process.exit(1);
    });
