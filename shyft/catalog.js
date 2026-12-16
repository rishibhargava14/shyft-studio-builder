/**
 * Industry knowledge graph for zero-prompt onboarding.
 * Provides pre-tuned palettes, services, starter priced items, quick signature chips,
 * and fulfillment/action semantics so non-tech-savvy owners tap instead of typing.
 */
module.exports = {
  cafe: {
    label: 'Café & Food', noun: 'café', icon: '☕', mode: 'food', actionVerb: 'Add',
    pal: { bg: '#FBF6EF', ink: '#2B1D14', acc: '#B4532A', acc2: '#BE185D', soft: '#F1E4D3' },
    services: ['Coffee & Chai', 'Breakfast', 'Fresh Bakes', 'Birthday Orders', 'Catering'],
    signatures: ['Kulhad Masala Chai', 'Bun Maska', 'Filter Coffee', 'Cold Brew'],
    starterItems: [
      { name: 'Masala Kulhad Chai', price: '30', desc: 'Brewed fresh with crushed ginger and cardamom.' },
      { name: 'Bun Maska & Jam', price: '55', desc: 'Warm toasted pav with whipped butter.' },
      { name: 'Classic Cold Coffee', price: '110', desc: 'Rich espresso blended with chilled milk.' },
      { name: 'Cheese Toast Sandwich', price: '95', desc: 'Grilled sourdough with house green chutney.' }
    ],
    cta: 'Reserve a table', tag: 'Made fresh, every morning.'
  },
  salon: {
    label: 'Salon & Spa', noun: 'salon', icon: '✂️', mode: 'booking', actionVerb: 'Select',
    pal: { bg: '#FAF5F7', ink: '#2A1620', acc: '#B0316A', acc2: '#7C3AED', soft: '#F3DDE6' },
    services: ['Haircut & Styling', 'Colour', 'Facial', 'Bridal Makeup', 'Spa'],
    signatures: ['Bridal Makeup', 'Keratin Smooth', 'Glow Facial', 'Precision Haircut'],
    starterItems: [
      { name: 'Signature Haircut & Wash', price: '499', desc: 'Consultation, wash, cut and blow-dry finish.' },
      { name: 'Botanical Glow Facial', price: '1299', desc: 'Deep cleanse, steam and brightening mask.' },
      { name: 'Global Hair Colour', price: '2499', desc: 'Ammonia-free shade match with conditioning.' },
      { name: 'Bridal Studio Trial', price: '3999', desc: 'Complete look preview and draping consult.' }
    ],
    cta: 'Book an appointment', tag: 'Look like you, only better.'
  },
  clinic: {
    label: 'Clinic & Care', noun: 'clinic', icon: '🩺', mode: 'booking', actionVerb: 'Select',
    pal: { bg: '#F3F8F8', ink: '#0F2A2E', acc: '#0E7C7B', acc2: '#1D4ED8', soft: '#D8ECEC' },
    services: ['General Checkup', 'Child Care', 'Dental', 'Lab Tests', 'Home Visits'],
    signatures: ['Same-day Consult', 'Pain-free Dental', 'Family Health Care', 'Home Sample Pickup'],
    starterItems: [
      { name: 'Doctor Consultation', price: '400', desc: '15–20 minute unhurried checkup and prescription.' },
      { name: 'Full Body Health Panel', price: '999', desc: '60+ essential blood markers with digital report.' },
      { name: 'Dental Scaling & Polish', price: '800', desc: 'Gentle ultrasonic cleaning and oral exam.' },
      { name: 'Home Visit Checkup', price: '750', desc: 'Senior-friendly care in the comfort of home.' }
    ],
    cta: 'Book a visit', tag: 'Care that listens first.'
  },
  gym: {
    label: 'Gym & Fitness', noun: 'gym', icon: '🏋️', mode: 'booking', actionVerb: 'Select',
    pal: { bg: '#0F1115', ink: '#F4F5F7', acc: '#C6F432', acc2: '#2EE6D6', soft: '#1B1F27' },
    services: ['Strength Training', 'Personal Coaching', 'Yoga', 'Cardio Zone', 'Diet Plans'],
    signatures: ['1-on-1 Transformation', 'Morning Yoga Batch', 'Strength & Conditioning', 'Fat Loss Coaching'],
    starterItems: [
      { name: 'Monthly Gym Access', price: '1500', desc: 'Full floor access, lockers and trainer guidance.' },
      { name: 'Personal Training (12 Sessions)', price: '5999', desc: 'Custom workout split and weekly form check.' },
      { name: 'Sunrise Yoga Batch', price: '1200', desc: 'Mobility, breathwork and core stability.' },
      { name: 'Custom Nutrition Plan', price: '999', desc: 'Home-cooked Indian meal macros tailored to you.' }
    ],
    cta: 'Start free trial', tag: 'Show up. We handle the rest.'
  },
  shop: {
    label: 'Shop & Retail', noun: 'shop', icon: '🛍️', mode: 'retail', actionVerb: 'Add',
    pal: { bg: '#F6F7FB', ink: '#14172B', acc: '#3F4BD6', acc2: '#A21CAF', soft: '#E1E4F7' },
    services: ['New Arrivals', 'Festive Offers', 'Gift Wrapping', 'Home Delivery', 'Custom Orders'],
    signatures: ['Curated Gift Hampers', 'Same-day Delivery', 'Festive Specials', 'Handpicked Quality'],
    starterItems: [
      { name: 'Signature Gift Box', price: '799', desc: 'Ready-to-gift curated box with custom note.' },
      { name: 'Weekly Bestseller Pack', price: '499', desc: 'Our most loved items bundled at member value.' },
      { name: 'Custom Order Request', price: '999', desc: 'Personalised sizing, wrapping or bulk prep.' }
    ],
    cta: 'Order on WhatsApp', tag: 'Everything you need, close to home.'
  },
  service: {
    label: 'Home & Repair Services', noun: 'service business', icon: '🔧', mode: 'service', actionVerb: 'Select',
    pal: { bg: '#F8F6F1', ink: '#1D2318', acc: '#2F7D32', acc2: '#0369A1', soft: '#E3EBD9' },
    services: ['Installation', 'Repair', 'Maintenance Plans', 'Emergency Call-outs', 'Free Quotes'],
    signatures: ['60-min Rapid Arrival', '90-day Work Warranty', 'Transparent Pricing', 'AC & Appliance Care'],
    starterItems: [
      { name: 'Inspection & Diagnosis', price: '199', desc: 'Adjusted against repair bill when you proceed.' },
      { name: 'Deep Service & Tune-up', price: '599', desc: 'Complete cleaning, safety check and testing.' },
      { name: 'Annual Maintenance Plan', price: '1999', desc: 'Priority visits and 2 scheduled tune-ups/year.' }
    ],
    cta: 'Get a free quote', tag: 'On time. Done right.'
  },
  bakery: {
    label: 'Bakery & Sweets', noun: 'bakery', icon: '🧁', mode: 'food', actionVerb: 'Add',
    pal: { bg: '#FFF9F5', ink: '#261815', acc: '#C2410C', acc2: '#BE185D', soft: '#FCE7DC' },
    services: ['Cakes', 'Breads', 'Indian Sweets', 'Cookies', 'Party Orders'],
    signatures: ['Eggless Custom Cakes', 'Warm Almond Croissants', 'Pure Ghee Motichoor', 'Belgian Truffle Cake'],
    starterItems: [
      { name: 'Belgian Chocolate Truffle (500g)', price: '650', desc: 'Moist dark sponge layered with silky ganache.' },
      { name: 'Assorted Mithai Box (500g)', price: '480', desc: 'Pure desi ghee festive sweets packed fresh.' },
      { name: 'Butter Cookies Tin', price: '240', desc: 'Crisp, melt-in-mouth bakery biscuits.' }
    ],
    cta: 'Order now', tag: 'Baked today, gone by evening.'
  },
  restaurant: {
    label: 'Restaurant & Dhaba', noun: 'restaurant', icon: '🍛', mode: 'food', actionVerb: 'Add',
    pal: { bg: '#FFF8F4', ink: '#261414', acc: '#B91C1C', acc2: '#C2410C', soft: '#FDE2E1' },
    services: ['Dine In', 'Takeaway', 'Home Delivery', 'Family Meals', 'Party Catering'],
    signatures: ['Dal Makhani', 'Tandoori Platter', 'Special Thali', 'Dum Biryani'],
    starterItems: [
      { name: 'Homestyle Special Thali', price: '240', desc: '2 sabzis, dal, paneer, 3 rotis, rice & sweet.' },
      { name: 'Smoky Tandoori Platter', price: '420', desc: 'Charred skewers served with mint chutney.' },
      { name: 'Family Biryani Handi', price: '680', desc: 'Slow-cooked aromatic basmati for 3–4 people.' }
    ],
    cta: 'Book a table', tag: 'Food worth coming back for.'
  },
  grocery: {
    label: 'Grocery & Kirana', noun: 'store', icon: '🥦', mode: 'retail', actionVerb: 'Add',
    pal: { bg: '#F4FAF5', ink: '#122619', acc: '#15803D', acc2: '#0F766E', soft: '#DCFCE7' },
    services: ['Daily Essentials', 'Fresh Produce', 'Dairy', 'Home Delivery', 'Monthly Packs'],
    signatures: ['30-min Free Delivery', 'Farm-fresh Morning Greens', 'Monthly Ration Packs', 'Organic Staples'],
    starterItems: [
      { name: 'Fresh Fruit & Veg Basket', price: '350', desc: 'Morning mandi picks cleaned and packed.' },
      { name: 'Monthly Family Essentials', price: '1999', desc: 'Atta, rice, dals and cold-pressed oils.' },
      { name: 'Farm Dairy Combo', price: '180', desc: 'A2 milk, fresh paneer and homemade curd.' }
    ],
    cta: 'Order on WhatsApp', tag: 'Your daily needs, delivered.'
  },
  fashion: {
    label: 'Fashion & Boutique', noun: 'boutique', icon: '👗', mode: 'retail', actionVerb: 'Add',
    pal: { bg: '#FDF6FB', ink: '#241428', acc: '#A21CAF', acc2: '#DB2777', soft: '#F5D0FE' },
    services: ['Sarees', 'Kurtis', 'Men\'s Wear', 'Stitching', 'Alterations'],
    signatures: ['Handloom Sarees', 'Custom Blouse Tailoring', 'Festive Kurtis', '48-hr Alterations'],
    starterItems: [
      { name: 'Handloom Cotton Kurti Set', price: '1499', desc: 'Breathable block-print set with dupatta.' },
      { name: 'Custom Designer Stitching', price: '850', desc: 'Measured fitting with lining and finishing.' },
      { name: 'Festive Silk Saree', price: '3499', desc: 'Woven zari border with matching blouse piece.' }
    ],
    cta: 'Shop the collection', tag: 'Wear what feels like you.'
  },
  jewellery: {
    label: 'Jewellery', noun: 'jewellery store', icon: '💍', mode: 'retail', actionVerb: 'Select',
    pal: { bg: '#FCF9F2', ink: '#261D0D', acc: '#92400E', acc2: '#A16207', soft: '#FEF3C7' },
    services: ['Gold', 'Silver', 'Bridal Sets', 'Custom Design', 'Repair & Polish'],
    signatures: ['BIS Hallmarked Gold', 'Custom Bridal Sets', 'Temple Jewellery', 'Instant Gold Polish'],
    starterItems: [
      { name: '916 Hallmark Gold Jhumkas', price: '18500', desc: 'Lightweight everyday festive craftsmanship.' },
      { name: 'Pure Silver Gift Coin (10g)', price: '1150', desc: 'Certified 999 purity in velvet box.' },
      { name: 'Custom Bridal Styling', price: '0', desc: 'Private viewing and bespoke matching.' }
    ],
    cta: 'See our designs', tag: 'Made to be handed down.'
  },
  education: {
    label: 'Coaching & Tuition', noun: 'coaching centre', icon: '📚', mode: 'booking', actionVerb: 'Select',
    pal: { bg: '#F4F7FD', ink: '#121A33', acc: '#1D4ED8', acc2: '#7C3AED', soft: '#DBEAFE' },
    services: ['School Tuition', 'Spoken English', 'Computer Classes', 'Exam Prep', 'Doubt Sessions'],
    signatures: ['Small 12-Student Batches', 'Weekly Mock Tests', '1-on-1 Doubt Clearing', 'Board Exam Mastery'],
    starterItems: [
      { name: 'Free Demo Class', price: '0', desc: 'Attend a live session and meet the faculty.' },
      { name: 'Monthly Foundation Batch', price: '1800', desc: 'Maths & Science with weekly progress notes.' },
      { name: 'Spoken English & Confidence', price: '1500', desc: 'Practical conversation & interview skills.' }
    ],
    cta: 'Book a demo class', tag: 'Learn it properly, once.'
  },
  photo: {
    label: 'Photography & Studio', noun: 'studio', icon: '📸', mode: 'booking', actionVerb: 'Select',
    pal: { bg: '#F7F5FD', ink: '#1D1530', acc: '#6D28D9', acc2: '#BE123C', soft: '#EDE9FE' },
    services: ['Weddings', 'Pre-wedding', 'Portraits', 'Events', 'Photo Prints'],
    signatures: ['Candid Wedding Films', 'Studio Portraits', 'Same-day Passport Prints', 'Baby Milestone Shoots'],
    starterItems: [
      { name: 'Portrait Studio Session', price: '2499', desc: '45-min guided shoot with 15 retouched photos.' },
      { name: 'Event Coverage (Half Day)', price: '8999', desc: 'Candid + traditional gallery delivered in 48 hrs.' },
      { name: 'Wedding Story Package', price: '35000', desc: 'Full team, cinematic reel & heirloom album.' }
    ],
    cta: 'Check your date', tag: 'Your day, kept forever.'
  },
  events: {
    label: 'Events & Decor', noun: 'event company', icon: '🎉', mode: 'service', actionVerb: 'Select',
    pal: { bg: '#FDF4F8', ink: '#291422', acc: '#DB2777', acc2: '#7C3AED', soft: '#FCE7F3' },
    services: ['Weddings', 'Birthdays', 'Decoration', 'Catering', 'Sound & Lights'],
    signatures: ['Theme Birthday Decor', 'Floral Mandaps', 'Turnkey House Parties', 'Corporate Mixers'],
    starterItems: [
      { name: 'Balloon & Backdrop Setup', price: '3999', desc: 'Custom colour theme installed in 90 minutes.' },
      { name: 'Intimate House Party Package', price: '12500', desc: 'Decor, warm lighting and table styling for 30.' },
      { name: 'Full Wedding Decor Consult', price: '0', desc: 'Moodboard, venue walkthrough and quote.' }
    ],
    cta: 'Plan my event', tag: 'You celebrate. We arrange.'
  },
  travel: {
    label: 'Travel & Tours', noun: 'travel agency', icon: '✈️', mode: 'service', actionVerb: 'Select',
    pal: { bg: '#F2F9FC', ink: '#0F2533', acc: '#0369A1', acc2: '#0F766E', soft: '#E0F2FE' },
    services: ['Tour Packages', 'Flight Tickets', 'Hotel Booking', 'Cab Rental', 'Visa Help'],
    signatures: ['Zero-hassle Family Tours', 'Weekend Getaways', 'Visa Documentation', '24x7 Trip Support'],
    starterItems: [
      { name: 'Weekend Hill Escape (2N/3D)', price: '6999', desc: 'Cab, boutique stay and breakfast included.' },
      { name: 'Flight + Hotel Custom Quote', price: '0', desc: 'Best fare comparison sent on WhatsApp in 15 min.' },
      { name: 'Outstation Innova Rental', price: '3200', desc: 'Clean AC cab with experienced highway driver.' }
    ],
    cta: 'Plan my trip', tag: 'Go further with less fuss.'
  },
  realestate: {
    label: 'Real Estate', noun: 'agency', icon: '🏡', mode: 'service', actionVerb: 'Select',
    pal: { bg: '#F3FAF8', ink: '#102623', acc: '#0F766E', acc2: '#1D4ED8', soft: '#CCFBF1' },
    services: ['Buy', 'Sell', 'Rent', 'Plots', 'Home Loan Help'],
    signatures: ['Verified Title Listings', 'Zero Hidden Brokerage', 'RERA Projects', 'Rental Management'],
    starterItems: [
      { name: '2 BHK Verified Rentals', price: '22000', desc: 'Ready-to-move family flats near metro & schools.' },
      { name: 'Guided Site Visit', price: '0', desc: 'Shortlist 3 matching properties in one tour.' },
      { name: 'Property Valuation & Listing', price: '0', desc: 'Photos, pricing benchmark and verified buyers.' }
    ],
    cta: 'Book a site visit', tag: 'Find the right address.'
  },
  auto: {
    label: 'Auto & Bike Care', noun: 'garage', icon: '🚗', mode: 'booking', actionVerb: 'Select',
    pal: { bg: '#FFF7F2', ink: '#261810', acc: '#C2410C', acc2: '#1D4ED8', soft: '#FFEDD5' },
    services: ['Servicing', 'Washing', 'Denting & Painting', 'Tyres', 'Pickup & Drop'],
    signatures: ['Free Pickup & Drop', 'Foam Wash & Detailing', 'Genuine OEM Parts', 'Same-day Service'],
    starterItems: [
      { name: 'Periodic Car Service', price: '2499', desc: 'Synthetic oil, filters, 40-point check & wash.' },
      { name: 'Two-Wheeler Express Tune', price: '599', desc: 'Oil change, brake check and chain lube in 1 hr.' },
      { name: 'Ceramic Foam Wash & Interior', price: '499', desc: 'Deep vacuum, dashboard polish and shine.' }
    ],
    cta: 'Book a service', tag: 'Smooth rides start here.'
  },
  pets: {
    label: 'Pet Care', noun: 'pet shop', icon: '🐾', mode: 'booking', actionVerb: 'Select',
    pal: { bg: '#F8F5FD', ink: '#1E1530', acc: '#7C3AED', acc2: '#0E7490', soft: '#EDE9FE' },
    services: ['Grooming', 'Pet Food', 'Vet Visits', 'Boarding', 'Accessories'],
    signatures: ['Stress-free Pet Spa', 'Cage-free Boarding', 'Vet-approved Nutrition', 'Puppy First Groom'],
    starterItems: [
      { name: 'Full Bath & Grooming Spa', price: '999', desc: 'Tick-free bath, nail trim, ear clean & blow dry.' },
      { name: 'Cage-free Day Boarding', price: '650', desc: 'Playtime, meals and video updates on WhatsApp.' },
      { name: 'Healthy Treats & Toys Pack', price: '450', desc: 'Natural chews and durable enrichment toys.' }
    ],
    cta: 'Book a slot', tag: 'Happy pets, happy homes.'
  },
  electronics: {
    label: 'Mobile & Electronics', noun: 'store', icon: '📱', mode: 'retail', actionVerb: 'Add',
    pal: { bg: '#F4F5FC', ink: '#151833', acc: '#4338CA', acc2: '#0369A1', soft: '#E0E7FF' },
    services: ['New Phones', 'Repair', 'Accessories', 'Exchange', 'EMI Options'],
    signatures: ['30-min Screen Repair', 'Zero-cost EMI', 'Best Exchange Value', 'Genuine Warranty'],
    starterItems: [
      { name: 'Express Screen Replacement', price: '1999', desc: 'Tested display with 90-day touch warranty.' },
      { name: 'Fast Charger & Cable Kit', price: '799', desc: 'Original PD adapter with braided Type-C cable.' },
      { name: 'Phone Upgrade & Exchange', price: '0', desc: 'Instant quote for your old device on WhatsApp.' }
    ],
    cta: 'Ask for a price', tag: 'Upgrade without the worry.'
  },
  florist: {
    label: 'Florist & Gifts', noun: 'flower shop', icon: '💐', mode: 'retail', actionVerb: 'Add',
    pal: { bg: '#FDF4F8', ink: '#291420', acc: '#BE185D', acc2: '#15803D', soft: '#FCE7F3' },
    services: ['Bouquets', 'Wedding Flowers', 'Gift Hampers', 'Same-day Delivery', 'Decor'],
    signatures: ['2-hour Bouquet Delivery', 'Fresh Rose Boxes', 'Wedding Garlands', 'Handwritten Cards'],
    starterItems: [
      { name: '12 Fresh Roses Bouquet', price: '599', desc: 'Hand-tied with seasonal greens and message card.' },
      { name: 'Celebration Flower & Cake Combo', price: '1199', desc: 'Fresh bouquet paired with 500g truffle cake.' },
      { name: 'Festive Toran & Garland Set', price: '450', desc: 'Marigold and jasmine woven fresh every morning.' }
    ],
    cta: 'Send flowers', tag: 'Say it with something fresh.'
  },
  other: {
    label: 'Something else', noun: 'business', icon: '✨', mode: 'service', actionVerb: 'Select',
    pal: { bg: '#F7F7FC', ink: '#18182B', acc: '#4F46E5', acc2: '#C026D3', soft: '#E0E7FF' },
    services: ['Consultation', 'Products', 'Services', 'Home Delivery', 'Custom Orders'],
    signatures: ['Personalised Service', 'Fast WhatsApp Replies', 'Local Expertise', 'Fair Pricing'],
    starterItems: [
      { name: 'Starter Consultation', price: '0', desc: 'Tell us what you need and get a clear plan.' },
      { name: 'Standard Package', price: '999', desc: 'Our most requested everyday offering.' },
      { name: 'Custom Order', price: '1999', desc: 'Tailored to your exact requirement.' }
    ],
    cta: 'Message us', tag: 'Here when you need us.'
  }
};
