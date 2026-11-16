/**
 * staticContent.js
 * ──────────────────────────────────────────────
 * Fixed, unchanging content for the site.
 * The Home page and shared sections read ONLY from this file.
 * Edit text here — no code changes needed.
 */


export const BRAND_NAME = 'Aavara';

export const heroSlides = [
  {
    type: 'brand',
    image: 'https://images.pexels.com/photos/14581330/pexels-photo-14581330.jpeg?auto=compress&cs=tinysrgb&w=1920',
    eyebrow: 'A Travel Journal',
    headline: 'Places I went, people I met, and the Relation in between.',
    subtext:
      'A quiet archive of my trips — the ones that went sideways, the ones I did not want to come home from, and the cups of chai that held them together.',
    cta: { label: 'Open the journey map', to: '/journey' },
  },
  {
    type: 'quote',
    image: 'https://images.pexels.com/photos/13513663/pexels-photo-13513663.jpeg?auto=compress&cs=tinysrgb&w=1920',
    quote: 'Travel is the only thing you buy that makes you richer.',
    attribution: 'Anonymous',
  },
  {
    type: 'quote',
    image: 'https://images.pexels.com/photos/8037061/pexels-photo-8037061.jpeg?auto=compress&cs=tinysrgb&w=1920',
    quote: 'We travel not to escape life, but for life not to escape us.',
    attribution: 'Anonymous',
  },
  {
    type: 'quote',
    image: 'https://images.pexels.com/photos/28428787/pexels-photo-28428787.jpeg?auto=compress&cs=tinysrgb&w=1920',
    quote: 'The world is a book, and those who do not travel read only one page.',
    attribution: 'Saint Augustine',
  },
];

export const aboutContent = {
  heading: 'About Me',
  photo: '/static_content/profile_final_retouched_cinematic.jpg',
  photoAlt: 'Aniket Chandiwade, solo bike ride exploration',
  paragraphs: [
    "I'm Aniket. For me, travel is driven by simple curiosity and the quiet focus of exploring places alone on two wheels. I love solo bike rides — mapping out every route and turn with proper preparation, but leaving plenty of room to take my time once I'm on the asphalt.",
    "I ride not to rush, but to see quiet corners, visit small towns waking up, and stop for an honest cup of tea at roadside stalls before the world gets busy. This site is just an open, personal scrapbook to keep track of the routes taken, the quiet roads, and the memories gathered along the way.",
  ],
  manifesto: {
    superhead: "WHY I RIDE",
    headline: "Curiosity Doesn't Wait for Perfect Roads.",
    quote: "The road doesn't ask for credentials. It only asks for focus — and gives back clarity.",
    pillars: [
      {
        number: "01",
        title: "Preparation Over Chance",
        desc: "Confidence isn't luck. Every solo route is mapped with care — fuel stops, terrain, and weather respected before the kickstand goes up."
      },
      {
        number: "02",
        title: "Solitude as Focus",
        desc: "Inside the helmet, life simplifies. Solo riding isn't about escaping; it's about being entirely present with the machine and the asphalt."
      },
      {
        number: "03",
        title: "Curiosity Over Checklists",
        desc: "The destination is an excuse to start. The real reward is watching small towns wake up and discovering quiet corners off the map."
      }
    ]
  }
};

export const socialLinks = [
  {
    label: 'Instagram',
    url: 'https://www.instagram.com/mr._aniket_2004/',
    icon: 'instagram',
  },
  {
    label: 'GitHub',
    url: 'https://github.com/mr-aniket-2004',
    icon: 'github',
  },
  
];

export const footerContent = {
  tagline: 'A quiet archive of roads, chai, and the people I met along the way.',
  madeBy: 'Made by Aniket Chandiwade',
  copyright: `© ${new Date().getFullYear()} ${BRAND_NAME}. All photos are mine unless noted.`,
};

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Me', to: '/#about' },
  { label: 'Journey Map', to: '/journey' },
];
