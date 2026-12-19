// Every piece of copy & data in one place — edit here to rebrand the experience.

export const SITE = {
  name: 'GENESIS',
  tagline: 'Beyond the Boundaries of Reality.',
  email: 'hello@genesis.studio',
  repo: 'https://github.com/keyzen44/GENESIS',
  year: 2026,
}

export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

/** Page order (used by the side progress indicator). */
export const SECTIONS = [
  { id: 'home', label: 'Genesis' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'transition', label: 'Metamorphosis' },
  { id: 'contact', label: 'Contact' },
]

export const SECTION_LABELS = {
  home: 'Genesis',
  experience: 'The Experience',
  about: 'About',
  projects: 'Selected Work',
  transition: 'Metamorphosis',
  contact: 'Contact',
}

export const STAGES = [
  {
    id: 'approach',
    title: 'Approach',
    line: 'Every reality begins with a closer look.',
    meta: 'Focal length 85mm · Distance −38%',
  },
  {
    id: 'rotation',
    title: 'Rotation',
    line: 'Shift the axis. Reveal what was hidden.',
    meta: 'Angular velocity 270° · Axis Y',
  },
  {
    id: 'orbit',
    title: 'Orbit',
    line: 'Perspective is not a point. It is a path.',
    meta: 'Camera orbit 360° · Elevation 24°',
  },
  {
    id: 'transformation',
    title: 'Transformation',
    line: 'Matter is fluid. Form is a decision.',
    meta: 'Morph target 0.A → 1.B',
  },
  {
    id: 'transition',
    title: 'Transition',
    line: 'Cross the threshold into what comes next.',
    meta: 'Descent −10.0 units · FOV 50°',
  },
]

export const ABOUT = {
  body: [
    'GENESIS is an independent creative technology studio building immersive digital worlds — where real-time graphics, motion and story converge into a single, living medium.',
    'We prototype the impossible, then engineer it to run at sixty frames per second on the device in your pocket.',
  ],
  principles: [
    { k: '01', t: 'Imagine', d: 'Concepts born from art direction, not templates.' },
    { k: '02', t: 'Engineer', d: 'Shaders, physics and systems crafted from first principles.' },
    { k: '03', t: 'Transcend', d: 'Experiences people feel long after they close the tab.' },
  ],
  stats: [
    { value: 120, suffix: '+', label: 'Immersive worlds launched' },
    { value: 36, suffix: '', label: 'International awards' },
    { value: 60, suffix: 'fps', label: 'Real-time, always' },
    { value: 9, suffix: 'yrs', label: 'Of research & development' },
  ],
  capabilities: [
    'Real-time 3D',
    'Creative Direction',
    'WebGL & WebGPU',
    'Motion Systems',
    'Spatial Computing',
    'Generative Identity',
    'Interactive Installations',
  ],
}

const img = (name) => ({
  src: `/images/projects/${name}.webp`,
  srcSet: `/images/projects/${name}-sm.webp 820w, /images/projects/${name}.webp 1600w, /images/projects/${name}-lg.webp 2400w`,
})

export const PROJECTS = [
  {
    id: 'aether',
    index: '01',
    title: 'Aether',
    tagline: 'A neural interface for spatial computing.',
    category: 'Spatial UI · WebXR',
    year: '2026',
    client: 'Helix Labs',
    role: 'Concept, 3D, Interaction, Engineering',
    duration: '7 months',
    accent: '#5ee7ff',
    image: img('aether'),
    summary:
      'AETHER reimagines the operating system as a living volume of light. Glass-like layers of information float around the user, connected by neural filaments that pulse with every intent.',
    challenge:
      'Spatial interfaces collapse under their own complexity. Helix Labs needed a system that felt weightless, legible at arm’s length and responsive to the subtlest hand gesture.',
    solution:
      'We designed a layered glass grammar driven by a custom refraction shader and a predictive gesture model. Every pane knows its depth, its focus and its relationship to its neighbours.',
    metrics: [
      { value: '3.2M', label: 'Sessions in launch week' },
      { value: '90fps', label: 'Sustained on headsets' },
      { value: '−41%', label: 'Time to complete tasks' },
    ],
    stack: ['WebXR', 'Three.js', 'GLSL', 'Hand tracking', 'Rust · WASM'],
  },
  {
    id: 'nova-prime',
    index: '02',
    title: 'Nova Prime',
    tagline: 'A generative identity for an orbital research lab.',
    category: 'Generative Brand · Real-time 3D',
    year: '2025',
    client: 'Nova Orbital',
    role: 'Identity system, Motion, Web platform',
    duration: '5 months',
    accent: '#a855f7',
    image: img('nova-prime'),
    summary:
      'A brand that is never the same twice. NOVA PRIME’s identity is a chrome portal whose nebula core is generated in real time from live telemetry streamed by the lab’s satellites.',
    challenge:
      'An organisation working at the edge of physics deserved more than a static logo — it needed an identity as dynamic and measurable as the science behind it.',
    solution:
      'We built a generative engine that turns orbital data into light, colour and motion, then deployed it everywhere: web, broadcast, signage and the mission control wall.',
    metrics: [
      { value: '∞', label: 'Unique logo states' },
      { value: '24/7', label: 'Live telemetry rendering' },
      { value: '12', label: 'Touchpoints unified' },
    ],
    stack: ['WebGL', 'Houdini', 'Node telemetry', 'GSAP', 'Custom raymarcher'],
  },
  {
    id: 'synthesis',
    index: '03',
    title: 'Synthesis',
    tagline: 'Sound becomes living, breathing light.',
    category: 'Installation · AI · WebGPU',
    year: '2025',
    client: 'Museum of Future Arts',
    role: 'Concept, Generative art, AV engineering',
    duration: '9 months',
    accent: '#3d6bff',
    image: img('synthesis'),
    summary:
      'SYNTHESIS translates every sound in the room into millions of particles. Voices become rivers of light, footsteps ripple across the walls and silence slowly settles into stillness.',
    challenge:
      'Visitors expected spectacle; the museum wanted contemplation. The piece had to be both — and run for months without a single dropped frame.',
    solution:
      'A WebGPU particle engine fed by an on-device audio model that separates voice, rhythm and texture, each mapped to its own physical force field.',
    metrics: [
      { value: '4M', label: 'Particles in real time' },
      { value: '410K', label: 'Visitors in six months' },
      { value: '0', label: 'Dropped frames' },
    ],
    stack: ['WebGPU', 'Compute shaders', 'On-device ML', 'Web Audio', 'TouchDesigner'],
  },
]

export const TRANSITION_PHASES = [
  { id: 'deconstruct', title: 'Deconstruct', line: 'Every form contains a universe.' },
  { id: 'reimagine', title: 'Reimagine', line: 'A strange attractor — order hiding inside chaos.' },
  { id: 'reassemble', title: 'Reassemble', line: 'From scattered light, a new world takes shape.' },
]
