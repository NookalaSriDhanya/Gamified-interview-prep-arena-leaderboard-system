const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));


const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'interview_prep_arena'
});


db.getConnection()
    .then(() => console.log('✅ MySQL Database Connected Successfully!'))
    .catch(err => console.error('❌ Database Connection Failed:', err));


app.get('/api/users', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM users_profile ORDER BY total_points DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('❌ Database Fetch Error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch users' });
    }
});


app.post('/api/users', async (req, res) => {
    try {
        const { username, current_streak, total_points } = req.body;
        const query = 'INSERT INTO users_profile (username, current_streak, total_points) VALUES (?, ?, ?)';
        await db.query(query, [username, current_streak, total_points]);
        res.json({ success: true, message: 'User added successfully!' });
    } catch (error) {
        console.error('❌ Database Insert Error:', error);
        res.status(500).json({ success: false, message: 'Failed to add user' });
    }
});


app.put('/api/users/:id/increment', async (req, res) => {
    try {
        const userId = req.params.id;
        
    
        const updateQuery = `
            UPDATE users_profile 
            SET current_streak = current_streak + 1, 
                total_points = total_points + 50 
            WHERE user_id = ?
        `;
        const [result] = await db.query(updateQuery, [userId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        
        const [rows] = await db.query('SELECT * FROM users_profile ORDER BY total_points DESC');
        
        
        res.json({ success: true, message: 'Streak updated!', data: rows });

    } catch (error) {
        console.error('❌ Database Update Error:', error);
        res.status(500).json({ success: false, message: 'Failed to update streak' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});