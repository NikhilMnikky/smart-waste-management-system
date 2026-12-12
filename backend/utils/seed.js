require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const WasteRequest = require('../models/WasteRequest');
const StatusHistory = require('../models/StatusHistory');
const Notification = require('../models/Notification');

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing database records...');
    await Promise.all([
      User.deleteMany({}),
      WasteRequest.deleteMany({}),
      StatusHistory.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    console.log('Creating seed users (1 Admin, 2 Collectors, 5 Citizens)...');

    const admin = await User.create({
      name: 'Rajesh Sharma',
      email: 'admin@smartwaste.com',
      password: 'Password@123',
      phone: '+91 98765 00001',
      address: 'Municipal Waste Control HQ, Green Avenue',
      role: 'admin',
      isActive: true,
    });

    const collectors = await User.create([
      {
        name: 'Vikram Patel',
        email: 'collector1@smartwaste.com',
        password: 'Password@123',
        phone: '+91 98765 10001',
        address: 'Sector 4 Depot, Eco City',
        role: 'collector',
        isActive: true,
        vehicleNumber: 'KA-01-SW-4410',
        assignedZone: 'North & Central Zone',
      },
      {
        name: 'Suresh Nair',
        email: 'collector2@smartwaste.com',
        password: 'Password@123',
        phone: '+91 98765 10002',
        address: 'Sector 9 Depot, Eco City',
        role: 'collector',
        isActive: true,
        vehicleNumber: 'KA-01-SW-8822',
        assignedZone: 'South & Tech Park Zone',
      },
    ]);

    const citizens = await User.create([
      {
        name: 'Ananya Verma',
        email: 'ananya@example.com',
        password: 'Password@123',
        phone: '+91 98111 22001',
        address: '42 Lotus Residency, MG Road, Bengaluru',
        role: 'citizen',
        isActive: true,
      },
      {
        name: 'Rohan Kulkarni',
        email: 'rohan@example.com',
        password: 'Password@123',
        phone: '+91 98111 22002',
        address: '18 Cedar Apartments, Indiranagar',
        role: 'citizen',
        isActive: true,
      },
      {
        name: 'Meera Iyer',
        email: 'meera@example.com',
        password: 'Password@123',
        phone: '+91 98111 22003',
        address: '7B Sunrise Enclave, Koramangala',
        role: 'citizen',
        isActive: true,
      },
      {
        name: 'Kabir Mehta',
        email: 'kabir@example.com',
        password: 'Password@123',
        phone: '+91 98111 22004',
        address: '105 Lakeview Villas, Whitefield',
        role: 'citizen',
        isActive: true,
      },
      {
        name: 'Priya Menon',
        email: 'priya@example.com',
        password: 'Password@123',
        phone: '+91 98111 22005',
        address: '29 Parkside Lane, Jayanagar',
        role: 'citizen',
        isActive: true,
      },
    ]);

    console.log('Creating sample waste collection requests...');
    const now = new Date();
    const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
    const daysFromNow = (n) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

    const requestSeeds = [
      {
        requestId: 'SWM-2026-1001',
        user: citizens[0]._id,
        wasteType: 'Organic',
        quantity: '15 kg',
        address: '42 Lotus Residency, MG Road, Bengaluru',
        landmark: 'Near Metro Pillar 45',
        preferredDate: daysAgo(6),
        preferredTime: '08:00 AM - 10:00 AM',
        description: 'Garden trimmings and kitchen compostable waste.',
        priority: 'Normal',
        status: 'Completed',
        assignedCollector: collectors[0]._id,
        scheduledDate: daysAgo(6),
        scheduledTime: '09:00 AM - 10:00 AM',
        createdAt: daysAgo(8),
        updatedAt: daysAgo(6),
      },
      {
        requestId: 'SWM-2026-1002',
        user: citizens[1]._id,
        wasteType: 'E-waste',
        quantity: '8 kg',
        address: '18 Cedar Apartments, Indiranagar',
        landmark: 'Opposite Community Park',
        preferredDate: daysAgo(3),
        preferredTime: '11:00 AM - 01:00 PM',
        description: 'Old computer monitors, cables, and broken router.',
        priority: 'Urgent',
        status: 'Collected',
        assignedCollector: collectors[0]._id,
        scheduledDate: daysAgo(3),
        scheduledTime: '11:30 AM - 12:30 PM',
        createdAt: daysAgo(5),
        updatedAt: daysAgo(3),
      },
      {
        requestId: 'SWM-2026-1003',
        user: citizens[0]._id,
        wasteType: 'Plastic',
        quantity: '10 kg',
        address: '42 Lotus Residency, MG Road, Bengaluru',
        landmark: 'Near Metro Pillar 45',
        preferredDate: now,
        preferredTime: '02:00 PM - 04:00 PM',
        description: 'Sorted PET bottles and clean packaging plastics.',
        priority: 'Normal',
        status: 'Pickup Scheduled',
        assignedCollector: collectors[0]._id,
        scheduledDate: now,
        scheduledTime: '02:30 PM - 03:30 PM',
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
      },
      {
        requestId: 'SWM-2026-1004',
        user: citizens[2]._id,
        wasteType: 'Paper',
        quantity: '12 kg',
        address: '7B Sunrise Enclave, Koramangala',
        landmark: 'Behind Central Library',
        preferredDate: daysFromNow(1),
        preferredTime: '09:00 AM - 11:00 AM',
        description: 'Old newspapers, cardboard boxes, and office files.',
        priority: 'Normal',
        status: 'Assigned',
        assignedCollector: collectors[1]._id,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
      },
      {
        requestId: 'SWM-2026-1005',
        user: citizens[3]._id,
        wasteType: 'Metal',
        quantity: '20 kg',
        address: '105 Lakeview Villas, Whitefield',
        landmark: 'Near East Gate',
        preferredDate: daysFromNow(2),
        preferredTime: '10:00 AM - 12:00 PM',
        description: 'Scrap aluminum frames and old steel utensils.',
        priority: 'Urgent',
        status: 'Approved',
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
      {
        requestId: 'SWM-2026-1006',
        user: citizens[4]._id,
        wasteType: 'Mixed waste',
        quantity: '14 kg',
        address: '29 Parkside Lane, Jayanagar',
        landmark: 'Next to Green Pharmacy',
        preferredDate: daysFromNow(2),
        preferredTime: '04:00 PM - 06:00 PM',
        description: 'Household cleanup waste in 3 sealed bags.',
        priority: 'Urgent',
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
      },
      {
        requestId: 'SWM-2026-1007',
        user: citizens[0]._id,
        wasteType: 'Other',
        quantity: '6 kg',
        address: '42 Lotus Residency, MG Road, Bengaluru',
        landmark: 'Near Metro Pillar 45',
        preferredDate: daysFromNow(3),
        preferredTime: '09:00 AM - 11:00 AM',
        description: 'Broken ceramic pots and glass jars packed carefully.',
        priority: 'Normal',
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
      },
      {
        requestId: 'SWM-2026-1008',
        user: citizens[2]._id,
        wasteType: 'Organic',
        quantity: '18 kg',
        address: '7B Sunrise Enclave, Koramangala',
        landmark: 'Behind Central Library',
        preferredDate: daysAgo(12),
        preferredTime: '08:00 AM - 10:00 AM',
        description: 'Apartment society event organic waste.',
        priority: 'Normal',
        status: 'Completed',
        assignedCollector: collectors[1]._id,
        scheduledDate: daysAgo(12),
        scheduledTime: '08:30 AM - 09:30 AM',
        createdAt: daysAgo(14),
        updatedAt: daysAgo(12),
      },
      {
        requestId: 'SWM-2026-1009',
        user: citizens[3]._id,
        wasteType: 'Plastic',
        quantity: '9 kg',
        address: '105 Lakeview Villas, Whitefield',
        landmark: 'Near East Gate',
        preferredDate: daysAgo(4),
        preferredTime: '03:00 PM - 05:00 PM',
        description: 'Duplicate request created by mistake.',
        priority: 'Normal',
        status: 'Cancelled',
        createdAt: daysAgo(5),
        updatedAt: daysAgo(4),
      },
      {
        requestId: 'SWM-2026-1010',
        user: citizens[4]._id,
        wasteType: 'Other',
        quantity: '50 kg',
        address: '29 Parkside Lane, Jayanagar',
        landmark: 'Next to Green Pharmacy',
        preferredDate: daysAgo(7),
        preferredTime: '10:00 AM - 12:00 PM',
        description: 'Construction concrete rubble (non-standard waste).',
        priority: 'Normal',
        status: 'Rejected',
        rejectionReason: 'Heavy construction debris requires specialized municipal permit.',
        createdAt: daysAgo(9),
        updatedAt: daysAgo(7),
      },
    ];

    const createdRequests = await WasteRequest.insertMany(requestSeeds);

    // Build realistic StatusHistory timelines for each request
    const historyDocs = [];
    const pipelineOrder = [
      'Pending',
      'Approved',
      'Assigned',
      'Pickup Scheduled',
      'Collected',
      'Completed',
    ];

    for (const reqDoc of createdRequests) {
      const baseTime = new Date(reqDoc.createdAt).getTime();

      if (reqDoc.status === 'Rejected') {
        historyDocs.push(
          {
            wasteRequest: reqDoc._id,
            status: 'Pending',
            changedBy: reqDoc.user,
            remarks: 'Request submitted by citizen.',
            timestamp: new Date(baseTime),
          },
          {
            wasteRequest: reqDoc._id,
            status: 'Rejected',
            changedBy: admin._id,
            remarks: reqDoc.rejectionReason,
            timestamp: new Date(baseTime + 4 * 3600 * 1000),
          }
        );
      } else if (reqDoc.status === 'Cancelled') {
        historyDocs.push(
          {
            wasteRequest: reqDoc._id,
            status: 'Pending',
            changedBy: reqDoc.user,
            remarks: 'Request submitted by citizen.',
            timestamp: new Date(baseTime),
          },
          {
            wasteRequest: reqDoc._id,
            status: 'Cancelled',
            changedBy: reqDoc.user,
            remarks: 'Cancelled by citizen before pickup.',
            timestamp: new Date(baseTime + 5 * 3600 * 1000),
          }
        );
      } else {
        const idx = pipelineOrder.indexOf(reqDoc.status);
        for (let i = 0; i <= idx; i += 1) {
          const st = pipelineOrder[i];
          let actor = reqDoc.user;
          let remarks = 'Request submitted by citizen.';

          if (st === 'Approved') {
            actor = admin._id;
            remarks = 'Request verified and approved by admin.';
          } else if (st === 'Assigned') {
            actor = admin._id;
            remarks = 'Collector assigned for doorstep pickup.';
          } else if (st === 'Pickup Scheduled') {
            actor = admin._id;
            remarks = `Pickup scheduled for ${reqDoc.scheduledTime || reqDoc.preferredTime}.`;
          } else if (st === 'Collected') {
            actor = reqDoc.assignedCollector || collectors[0]._id;
            remarks = 'Waste weighed and collected from pickup address.';
          } else if (st === 'Completed') {
            actor = reqDoc.assignedCollector || collectors[0]._id;
            remarks = 'Waste delivered to recycling/processing center. Job completed.';
          }

          historyDocs.push({
            wasteRequest: reqDoc._id,
            status: st,
            changedBy: actor,
            remarks,
            timestamp: new Date(baseTime + i * 3 * 3600 * 1000),
          });
        }
      }
    }

    await StatusHistory.insertMany(historyDocs);

    // Seed helpful notifications
    await Notification.insertMany([
      {
        user: citizens[0]._id,
        title: 'Pickup Scheduled',
        message: 'Your plastic waste request SWM-2026-1003 is scheduled for today.',
        requestId: 'SWM-2026-1003',
        isRead: false,
      },
      {
        user: citizens[0]._id,
        title: 'Collection Completed',
        message: 'Thank you! Request SWM-2026-1001 has been completed.',
        requestId: 'SWM-2026-1001',
        isRead: true,
      },
      {
        user: collectors[0]._id,
        title: 'Today Pickup Scheduled',
        message: 'Request SWM-2026-1003 (Plastic, 10 kg) is scheduled for today.',
        requestId: 'SWM-2026-1003',
        isRead: false,
      },
      {
        user: collectors[1]._id,
        title: 'New Assigned Request',
        message: 'Request SWM-2026-1004 (Paper, 12 kg) has been assigned to you.',
        requestId: 'SWM-2026-1004',
        isRead: false,
      },
      {
        user: admin._id,
        title: 'New Urgent Request',
        message: 'Priya Menon submitted urgent request SWM-2026-1006 (Mixed waste, 14 kg).',
        requestId: 'SWM-2026-1006',
        isRead: false,
      },
    ]);

    console.log('Database seeded successfully!');
    console.log('--- Sample Credentials ---');
    console.log('Admin:      admin@smartwaste.com / Password@123');
    console.log('Collector1: collector1@smartwaste.com / Password@123');
    console.log('Collector2: collector2@smartwaste.com / Password@123');
    console.log('Citizen1:   ananya@example.com / Password@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedData();
