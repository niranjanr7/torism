const image = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;

const destinations = [
  {
    id: 'coorg',
    name: 'Coorg',
    city: 'Madikeri',
    country: 'India',
    category: 'hill_station',
    season: 'October to March',
    ideal_duration: '3 days / 2 nights',
    description: 'Wake to mist over coffee country, wander shaded estate paths and linger over Kodava flavours in the hills of Coorg.',
    image: image('photo-1441974231531-c6227db76b6e'),
    status: 'active'
  },
  {
    id: 'hampi',
    name: 'Hampi',
    city: 'Hospet',
    country: 'India',
    category: 'heritage',
    season: 'November to February',
    ideal_duration: '3 days / 2 nights',
    description: 'Explore the remarkable stone temples, market streets and boulder-strewn landscapes of the Vijayanagara capital.',
    image: image('photo-1548013146-72479768bada'),
    status: 'active'
  },
  {
    id: 'gokarna',
    name: 'Gokarna',
    city: 'Gokarna',
    country: 'India',
    category: 'beach',
    season: 'October to March',
    ideal_duration: '4 days / 3 nights',
    description: 'A slower stretch of Karnataka coast, with quiet coves, cliffside walks and unhurried evenings by the Arabian Sea.',
    image: image('photo-1507525428034-b723cf961d3e'),
    status: 'active'
  },
  {
    id: 'munnar',
    name: 'Munnar',
    city: 'Munnar',
    country: 'India',
    category: 'hill_station',
    season: 'September to March',
    ideal_duration: '4 days / 3 nights',
    description: 'Follow winding roads through tea gardens, cool highland air and viewpoints that open across Kerala’s Western Ghats.',
    image: image('photo-1470770841072-f978cf4d019e'),
    status: 'active'
  },
  {
    id: 'wayanad',
    name: 'Wayanad',
    city: 'Kalpetta',
    country: 'India',
    category: 'wildlife',
    season: 'October to May',
    ideal_duration: '3 days / 2 nights',
    description: 'Settle into a forest-edge stay and discover waterfalls, spice gardens and wildlife-rich trails in northern Kerala.',
    image: image('photo-1448375240586-882707db888b'),
    status: 'active'
  },
  {
    id: 'jaipur',
    name: 'Jaipur',
    city: 'Jaipur',
    country: 'India',
    category: 'heritage',
    season: 'October to March',
    ideal_duration: '4 days / 3 nights',
    description: 'Discover the Pink City through its forts, haveli courtyards, craft workshops and generous Rajasthani hospitality.',
    image: image('photo-1599661046827-dacff0c0f09a'),
    status: 'active'
  },
  {
    id: 'rishikesh',
    name: 'Rishikesh',
    city: 'Rishikesh',
    country: 'India',
    category: 'religious',
    season: 'September to April',
    ideal_duration: '4 days / 3 nights',
    description: 'Balance gentle yoga, riverside quiet and Himalayan foothill walks in a town shaped by the Ganga.',
    image: image('photo-1500534623283-312aade485b7'),
    status: 'active'
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    city: 'Udaipur',
    country: 'India',
    category: 'city',
    season: 'October to March',
    ideal_duration: '3 days / 2 nights',
    description: 'Spend unhurried days beside Lake Pichola, exploring old-city lanes, palaces and the food traditions of Mewar.',
    image: image('photo-1512343879784-a960bf40e7f2'),
    status: 'active'
  },
  {
    id: 'alleppey',
    name: 'Alleppey',
    city: 'Alappuzha',
    country: 'India',
    category: 'wildlife',
    season: 'November to February',
    ideal_duration: '3 days / 2 nights',
    description: 'Glide through Kerala’s palm-lined canals, passing village life and rice fields on a peaceful backwater stay.',
    image: image('photo-1500375592092-40eb2168fd21'),
    status: 'active'
  },
  {
    id: 'leh-ladakh',
    name: 'Leh Ladakh',
    city: 'Leh',
    country: 'India',
    category: 'adventure',
    season: 'June to September',
    ideal_duration: '7 days / 6 nights',
    description: 'Take time to acclimatise, then travel high desert roads between monasteries, mountain passes and vivid blue lakes.',
    image: image('photo-1464822759023-fed622ff2c3b'),
    status: 'active'
  }
];

const packages = [
  {
    id: 'coorg-coffee-estate-retreat',
    destination_id: 'coorg',
    title: 'Coorg Coffee Estate Retreat',
    category: 'family',
    days: 3,
    nights: 2,
    price: 18900,
    rating_average: 4.8,
    description: 'Spend three easy days in a working coffee estate, with a guided plantation walk, a home-style Kodava meal and time to unwind among the hills.',
    highlights: ['Stay in a coffee estate homestay', 'Guided coffee and spice walk', 'Kodava dinner with local hosts'],
    image: destinations[0].image,
    gallery: [destinations[0].image],
    max_group_size: 8,
    status: 'active'
  },
  {
    id: 'hampi-heritage-trail',
    destination_id: 'hampi',
    title: 'Hampi Heritage Trail',
    category: 'adventure',
    days: 3,
    nights: 2,
    price: 16400,
    rating_average: 4.9,
    description: 'Trace Hampi’s layered history with a local guide, crossing the Tungabhadra and exploring temple ruins at a relaxed pace.',
    highlights: ['Expert-led UNESCO heritage walk', 'Sunset over the Hampi boulder landscape', 'Traditional banana-leaf lunch'],
    image: destinations[1].image,
    gallery: [destinations[1].image],
    max_group_size: 10,
    status: 'active'
  },
  {
    id: 'gokarna-beach-escape',
    destination_id: 'gokarna',
    title: 'Gokarna Beach Escape',
    category: 'honeymoon',
    days: 4,
    nights: 3,
    price: 24900,
    rating_average: 4.7,
    description: 'A restorative coast break with a comfortable beachside stay, a guided coastal walk and plenty of free time for the sea.',
    highlights: ['Three nights near the coast', 'Guided Kudle-to-Om Beach walk', 'Sunset picnic by the shore'],
    image: destinations[2].image,
    gallery: [destinations[2].image],
    max_group_size: 6,
    status: 'active'
  },
  {
    id: 'munnar-tea-hills',
    destination_id: 'munnar',
    title: 'Munnar Tea Hills',
    category: 'group',
    days: 4,
    nights: 3,
    price: 21900,
    rating_average: 4.8,
    description: 'Take in Munnar’s highland scenery with a tea garden visit, a guided nature walk and evenings at a hillside retreat.',
    highlights: ['Tea factory and tasting visit', 'Eravikulam National Park excursion', 'Small-group mountain walks'],
    image: destinations[3].image,
    gallery: [destinations[3].image],
    max_group_size: 10,
    status: 'active'
  },
  {
    id: 'wayanad-rainforest-stay',
    destination_id: 'wayanad',
    title: 'Wayanad Rainforest Stay',
    category: 'adventure',
    days: 3,
    nights: 2,
    price: 17600,
    rating_average: 4.6,
    description: 'Wake to birdsong at a forest-edge lodge, then spend the day discovering a waterfall, a spice garden and Wayanad’s green trails.',
    highlights: ['Forest-edge eco stay', 'Local naturalist-led trail', 'Visit to a spice and coffee garden'],
    image: destinations[4].image,
    gallery: [destinations[4].image],
    max_group_size: 8,
    status: 'active'
  },
  {
    id: 'jaipur-royal-heritage',
    destination_id: 'jaipur',
    title: 'Jaipur Royal Heritage',
    category: 'luxury',
    days: 4,
    nights: 3,
    price: 38900,
    rating_average: 4.9,
    description: 'A polished introduction to Jaipur, pairing a heritage haveli stay with private guiding, thoughtful dining and time for local crafts.',
    highlights: ['Heritage haveli accommodation', 'Private Amber Fort and old-city tour', 'Curated block-printing workshop'],
    image: destinations[5].image,
    gallery: [destinations[5].image],
    max_group_size: 6,
    status: 'active'
  },
  {
    id: 'rishikesh-himalayan-wellness',
    destination_id: 'rishikesh',
    title: 'Rishikesh Himalayan Wellness',
    category: 'customised',
    days: 4,
    nights: 3,
    price: 26900,
    rating_average: 4.8,
    description: 'Create space to reset with gentle yoga, nourishing meals and guided riverside time, with an itinerary that leaves room to breathe.',
    highlights: ['Daily beginner-friendly yoga', 'Ganga aarti with a local host', 'Choose-your-own wellness session'],
    image: destinations[6].image,
    gallery: [destinations[6].image],
    max_group_size: 8,
    status: 'active'
  },
  {
    id: 'udaipur-lakefront-getaway',
    destination_id: 'udaipur',
    title: 'Udaipur Lakefront Getaway',
    category: 'honeymoon',
    days: 3,
    nights: 2,
    price: 28500,
    rating_average: 4.7,
    description: 'Enjoy a lake-facing stay, a private boat ride and guided old-city discoveries on a romantic, unhurried Udaipur break.',
    highlights: ['Lake Pichola boat ride', 'Old-city walk with a local guide', 'Rooftop dinner overlooking the lake'],
    image: destinations[7].image,
    gallery: [destinations[7].image],
    max_group_size: 4,
    status: 'active'
  },
  {
    id: 'alleppey-backwater-cruise',
    destination_id: 'alleppey',
    title: 'Alleppey Backwater Cruise',
    category: 'family',
    days: 3,
    nights: 2,
    price: 23200,
    rating_average: 4.8,
    description: 'See everyday backwater life from a comfortable houseboat, with a private crew, freshly prepared Kerala meals and village stops.',
    highlights: ['Private overnight houseboat cruise', 'Freshly cooked local meals onboard', 'Village and paddy-field views'],
    image: destinations[8].image,
    gallery: [destinations[8].image],
    max_group_size: 6,
    status: 'active'
  },
  {
    id: 'leh-ladakh-expedition',
    destination_id: 'leh-ladakh',
    title: 'Leh Ladakh Expedition',
    category: 'adventure',
    days: 7,
    nights: 6,
    price: 58900,
    rating_average: 4.9,
    description: 'A carefully paced high-altitude journey with acclimatisation days, monastery visits and a guided excursion to the stark beauty of Pangong Lake.',
    highlights: ['Acclimatisation-first itinerary', 'Local guide and private transfers', 'Pangong Lake excursion'],
    image: destinations[9].image,
    gallery: [destinations[9].image],
    max_group_size: 8,
    status: 'active'
  }
];

const hotels = [
  { id: 'sample-coorg-coffee-grove', name: 'Sample Coorg Coffee Grove Stay', city: 'Madikeri', star_rating: 4, address: 'Madikeri, Coorg, Karnataka', amenities: ['Wi-Fi', 'Breakfast', 'Parking', 'Coffee estate walks'], status: 'active' },
  { id: 'sample-hampi-heritage-courtyard', name: 'Sample Hampi Heritage Courtyard', city: 'Hospet', star_rating: 3, address: 'Hospet, Karnataka', amenities: ['Wi-Fi', 'Breakfast', 'Local guide desk', 'Air conditioning'], status: 'active' },
  { id: 'sample-gokarna-seabreeze', name: 'Sample Gokarna Seabreeze Stay', city: 'Gokarna', star_rating: 4, address: 'Gokarna, Karnataka', amenities: ['Wi-Fi', 'Breakfast', 'Beach access', 'Restaurant'], status: 'active' },
  { id: 'sample-munnar-tea-valley', name: 'Sample Munnar Tea Valley Lodge', city: 'Munnar', star_rating: 4, address: 'Munnar, Kerala', amenities: ['Wi-Fi', 'Breakfast', 'Tea garden views', 'Parking'], status: 'active' },
  { id: 'sample-wayanad-forest-edge', name: 'Sample Wayanad Forest Edge Retreat', city: 'Kalpetta', star_rating: 3, address: 'Kalpetta, Wayanad, Kerala', amenities: ['Wi-Fi', 'Breakfast', 'Nature walks', 'Restaurant'], status: 'active' },
  { id: 'sample-jaipur-pink-city-haveli', name: 'Sample Jaipur Pink City Haveli', city: 'Jaipur', star_rating: 4, address: 'Jaipur, Rajasthan', amenities: ['Wi-Fi', 'Breakfast', 'Heritage courtyard', 'Restaurant'], status: 'active' },
  { id: 'sample-rishikesh-riverside', name: 'Sample Rishikesh Riverside Wellness Stay', city: 'Rishikesh', star_rating: 4, address: 'Rishikesh, Uttarakhand', amenities: ['Wi-Fi', 'Yoga space', 'Vegetarian meals', 'Riverside access'], status: 'active' },
  { id: 'sample-udaipur-lakefront-haveli', name: 'Sample Udaipur Lakefront Haveli', city: 'Udaipur', star_rating: 4, address: 'Udaipur, Rajasthan', amenities: ['Wi-Fi', 'Breakfast', 'Lake views', 'Restaurant'], status: 'active' },
  { id: 'sample-alleppey-backwater-stay', name: 'Sample Alleppey Backwater Houseboat Stay', city: 'Alappuzha', star_rating: 3, address: 'Alappuzha, Kerala', amenities: ['Private houseboat', 'Onboard meals', 'Crew', 'Village stops'], status: 'active' },
  { id: 'sample-leh-mountain-guesthouse', name: 'Sample Leh Mountain View Guesthouse', city: 'Leh', star_rating: 3, address: 'Leh, Ladakh', amenities: ['Wi-Fi', 'Breakfast', 'Heating', 'Acclimatisation support'], status: 'active' }
];

const rooms = [
  { id: 'sample-coorg-estate-room', hotel_id: 'sample-coorg-coffee-grove', type: 'Estate view double room', beds: 1, capacity: 2, price_per_night: 6800, total_rooms: 6, available_rooms: 6 },
  { id: 'sample-hampi-courtyard-room', hotel_id: 'sample-hampi-heritage-courtyard', type: 'Courtyard double room', beds: 1, capacity: 2, price_per_night: 5200, total_rooms: 8, available_rooms: 8 },
  { id: 'sample-gokarna-sea-room', hotel_id: 'sample-gokarna-seabreeze', type: 'Sea view double room', beds: 1, capacity: 2, price_per_night: 7600, total_rooms: 6, available_rooms: 6 },
  { id: 'sample-munnar-tea-room', hotel_id: 'sample-munnar-tea-valley', type: 'Tea garden double room', beds: 1, capacity: 2, price_per_night: 7200, total_rooms: 8, available_rooms: 8 },
  { id: 'sample-wayanad-forest-room', hotel_id: 'sample-wayanad-forest-edge', type: 'Forest view cottage', beds: 1, capacity: 2, price_per_night: 6400, total_rooms: 5, available_rooms: 5 },
  { id: 'sample-jaipur-haveli-room', hotel_id: 'sample-jaipur-pink-city-haveli', type: 'Heritage double room', beds: 1, capacity: 2, price_per_night: 9500, total_rooms: 7, available_rooms: 7 },
  { id: 'sample-rishikesh-riverside-room', hotel_id: 'sample-rishikesh-riverside', type: 'Riverside double room', beds: 1, capacity: 2, price_per_night: 6900, total_rooms: 8, available_rooms: 8 },
  { id: 'sample-udaipur-lake-room', hotel_id: 'sample-udaipur-lakefront-haveli', type: 'Lake view double room', beds: 1, capacity: 2, price_per_night: 10800, total_rooms: 6, available_rooms: 6 },
  { id: 'sample-alleppey-houseboat-room', hotel_id: 'sample-alleppey-backwater-stay', type: 'Private houseboat cabin', beds: 1, capacity: 2, price_per_night: 14500, total_rooms: 4, available_rooms: 4 },
  { id: 'sample-leh-guesthouse-room', hotel_id: 'sample-leh-mountain-guesthouse', type: 'Heated double room', beds: 1, capacity: 2, price_per_night: 8500, total_rooms: 6, available_rooms: 6 }
];

function scheduleAfter(days, departureHour, durationHours) {
  const departure = new Date();
  departure.setDate(departure.getDate() + days);
  departure.setHours(departureHour, 0, 0, 0);
  const arrival = new Date(departure.getTime() + durationHours * 60 * 60 * 1000);
  const localDateTime = (date) => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-') + `T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  return { departure_at: localDateTime(departure), arrival_at: localDateTime(arrival) };
}

const transport = [
  { id: 'sample-coorg-bus', package_id: 'coorg-coffee-estate-retreat', mode: 'bus', operator: 'Sample coach operator', from_location: 'Bengaluru', to_location: 'Madikeri', ...scheduleAfter(45, 6, 6), class_type: 'Air-conditioned coach', seat_capacity: 40, seats_available: 40, fare: 950, pickup_details: 'Sample pickup point in Bengaluru; confirm before travel', drop_details: 'Madikeri bus stand' },
  { id: 'sample-hampi-bus', package_id: 'hampi-heritage-trail', mode: 'bus', operator: 'Sample sleeper coach operator', from_location: 'Bengaluru', to_location: 'Hospet', ...scheduleAfter(46, 21, 8), class_type: 'Air-conditioned sleeper coach', seat_capacity: 36, seats_available: 36, fare: 1150, pickup_details: 'Sample pickup point in Bengaluru; confirm before travel', drop_details: 'Hospet bus stand' },
  { id: 'sample-gokarna-bus', package_id: 'gokarna-beach-escape', mode: 'bus', operator: 'Sample coastal coach operator', from_location: 'Bengaluru', to_location: 'Gokarna', ...scheduleAfter(47, 20, 10), class_type: 'Air-conditioned sleeper coach', seat_capacity: 36, seats_available: 36, fare: 1350, pickup_details: 'Sample pickup point in Bengaluru; confirm before travel', drop_details: 'Gokarna bus stand' },
  { id: 'sample-munnar-coach', package_id: 'munnar-tea-hills', mode: 'coach', operator: 'Sample Kerala coach operator', from_location: 'Kochi', to_location: 'Munnar', ...scheduleAfter(48, 7, 5), class_type: 'Air-conditioned coach', seat_capacity: 32, seats_available: 32, fare: 850, pickup_details: 'Sample pickup point in Kochi; confirm before travel', drop_details: 'Munnar town' },
  { id: 'sample-wayanad-bus', package_id: 'wayanad-rainforest-stay', mode: 'bus', operator: 'Sample hill-country bus operator', from_location: 'Kozhikode', to_location: 'Kalpetta', ...scheduleAfter(49, 8, 3), class_type: 'Air-conditioned bus', seat_capacity: 40, seats_available: 40, fare: 650, pickup_details: 'Sample pickup point in Kozhikode; confirm before travel', drop_details: 'Kalpetta bus stand' },
  { id: 'sample-jaipur-bus', package_id: 'jaipur-royal-heritage', mode: 'bus', operator: 'Sample intercity coach operator', from_location: 'Delhi', to_location: 'Jaipur', ...scheduleAfter(50, 7, 6), class_type: 'Air-conditioned sleeper coach', seat_capacity: 40, seats_available: 40, fare: 1250, pickup_details: 'Sample pickup point in Delhi; confirm before travel', drop_details: 'Jaipur bus terminal' },
  { id: 'sample-rishikesh-bus', package_id: 'rishikesh-himalayan-wellness', mode: 'bus', operator: 'Sample intercity coach operator', from_location: 'Delhi', to_location: 'Rishikesh', ...scheduleAfter(51, 6, 6), class_type: 'Air-conditioned coach', seat_capacity: 40, seats_available: 40, fare: 1050, pickup_details: 'Sample pickup point in Delhi; confirm before travel', drop_details: 'Rishikesh bus terminal' },
  { id: 'sample-udaipur-bus', package_id: 'udaipur-lakefront-getaway', mode: 'bus', operator: 'Sample Rajasthan coach operator', from_location: 'Jaipur', to_location: 'Udaipur', ...scheduleAfter(52, 7, 7), class_type: 'Air-conditioned sleeper coach', seat_capacity: 36, seats_available: 36, fare: 1400, pickup_details: 'Sample pickup point in Jaipur; confirm before travel', drop_details: 'Udaipur bus terminal' },
  { id: 'sample-alleppey-bus', package_id: 'alleppey-backwater-cruise', mode: 'bus', operator: 'Sample Kerala intercity operator', from_location: 'Kochi', to_location: 'Alappuzha', ...scheduleAfter(53, 8, 2), class_type: 'Air-conditioned bus', seat_capacity: 40, seats_available: 40, fare: 550, pickup_details: 'Sample pickup point in Kochi; confirm before travel', drop_details: 'Alappuzha bus stand' },
  { id: 'sample-leh-private-transfer', package_id: 'leh-ladakh-expedition', mode: 'cab', operator: 'Sample local transfer provider', from_location: 'Leh', to_location: 'Pangong Lake', ...scheduleAfter(54, 6, 5), class_type: 'Private SUV', seat_capacity: 6, seats_available: 6, fare: 6500, pickup_details: 'Sample pickup in Leh; confirm route and acclimatisation plan', drop_details: 'Pangong Lake area' }
];

async function seed() {
  const { db, FieldValue } = require('../db');
  const entries = [
    ...destinations.map((record) => ({ collection: 'destinations', record })),
    ...packages.map((record) => ({ collection: 'packages', record })),
    ...hotels.map((record) => ({ collection: 'hotels', record })),
    ...rooms.map((record) => ({ collection: 'rooms', record })),
    ...transport.map((record) => ({ collection: 'transport', record }))
  ];
  let created = 0;
  let existing = 0;

  for (const { collection, record } of entries) {
    const ref = db.collection(collection).doc(record.id);
    const snapshot = await ref.get();
    if (snapshot.exists) {
      existing += 1;
      console.log(`Kept existing ${collection}/${record.id}`);
      continue;
    }
    const { id, ...data } = record;
    await ref.create({
      ...data,
      created_at: FieldValue.serverTimestamp(),
      updated_at: FieldValue.serverTimestamp()
    });
    created += 1;
    console.log(`Created ${collection}/${id}`);
  }

  console.log(`Travel seed complete: ${created} created, ${existing} already present.`);
}

if (require.main === module) {
  seed().catch((error) => {
    console.error(`Travel seed failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { destinations, packages, hotels, rooms, transport, scheduleAfter };
