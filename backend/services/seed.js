import { randomCode } from '../utils/ids.js';

/**
 * Pilot demo records. Every record is tagged `demo: true` so the UI can
 * clearly separate demonstration data from anything submitted by real users.
 */
export function buildSeedData(nowMs = Date.now()) {
  const ago = (hours) => new Date(nowMs - hours * 3600 * 1000).toISOString();
  const id = (prefix) => `${prefix}-${randomCode(6)}`;

  const req = (data) => ({
    demo: true,
    timeline: [],
    ...data,
  });

  const requests = [
    req({
      id: id('TA'),
      name: 'Sunita Devi',
      phone: '+919000000001',
      city: 'prayagraj',
      area: 'Kydganj, near Saraswati Ghat',
      blankets: 2,
      notes: 'Elderly mother at home, no heater or extra blankets.',
      status: 'pending',
      createdAt: ago(3),
      updatedAt: ago(3),
      timeline: [{ status: 'pending', at: ago(3), note: 'Demo request received' }],
    }),
    req({
      id: id('TA'),
      name: 'Ramesh Yadav',
      phone: '+919000000002',
      city: 'prayagraj',
      area: 'Daraganj Road',
      blankets: 1,
      notes: 'Sleeps near the ghat at night.',
      status: 'pending',
      createdAt: ago(6),
      updatedAt: ago(6),
      timeline: [{ status: 'pending', at: ago(6), note: 'Demo request received' }],
    }),
    req({
      id: id('TA'),
      name: 'Imran Ali',
      phone: '+919000000003',
      city: 'prayagraj',
      area: 'Naini, Mirzapur Road',
      blankets: 3,
      notes: 'Family of four with two children.',
      status: 'pending',
      createdAt: ago(9),
      updatedAt: ago(9),
      timeline: [{ status: 'pending', at: ago(9), note: 'Demo request received' }],
    }),
    req({
      id: id('TA'),
      name: 'Deepak Verma',
      phone: '+919000000004',
      city: 'prayagraj',
      area: 'Alopibagh',
      blankets: 1,
      notes: '',
      status: 'approved',
      createdAt: ago(5),
      updatedAt: ago(2),
      timeline: [
        { status: 'pending', at: ago(5), note: 'Demo request received' },
        { status: 'approved', at: ago(2), note: 'Approved for distribution by demo volunteer' },
      ],
    }),
    req({
      id: id('TA'),
      name: 'Lakshmi Prasad',
      phone: '+919000000005',
      city: 'prayagraj',
      area: 'Katra',
      blankets: 2,
      notes: 'Lives alone, requests warm blankets.',
      status: 'approved',
      createdAt: ago(26),
      updatedAt: ago(20),
      timeline: [
        { status: 'pending', at: ago(26), note: 'Demo request received' },
        { status: 'approved', at: ago(20), note: 'Approved for distribution by demo volunteer' },
      ],
    }),
    req({
      id: id('TA'),
      name: 'Mohan Lal',
      phone: '+919000000006',
      city: 'prayagraj',
      area: 'Civil Lines',
      blankets: 2,
      notes: '',
      status: 'fulfilled',
      createdAt: ago(50),
      updatedAt: ago(44),
      timeline: [
        { status: 'pending', at: ago(50), note: 'Demo request received' },
        { status: 'approved', at: ago(48), note: 'Approved for distribution by demo volunteer' },
        { status: 'fulfilled', at: ago(44), note: 'Blankets delivered by demo volunteer' },
      ],
    }),
    req({
      id: id('TA'),
      name: 'Asha Kumari',
      phone: '+919000000007',
      city: 'prayagraj',
      area: 'Jhunsi',
      blankets: 4,
      notes: 'Two elderly family members at home.',
      status: 'fulfilled',
      createdAt: ago(74),
      updatedAt: ago(66),
      timeline: [
        { status: 'pending', at: ago(74), note: 'Demo request received' },
        { status: 'approved', at: ago(72), note: 'Approved for distribution by demo volunteer' },
        { status: 'fulfilled', at: ago(66), note: 'Blankets delivered by demo volunteer' },
      ],
    }),
  ];

  const don = (data) => ({
    demo: true,
    notes: '',
    timeline: [],
    ...data,
  });

  const donations = [
    don({
      id: id('DN'),
      donorName: 'Ananya Sharma',
      phone: '+919000000011',
      city: 'prayagraj',
      area: 'George Town',
      blankets: 5,
      pickupWindow: 'Evening (4 – 8 PM)',
      status: 'pledged',
      createdAt: ago(2),
      updatedAt: ago(2),
      timeline: [{ status: 'pledged', at: ago(2), note: 'Demo donation pledged' }],
    }),
    don({
      id: id('DN'),
      donorName: 'Vikram Singh',
      phone: '+919000000012',
      city: 'prayagraj',
      area: 'Civil Lines',
      blankets: 10,
      pickupWindow: 'Morning (8 AM – 12 PM)',
      status: 'pledged',
      createdAt: ago(8),
      updatedAt: ago(8),
      timeline: [{ status: 'pledged', at: ago(8), note: 'Demo donation pledged' }],
    }),
    don({
      id: id('DN'),
      donorName: 'Neha Gupta',
      phone: '+919000000013',
      city: 'prayagraj',
      area: 'Allahpur',
      blankets: 6,
      pickupWindow: 'Afternoon (12 – 4 PM)',
      status: 'collected',
      createdAt: ago(24),
      updatedAt: ago(18),
      timeline: [
        { status: 'pledged', at: ago(24), note: 'Demo donation pledged' },
        { status: 'collected', at: ago(18), note: 'Collected by demo volunteer' },
      ],
    }),
    don({
      id: id('DN'),
      donorName: 'Rohit Mishra',
      phone: '+919000000014',
      city: 'prayagraj',
      area: 'Naini',
      blankets: 8,
      pickupWindow: 'Any time',
      status: 'distributed',
      createdAt: ago(48),
      updatedAt: ago(40),
      timeline: [
        { status: 'pledged', at: ago(48), note: 'Demo donation pledged' },
        { status: 'collected', at: ago(44), note: 'Collected by demo volunteer' },
        { status: 'distributed', at: ago(40), note: 'Distributed to blanket requests' },
      ],
    }),
    don({
      id: id('DN'),
      donorName: 'Priya Agarwal',
      phone: '+919000000015',
      city: 'prayagraj',
      area: 'Katra',
      blankets: 12,
      pickupWindow: 'Morning (8 AM – 12 PM)',
      status: 'distributed',
      createdAt: ago(96),
      updatedAt: ago(84),
      timeline: [
        { status: 'pledged', at: ago(96), note: 'Demo donation pledged' },
        { status: 'collected', at: ago(92), note: 'Collected by demo volunteer' },
        { status: 'distributed', at: ago(84), note: 'Distributed to blanket requests' },
      ],
    }),
  ];

  const subscriptions = [
    { phone: '+919000000101', name: 'Demo Subscriber 1', language: 'hi', status: 'active', demo: true, createdAt: ago(120), confirmedAt: ago(120) },
    { phone: '+919000000102', name: 'Demo Subscriber 2', language: 'hi', status: 'active', demo: true, createdAt: ago(90), confirmedAt: ago(90) },
    { phone: '+919000000103', name: 'Demo Subscriber 3', language: 'en', status: 'active', demo: true, createdAt: ago(60), confirmedAt: ago(60) },
    { phone: '+919000000104', name: 'Demo Subscriber 4', language: 'hi', status: 'active', demo: true, createdAt: ago(30), confirmedAt: ago(30) },
  ];

  const activities = [
    { type: 'request_created', message: 'New blanket request from Kydganj (2 blankets)', at: ago(3), demo: true },
    { type: 'donation_created', message: 'Ananya Sharma pledged 5 blankets in George Town', at: ago(2), demo: true },
    { type: 'request_created', message: 'New blanket request from Daraganj (1 blanket)', at: ago(6), demo: true },
    { type: 'donation_created', message: 'Vikram Singh pledged 10 blankets in Civil Lines', at: ago(8), demo: true },
    { type: 'request_created', message: 'New blanket request from Naini (3 blankets)', at: ago(9), demo: true },
    { type: 'request_approved', message: 'Deepak Verma’s request approved (1 blanket)', at: ago(2), demo: true },
    { type: 'donation_collected', message: 'Neha Gupta’s 6 blankets collected by volunteer', at: ago(18), demo: true },
    { type: 'request_fulfilled', message: 'Mohan Lal’s request fulfilled (2 blankets)', at: ago(44), demo: true },
    { type: 'donation_distributed', message: 'Rohit Mishra’s 8 blankets distributed', at: ago(40), demo: true },
    { type: 'request_fulfilled', message: 'Asha Kumari’s request fulfilled (4 blankets)', at: ago(66), demo: true },
    { type: 'donation_distributed', message: 'Priya Agarwal’s 12 blankets distributed', at: ago(84), demo: true },
  ].map((a) => ({ id: crypto.randomUUID(), ...a }));

  return { requests, donations, subscriptions, activities };
}
