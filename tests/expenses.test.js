jest.setTimeout(30000);
require('dotenv').config({ path: './.env' });

const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');

let token;

beforeAll(async () => {
    const uri =
        process.env.MONGO_URI_TEST ||
        'mongodb+srv://trysatyam93:v-uKPgcDGD6u4KP@cluster0.rmn3c.mongodb.net/expense_tracker_test?retryWrites=true&w=majority&appName=Cluster0';
    await mongoose.connect(uri);

    // Create and authenticate a test user
    const email = `user${Date.now()}@test.com`;
    const password = 'test1234';

    const registerRes = await request(app).post('/api/auth/register').send({ email, password });
    expect(registerRes.statusCode).toBe(201);

    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.token).toBeTruthy();

    token = loginRes.body.token;
});

afterAll(async () => {
    try {
        if (mongoose.connection?.db) {
            await mongoose.connection.db.collection('users').deleteMany({});
            await mongoose.connection.db.collection('expenses').deleteMany({});
        }
    } catch (e) {
        console.warn('⚠️ Could not clear database:', e.message);
    }
    await mongoose.disconnect();
});

test('create, read, update, delete expense', async () => {
    // CREATE
    const create = await request(app)
        .post('/api/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({
            amount: 10.5,
            category: 'Food',
            description: 'test expense',
            date: new Date().toISOString(),
        });
    expect(create.statusCode).toBe(201);
    const id = create.body._id;

    // READ
    const list = await request(app)
        .get('/api/expenses')
        .set('Authorization', `Bearer ${token}`);
    expect(list.statusCode).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);

    // UPDATE
    const upd = await request(app)
        .put(`/api/expenses/${id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ amount: 20 });
    expect(upd.statusCode).toBe(200);
    expect(upd.body.amount).toBe(20);

    // DELETE
    const del = await request(app)
        .delete(`/api/expenses/${id}`)
        .set('Authorization', `Bearer ${token}`);
    expect(del.statusCode).toBe(200);
});
