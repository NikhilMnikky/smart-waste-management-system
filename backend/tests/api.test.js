const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const app = require('../server');
const User = require('../models/User');

let server;
let baseUrl;

const apiRequest = async (path, { method = 'GET', token, body } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
};

test.before(async () => {
  const testUri =
    process.env.TEST_MONGODB_URI ||
    'mongodb://127.0.0.1:27017/smart_waste_management_test';
  await mongoose.connect(testUri);
  await mongoose.connection.dropDatabase();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('End-to-end Smart Waste Management workflow', async () => {
  // 1. Seed admin directly, register citizen, and login
  await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'Password@123',
    phone: '9999900001',
    role: 'admin',
  });

  const regRes = await apiRequest('/auth/register', {
    method: 'POST',
    body: {
      name: 'Test Citizen',
      email: 'citizen@test.com',
      password: 'Password@123',
      phone: '9999900002',
      address: '123 Eco Street',
    },
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.data.user.role, 'citizen');
  const citizenToken = regRes.data.token;

  const adminLogin = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email: 'admin@test.com', password: 'Password@123' },
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  // 2. Admin creates a Collector
  const createCollector = await apiRequest('/users', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Test Collector',
      email: 'collector@test.com',
      password: 'Password@123',
      phone: '9999900003',
      role: 'collector',
      vehicleNumber: 'KA-01-TEST',
      assignedZone: 'Zone A',
    },
  });
  assert.equal(createCollector.status, 201);
  const collectorId = createCollector.data.user._id;

  const collectorLogin = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email: 'collector@test.com', password: 'Password@123' },
  });
  assert.equal(collectorLogin.status, 200);
  const collectorToken = collectorLogin.data.token;

  // 3. Citizen creates a waste collection request
  const createReq = await apiRequest('/requests', {
    method: 'POST',
    token: citizenToken,
    body: {
      wasteType: 'Plastic',
      quantity: '10 kg',
      address: '123 Eco Street',
      landmark: 'Near Green Park',
      preferredDate: new Date().toISOString().slice(0, 10),
      preferredTime: '08:00 AM - 10:00 AM',
      description: 'Clean plastic bottles',
      priority: 'Urgent',
    },
  });
  assert.equal(createReq.status, 201);
  assert.match(createReq.data.request.requestId, /^SWM-\d{4}-\d{4}$/);
  const reqId = createReq.data.request._id;

  // 4. Citizen cannot call Admin approve route (RBAC check)
  const forbiddenApprove = await apiRequest(`/requests/${reqId}/approve`, {
    method: 'PUT',
    token: citizenToken,
  });
  assert.equal(forbiddenApprove.status, 403);

  // 5. Admin approves, assigns collector, and schedules pickup
  const approveRes = await apiRequest(`/requests/${reqId}/approve`, {
    method: 'PUT',
    token: adminToken,
  });
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.data.request.status, 'Approved');

  const assignRes = await apiRequest(`/requests/${reqId}/assign`, {
    method: 'PUT',
    token: adminToken,
    body: { collectorId },
  });
  assert.equal(assignRes.status, 200);
  assert.equal(assignRes.data.request.status, 'Assigned');

  const scheduleRes = await apiRequest(`/requests/${reqId}/schedule`, {
    method: 'PUT',
    token: adminToken,
    body: {
      scheduledDate: new Date().toISOString().slice(0, 10),
      scheduledTime: '10:00 AM - 12:00 PM',
    },
  });
  assert.equal(scheduleRes.status, 200);
  assert.equal(scheduleRes.data.request.status, 'Pickup Scheduled');

  // 6. Collector sees assigned request and updates to Collected -> Completed
  const colList = await apiRequest('/collector/requests', {
    token: collectorToken,
  });
  assert.equal(colList.status, 200);
  assert.equal(colList.data.requests.length, 1);

  const collectedRes = await apiRequest(`/requests/${reqId}/status`, {
    method: 'PUT',
    token: collectorToken,
    body: { status: 'Collected', remarks: 'Picked up 10 kg plastic' },
  });
  assert.equal(collectedRes.status, 200);
  assert.equal(collectedRes.data.request.status, 'Collected');

  const completedRes = await apiRequest(`/requests/${reqId}/status`, {
    method: 'PUT',
    token: collectorToken,
    body: { status: 'Completed', remarks: 'Delivered to recycling center' },
  });
  assert.equal(completedRes.status, 200);
  assert.equal(completedRes.data.request.status, 'Completed');
  assert.equal(completedRes.data.statusHistory.length, 6);

  // 7. Citizen cannot cancel an already Completed request
  const cancelFail = await apiRequest(`/requests/${reqId}/cancel`, {
    method: 'PUT',
    token: citizenToken,
  });
  assert.equal(cancelFail.status, 400);

  // 8. Admin reports and citizen notifications work
  const reportRes = await apiRequest('/reports/dashboard?range=all', {
    token: adminToken,
  });
  assert.equal(reportRes.status, 200);
  assert.equal(reportRes.data.counts.completedRequests, 1);
  assert.equal(reportRes.data.totalCollectedWasteKg, 10);

  const notifRes = await apiRequest('/notifications', {
    token: citizenToken,
  });
  assert.equal(notifRes.status, 200);
  assert.ok(notifRes.data.notifications.length >= 4);
});
