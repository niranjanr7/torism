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

async function seed() {
  const { db, FieldValue } = require('../db');
  const entries = [
    ...destinations.map((record) => ({ collection: 'destinations', record })),
    ...packages.map((record) => ({ collection: 'packages', record }))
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

module.exports = { destinations, packages };
