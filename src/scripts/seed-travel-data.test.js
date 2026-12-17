const test = require('node:test');
const assert = require('node:assert/strict');
const { destinations, packages, hotels, rooms, transport } = require('./seed-travel-data');

test('seeded hotel and room inventory references the curated destinations', () => {
  const destinationCities = new Set(destinations.map((destination) => destination.city));
  const hotelIds = new Set(hotels.map((hotel) => hotel.id));

  assert.equal(hotelIds.size, hotels.length);
  assert.ok(hotels.length > 0);
  for (const hotel of hotels) {
    assert.ok(destinationCities.has(hotel.city), `${hotel.name} should match a curated destination city`);
    assert.ok(hotel.name && hotel.address && hotel.amenities.length);
  }
  for (const room of rooms) {
    assert.ok(hotelIds.has(room.hotel_id), `${room.id} should reference a seeded hotel`);
    assert.ok(room.price_per_night > 0);
    assert.ok(room.available_rooms <= room.total_rooms);
  }
});

test('seeded transport uses supported modes and links schedules to curated packages', () => {
  const packageIds = new Set(packages.map((item) => item.id));
  const supportedModes = new Set(['flight', 'train', 'bus', 'cab', 'coach']);

  assert.ok(transport.length > 0);
  for (const ride of transport) {
    assert.ok(packageIds.has(ride.package_id), `${ride.id} should reference a seeded package`);
    assert.ok(supportedModes.has(ride.mode), `${ride.id} should use a mode supported by the admin form`);
    assert.ok(ride.seat_capacity > 0 && ride.seats_available <= ride.seat_capacity);
    assert.ok(new Date(ride.arrival_at) > new Date(ride.departure_at));
    assert.ok(ride.fare > 0);
  }
});
