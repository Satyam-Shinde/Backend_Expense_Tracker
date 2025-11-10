jest.setTimeout(30000);
require('dotenv').config({ path: './.env' });

const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');

beforeAll(async () => {
    const uri =
        process.env.MONGO_URI_TEST ||
        'mongodb+srv://trysatyam93:v-uKPgcDGD6u4KP@cluster0.rmn3c.mongodb.net/expense_tracker_test?retryWrites=true&w=majority&appName=Cluster0';
    await mongoose.connect(uri);
});

afterAll(async () => {
    try {
        if (mongoose.connection?.db) {
            await mongoose.connection.db.collection('users').deleteMany({});
        }
    } catch (e) {
        console.warn('⚠️ Could not clear database:', e.message);
    }
    await mongoose.disconnect();
});

test('register + login flow', async () => {
    const email = `test${Date.now()}@x.com`;
    const password = 'password123';

    // Register user
    const r1 = await request(app).post('/api/auth/register').send({ email, password });
    expect(r1.statusCode).toBe(201);

    // Login user
    const r2 = await request(app).post('/api/auth/login').send({ email, password });
    expect(r2.statusCode).toBe(200);
    expect(r2.body.token).toBeTruthy();
});
