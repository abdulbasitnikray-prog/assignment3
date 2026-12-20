const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const config = require('../src/config');
const User = require('../src/models/User');
const Destination = require('../src/models/Destination');
const { seedDestinations } = require('../src/seed');

let alice, bob, admin, dest;   // { token, user }
const futureDate = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const reg = (name, email) => request(app).post('/api/auth/register').send({ name, email, password: 'Passw0rd!x' });
const auth = t => ({ Authorization: `Bearer ${t}` });
let tripBody;

beforeAll(async () => {
  await mongoose.connect(config.mongoUri);
  await mongoose.connection.dropDatabase();
  await seedDestinations();
  dest = await Destination.find().sort({ name: 1 });
  alice = (await reg('Alice Khan', 'alice@example.com')).body;
  bob = (await reg('Bob Ahmed', 'bob@example.com')).body;
  await User.create({ name: 'Root Admin', email: 'root@example.com', role: 'admin', passwordHash: await bcrypt.hash('Passw0rd!x', 4) });
  admin = (await request(app).post('/api/auth/login').send({ email: 'root@example.com', password: 'Passw0rd!x' })).body;
  tripBody = { traveller: 'Alice Khan', email: 'alice@example.com', startDate: futureDate(40), days: 9, people: 2, budget: 300000, stops: [String(dest[0]._id), String(dest[1]._id)] };
});
afterAll(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

describe('Authentication', () => {
  test('T1 register returns 201, a token, role traveller and no password data', async () => {
    expect(alice.token).toBeTruthy(); expect(alice.user.role).toBe('traveller'); expect(JSON.stringify(alice)).not.toMatch(/passwordHash|Passw0rd/);
  });
  test('T2 password is stored hashed (bcrypt), not as plain text', async () => {
    const u = await User.findOne({ email: 'alice@example.com' }).select('+passwordHash');
    expect(u.passwordHash).not.toBe('Passw0rd!x'); expect(u.passwordHash).toMatch(/^\$2[aby]\$/);
  });
  test('T3 invalid registration returns 422 with field errors', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: '123' });
    expect(r.status).toBe(422); expect(Object.keys(r.body.errors)).toEqual(['name', 'email', 'password']);
  });
  test('T4 duplicate email returns 409', async () => { expect((await reg('Alice Again', 'alice@example.com')).status).toBe(409); });
  test('T5 role escalation is ignored: registering with role admin gives traveller', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Eve Evil', email: 'eve@example.com', password: 'Passw0rd!x', role: 'admin' });
    expect(r.status).toBe(201); expect(r.body.user.role).toBe('traveller');
  });
  test('T6 wrong password returns 401', async () => {
    expect((await request(app).post('/api/auth/login').send({ email: 'alice@example.com', password: 'wrong-pass1' })).status).toBe(401);
  });
  test('T7 NoSQL injection in login is rejected (400)', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: { $gt: '' }, password: { $gt: '' } });
    expect(r.status).toBe(400);
  });
});

describe('Trips: normal and unauthorized operations', () => {
  let tripId;
  test('T8 no token returns 401', async () => { expect((await request(app).get('/api/trips')).status).toBe(401); });
  test('T9 invalid token returns 401', async () => { expect((await request(app).get('/api/trips').set(auth('garbage'))).status).toBe(401); });
  test('T10 invalid trip returns 422', async () => {
    const r = await request(app).post('/api/trips').set(auth(alice.token)).send({ ...tripBody, days: 1, stops: [] });
    expect(r.status).toBe(422); expect(r.body.errors.days).toBeTruthy(); expect(r.body.errors.stops).toBeTruthy();
  });
  test('T11 owner creates a trip (201) with server-calculated summary', async () => {
    const r = await request(app).post('/api/trips').set(auth(alice.token)).send(tripBody);
    expect(r.status).toBe(201); tripId = r.body.trip.id; expect(r.body.trip.summary.daysNeeded).toBe(7); expect(r.body.trip.mine).toBe(true);
  });
  test('T12 owner updates the trip (200)', async () => {
    const r = await request(app).put(`/api/trips/${tripId}`).set(auth(alice.token)).send({ ...tripBody, days: 12 });
    expect(r.status).toBe(200); expect(r.body.trip.days).toBe(12);
  });
  test('T13 another user cannot read it in their list, update (403) or delete (403)', async () => {
    expect((await request(app).get('/api/trips').set(auth(bob.token))).body.trips).toHaveLength(0);
    expect((await request(app).put(`/api/trips/${tripId}`).set(auth(bob.token)).send(tripBody)).status).toBe(403);
    expect((await request(app).delete(`/api/trips/${tripId}`).set(auth(bob.token))).status).toBe(403);
  });
  test('T14 malformed id returns 400 and unknown id returns 404', async () => {
    expect((await request(app).delete('/api/trips/123').set(auth(alice.token))).status).toBe(400);
    expect((await request(app).delete(`/api/trips/${new mongoose.Types.ObjectId()}`).set(auth(alice.token))).status).toBe(404);
  });
  test('T15 summary view counts the owner\'s trips', async () => {
    const r = await request(app).get('/api/summary').set(auth(alice.token));
    expect(r.status).toBe(200); expect(r.body.scope).toBe('mine'); expect(r.body.trips).toBe(1); expect(r.body.popular.length).toBeGreaterThan(0);
  });
  test('T16 admin can see all trips and delete another user\'s trip', async () => {
    expect((await request(app).get('/api/trips?all=1').set(auth(admin.token))).body.trips).toHaveLength(1);
    expect((await request(app).delete(`/api/trips/${tripId}`).set(auth(admin.token))).status).toBe(200);
  });
});

describe('Destinations and roles', () => {
  const body = { name: 'Rakaposhi View', region: 'Gilgit-Baltistan', driveHours: 14, minDays: 2, costPerDay: 11000, months: [5, 6, 7, 8], altitude: 3000, note: 'Rakaposhi viewpoint near Hunza.', image: '' };
  test('T17 public can list and filter by open month (March = Swat only)', async () => {
    const r = await request(app).get('/api/destinations?month=3'); expect(r.status).toBe(200); expect(r.body.destinations.map(d => d.name)).toEqual(['Swat & Malam Jabba']);
  });
  test('T18 regex-special search text is treated as plain text', async () => {
    const r = await request(app).get('/api/destinations?q=' + encodeURIComponent('.*')); expect(r.body.destinations).toHaveLength(0);
  });
  test('T19 traveller cannot create a destination (403); no token gets 401', async () => {
    expect((await request(app).post('/api/destinations').set(auth(alice.token)).send(body)).status).toBe(403);
    expect((await request(app).post('/api/destinations').send(body)).status).toBe(401);
  });
  test('T20 admin creates (201), rejects invalid (422), updates (200) and deletes (200)', async () => {
    const c = await request(app).post('/api/destinations').set(auth(admin.token)).send(body); expect(c.status).toBe(201);
    expect((await request(app).post('/api/destinations').set(auth(admin.token)).send({ ...body, name: 'X', costPerDay: 5 })).status).toBe(422);
    const id = c.body.destination._id;
    expect((await request(app).put(`/api/destinations/${id}`).set(auth(admin.token)).send({ ...body, costPerDay: 12000 })).body.destination.costPerDay).toBe(12000);
    expect((await request(app).delete(`/api/destinations/${id}`).set(auth(admin.token))).status).toBe(200);
  });
  test('T21 a destination used in a saved trip cannot be deleted (409)', async () => {
    const t = await request(app).post('/api/trips').set(auth(bob.token)).send({ ...tripBody, traveller: 'Bob Ahmed' });
    expect((await request(app).delete(`/api/destinations/${dest[0]._id}`).set(auth(admin.token))).status).toBe(409);
    await request(app).delete(`/api/trips/${t.body.trip.id}`).set(auth(bob.token));
  });
  test('T22 malformed JSON body returns 400', async () => {
    expect((await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad json')).status).toBe(400);
  });
});
