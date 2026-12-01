// Everything on the site comes from this file. Edit it, refresh, done.
//
// The whole site is one chat app.
// Home (Me)  -> a scripted chat about you: about, photo, facts, tags, now, wins, ending,
//               then "Rahul joined the chat" with outro (kicker under the join line, hello + line as your message)
// Work       -> projects[]: each project is a folder in the sidebar with one chat, and an agent
//               sub-session under it for Planner, Designer, Engineer and Reviewer
// Library    -> library[]   (any photos or screenshots)
// Links      -> links[]     (the first three also show up under your message at the end of Home)
//
// Add a project: copy one object in `projects` and change it. Every field except
// id, name and line is optional; an agent only shows up if it has something to say.
//   line:     one sentence; it is also the chat's title in the sidebar
//   link:     the main link (a GitHub repo shows as "GitHub")
//   links:    more links, e.g. [{ label: 'Devpost', href: 'https://...' }]
//   demo:     one of the demos in demos.js. The Designer shows it inside its reply.
//             Without one, the Designer shows `images` instead.
//   planner:  paragraphs explaining what it is and why
//   engineer: { stack: [...], notes: [...] }
//   reviewer: { wins: [...], limits: [...] }
// The Designer agent is always there.
//
// The copy is a first draft written from your GitHub. Rewrite it in your own voice.
window.CONTENT = {
  name: 'Rahul Vuta',
  question: 'who is rahul vuta?',

  about: [
    'Rahul is a junior at Marvin Ridge High School in Waxhaw, North Carolina.',
    'He builds software for people who usually get skipped: Deaf and hard-of-hearing people in group conversations, students with ADHD, crews working outside in the heat.',
    "He'd rather a tool say \"I'm not sure\" than be confidently wrong, and he builds his that way.",
  ],

  // Swap in a real photo of you. Square works best.
  photo: { src: 'assets/avatar.png', file: 'rahul_portrait.png', alt: 'Portrait of Rahul' },

  facts: ['Waxhaw, NC', 'Marvin Ridge High School', 'Class of 2028'],
  tags: ['Python', 'TypeScript', 'React', 'FastAPI', 'Electron', 'local LLMs', 'hackathons', 'agent teams'],

  now: [
    'Building the A.C.R.E backend with two coding agents',
    'Testing Voxli, live captions for group conversations',
    'Junior year: AP Calc AB, AP Lang, AP Seminar',
  ],

  wins: [
    { year: '2026', what: '2nd place', where: 'Grizzly Hacks III', note: 'of 217' },
    { year: '2026', what: 'Top 10 finalist', where: 'NC FBLA States, Website Coding' },
    { year: '2026', what: '103/100', where: 'ReverieHacks, ShadeCast' },
    { year: '2025', what: 'Honorable mention', where: 'Congressional App Challenge, NC-08' },
  ],

  ending: [
    'One more thing.',
    'No model ran just now. Nothing on this page was generated.',
    "You've been scrolling through a script Rahul wrote.",
  ],

  outro: {
    kicker: 'No model. No prompt. Just me.',
    hello: "Hi, I'm <em>Rahul.</em>",
    line: 'I build software for people who usually get skipped. Thanks for scrolling all the way down.',
  },

  projects: [
    {
      id: 'voxli', name: 'Voxli', year: '2026', line: 'Live captions for group conversations',
      link: 'https://github.com/rahulvuta/voxli',
      images: [{ src: 'assets/voxli.jpg', focus: 'center 35%' }, { src: 'assets/voxli-people.jpg', focus: 'center 20%' }],
      planner: [
        "Voxli puts live captions for a whole group conversation on one phone. It's built for Deaf and hard-of-hearing people: set the phone on the table and read who is saying what, as they say it.",
        'Normal captioning apps lose track of who is talking. Voxli keeps each speaker consistent with voice embeddings, and when it is not sure, it shows a "?" instead of a confident wrong name.',
        'When two people talk at once, it splits the overlap into two streams so nobody gets dropped.',
      ],
      demo: 'voxli',
      engineer: {
        stack: ['Python 3.12', 'FastAPI', 'React', 'WebSockets', 'Deepgram Nova-3', 'Parakeet (MLX)', 'ECAPA embeddings', 'Claude via OpenRouter'],
        notes: [
          'The phone streams 16 kHz audio over a WebSocket to a FastAPI backend.',
          'If Deepgram goes down, it fails over to an on-device model without losing captions.',
          'Claude only adds structure, like who replied to whom. A guard rejects any model output that changes the caption text.',
        ],
      },
      reviewer: {
        limits: [
          'So far it has only been tested on synthetic speech, with no real DHH users yet. Real-world accuracy will be lower.',
          'iPhone Safari sends duplicated mono audio, so direction finding does not work there yet. The app detects it and says so.',
        ],
      },
    },
    {
      id: 'shadecast', name: 'ShadeCast', year: '2026', line: 'One work/rest verdict for outdoor crews',
      link: 'https://github.com/rahulvuta/ShadeCast',
      images: [{ src: 'assets/shadecast.jpg', focus: 'left top' }, { src: 'assets/shadecast-clock.jpg' }, { src: 'assets/shadecast-map.jpg' }],
      planner: [
        'Supervisors of outdoor crews check a heat app and an air-quality map, then guess. ShadeCast does that combined check for them.',
        'Pick a location and it returns one verdict (GO, CAUTION, RESTRICT, or STOP) from heat, modeled wildfire smoke, UV, air quality, wind, and storm alerts, plus how many minutes to work and rest in shade.',
        'If the input data is bad, it says so on screen instead of giving a verdict it cannot back up.',
      ],
      demo: 'shadecast',
      engineer: {
        stack: ['Python', 'TypeScript', 'React', 'Alembic', 'Open-Meteo', 'NASA POWER', 'NASA FIRMS', 'NWS alerts'],
        notes: [
          'Weather and air-quality data come from open APIs that work at any coordinates, with NWS alerts layered on in the US.',
          'Six sensitivity profiles (asthma, cardiovascular, over 65, and more) change the thresholds.',
          'The supervisor shift sheet is built in the browser as a PDF, with a QR code back to the live plan.',
        ],
      },
      reviewer: {
        wins: ['103/100 at ReverieHacks, including full marks for impact and technical execution.'],
        limits: ['Crew briefings are English only in the app right now, even though the API has Spanish and Vietnamese templates.'],
      },
    },
    {
      id: 'cclear', name: 'CCLEAR', year: '2026', line: 'A focus browser for students with ADHD',
      link: 'https://github.com/rahulvuta/CCLEAR',
      planner: [
        "CCLEAR is a desktop browser that remembers why you opened it. You type a goal, and it keeps that goal visible while you work.",
        'Each tab gets a dot showing whether it fits the goal. After a while off-task, it offers a gentle nudge you can dismiss, never an alarm.',
        'Long pages get a reader view, a line-focus ruler, and a simplify mode. All the AI runs locally through Ollama, so nothing you read leaves your Mac.',
      ],
      demo: 'cclear',
      engineer: {
        stack: ['Electron', 'React', 'TypeScript', 'Ollama', 'Qwen3 4B'],
        notes: [
          'The assistant can only propose actions. Deterministic code decides what runs, and typing into password or card fields is refused.',
          'Simplified text is checked by rules: numbers are never invented, and you are always one click from the original.',
        ],
      },
      reviewer: {
        wins: ['2nd place at Grizzly Hacks III, out of 217 participants.'],
        limits: ['In-place simplify is the least reliable feature. It simplified 9 of 11 long test paragraphs, so Reader view is the safer option.'],
      },
    },
    {
      id: 'acre', name: 'A.C.R.E', year: '2026', line: "Stress-tests a farmer's crop plan against decades of NASA weather",
      planner: [
        "A.C.R.E replays a farmer's crop plan against decades of real NASA weather and the published farming guidance for that place, to show how the plan would have held up.",
        'It is a historical simulation, never a forecast, and every number is labeled with where it came from.',
      ],
      engineer: {
        stack: ['Python', 'TypeScript', 'NASA POWER', 'SoilGrids'],
        notes: [
          'Rahul owns the backend and runs it with two Claude coding agents. His teammate Abhi owns the frontend.',
          'Missing data stays blank instead of turning into zero, and AI-found sources are never marked as verified.',
        ],
      },
    },
    {
      id: 'chancify', name: 'Chancify', year: '2025', line: 'College admissions odds across 1,600+ colleges',
      link: 'https://chancifyai.com',
      planner: [
        'Chancify scores a student profile across 20 weighted factors against more than 1,600 colleges, to help build a stronger college list.',
        'Rahul designed the interface and built the frontend on a three-person team.',
      ],
      engineer: { stack: ['Next.js', 'React', 'Python', 'FastAPI', 'IPEDS', 'College Scorecard'] },
    },
    {
      id: 'earthsfirewall', name: "Earth's Firewall", year: '2025', line: 'Asteroid impact simulator for NASA Space Apps',
      link: 'https://github.com/rahulvuta/EarthsFirewall',
      planner: [
        'Built for the 2025 NASA Space Apps Challenge with a team in Charlotte. Pick a real asteroid from NASA data, simulate the impact, then try to defend Earth.',
      ],
      engineer: { stack: ['Flask', 'NumPy', 'SciPy', 'Three.js', 'D3.js', 'NASA NEO API'] },
    },
  ],

  library: [
    { src: 'assets/avatar.png', caption: 'rahul_portrait.png (swap me)' },
    { src: 'assets/shadecast.jpg', caption: 'ShadeCast, live Phoenix verdict' },
    { src: 'assets/voxli.jpg', caption: 'Voxli, overlapping speakers' },
    { src: 'assets/cockpit.jpg', caption: 'My old site, a 3D cockpit' },
    { src: 'assets/shadecast-clock.jpg', caption: 'ShadeCast, 24-hour risk clock' },
    { src: 'assets/voxli-people.jpg', caption: 'Voxli, people in the room' },
    { src: 'assets/shadecast-map.jpg', caption: 'ShadeCast, air quality map' },
  ],

  links: [
    { icon: 'github', label: 'GitHub', handle: 'github.com/rahulvuta', href: 'https://github.com/rahulvuta', desc: 'Code for everything here, plus experiments that never made it to a demo.' },
    { icon: 'linkedin', label: 'LinkedIn', handle: 'in/rahul-vuta', href: 'https://www.linkedin.com/in/rahul-vuta-5430523a2/', desc: 'School, awards, and the formal version of all this.' },
    { icon: 'mail', label: 'Email', handle: 'vutarahul@gmail.com', href: 'mailto:vutarahul@gmail.com', desc: 'The fastest way to reach me.' },
    { icon: 'globe', label: 'Chancify', handle: 'chancifyai.com', href: 'https://chancifyai.com', desc: 'College admissions odds. I designed and built the frontend.' },
    { icon: 'globe', label: 'Cockpit', handle: 'my old portfolio', href: 'https://rahul-vuta-portfolio.onrender.com/', desc: 'My last site: a 3D spaceship cockpit you sit inside.' },
  ],
};
