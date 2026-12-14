const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 9002;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); // Serve static files (HTML, CSS, JS)

// In-memory storage (in real app, you'd use a database)
let users = [];
let content = [];
let truthTables = [];

// Routes

// Home
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Register user
app.post('/api/register', (req, res) => {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create new user
    const newUser = {
        id: Date.now(),
        name,
        email,
        password // In real app, you should hash this!
    };

    users.push(newUser);
    res.json({ success: true, message: 'Registration successful!', user: { id: newUser.id, name, email } });
});

// Login user
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({ success: true, message: 'Login successful!', user: { id: user.id, name: user.name, email: user.email } });
});

// Get content
app.get('/api/content', (req, res) => {
    res.json(content);
});

// Add content
app.post('/api/content', (req, res) => {
    const newContent = {
        id: Date.now(),
        ...req.body,
        date: new Date().toLocaleDateString()
    };
    content.unshift(newContent);
    res.json({ success: true, content: newContent });
});

// Get truth tables
app.get('/api/truth-tables', (req, res) => {
    res.json(truthTables);
});

// Add truth table
app.post('/api/truth-tables', (req, res) => {
    const newTable = {
        id: Date.now(),
        ...req.body,
        date: new Date().toLocaleDateString()
    };
    truthTables.unshift(newTable);
    res.json({ success: true, table: newTable });
});

// Start server
app.listen(PORT, () => {
    console.log(`Truth Ledger server running at http://localhost:${PORT}`);
});
