const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
// Kubernetes liveness probe uses this!
app.get('/health', (req, res) => {
    res.json({ 
        status: 'UP',
        service: 'loan-app-backend',
        timestamp: new Date()
    });
});

// Readiness probe endpoint
// Kubernetes readiness probe uses this!
app.get('/ready', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({ 
            status: 'READY',
            database: 'connected'
        });
    } catch(err) {
        res.status(503).json({ 
            status: 'NOT READY',
            database: 'disconnected'
        });
    }
});

// ================================
// API 1 — Submit Loan Application
// ================================
app.post('/api/apply', async (req, res) => {
    
    try {
        const { 
            name, 
            phone, 
            bankAccount, 
            loanAmount 
        } = req.body;

        // Validation
        if(!name || !phone || !bankAccount || !loanAmount) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required!'
            });
        }

        if(phone.length !== 10) {
            return res.status(400).json({
                success: false,
                message: 'Phone must be 10 digits!'
            });
        }

        if(loanAmount < 1000) {
            return res.status(400).json({
                success: false,
                message: 'Minimum loan amount is ₹1000!'
            });
        }

        // Insert into database
        const [result] = await db.query(
            `INSERT INTO loan_applications 
             (name, phone, bank_account, loan_amount, status) 
             VALUES (?, ?, ?, ?, ?)`,
            [name, phone, bankAccount, loanAmount, 'PENDING']
        );

        // Get the auto generated ID
        const applicationId = result.insertId;

        console.log(`✅ New application submitted! ID: ${applicationId}`);

        // Return success with ID
        res.status(201).json({
            success: true,
            message: 'Application submitted successfully!',
            applicationId: applicationId
        });

    } catch(err) {
        console.error('❌ Error submitting application:', err);
        res.status(500).json({
            success: false,
            message: 'Server error! Please try again!'
        });
    }
});

// ================================
// API 2 — Check Loan Application
// ================================
app.get('/api/check/:id', async (req, res) => {
    
    try {
        const { id } = req.params;
        const { name } = req.query;

        if(!name) {
            return res.status(400).json({
                success: false,
                message: 'Name is required!'
            });
        }

        // Find application by ID and name
        const [rows] = await db.query(
            `SELECT * FROM loan_applications 
             WHERE id = ? AND LOWER(name) = LOWER(?)`,
            [id, name]
        );

        if(rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found! Check your ID and Name!'
            });
        }

        console.log(`✅ Application found! ID: ${id}`);

        res.json({
            success: true,
            application: rows[0]
        });

    } catch(err) {
        console.error('❌ Error fetching application:', err);
        res.status(500).json({
            success: false,
            message: 'Server error! Please try again!'
        });
    }
});

// ================================
// API 3 — Get All Applications
// (For testing purposes!)
// ================================
app.get('/api/applications', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM loan_applications ORDER BY created_at DESC'
        );
        res.json({
            success: true,
            count: rows.length,
            applications: rows
        });
    } catch(err) {
        res.status(500).json({
            success: false,
            message: 'Server error!'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Health check: http://localhost:${PORT}/health`);
    console.log(`🏦 Loan API ready!`);
});