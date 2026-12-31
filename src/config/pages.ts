/** Metadata for every page worth sharing. The build also turns each entry into a static HTML file. */
export interface PageMeta {
  path: string;
  title: string;
  description: string;
  /** File name in public/social, without its extension. */
  card: string;
}

const HOME: PageMeta = {
  path: '/',
  title: 'Vian Garg · ECE + Robotics',
  description: 'Portfolio of Vian Garg, an ECE student with a Robotics minor working across robotics, automation, controls, autonomous systems, and embedded perception.',
  card: 'home',
};

export const pages: PageMeta[] = [
  HOME,
  { path: '/projects', card: 'projects', title: 'Projects · Vian Garg', description: 'Ten engineering projects by Vian Garg, from rover tracks and robotic welding to flight simulation and a goalie chest protector.' },
  { path: '/about', card: 'about', title: 'About · Vian Garg', description: 'Vian Garg studies ECE and robotics at Carnegie Mellon and works across mechanical electrical interfaces, autonomous navigation, and industrial robotics.' },
  { path: '/academics', card: 'academics', title: 'Academics · Vian Garg', description: 'Vian Garg is pursuing a B.S. in Electrical and Computer Engineering with a Robotics minor at Carnegie Mellon University.' },
  { path: '/resume', card: 'resume', title: 'Résumé · Vian Garg', description: 'Download the current résumé for a concise overview of education, technical experience, and projects.' },
  { path: '/projects/moon-miners', card: 'moon-miners', title: 'Moon Miners · NASA Lunabotics · Vian Garg', description: 'Rover mobility, Nav2 tuning, and Python to ESP32 wireless teleoperation for CMU Moon Miners.' },
  { path: '/projects/emit-lab', card: 'emit-lab', title: 'EMIT Lab · Robotic Welding · Vian Garg', description: 'Robotic welding research at CMU EMIT Lab: UR10e motion recreation and Yaskawa experiment software, simulation, and logging.' },
  { path: '/projects/spirit-buggy', card: 'spirit-buggy', title: 'SPIRIT Buggy · CMU Buggy · Vian Garg', description: 'Composite vehicle fabrication, steering analysis, and heating box instrumentation and thermal control for SPIRIT Buggy.' },
  { path: '/projects/moon-ranger', card: 'moon-ranger', title: 'MoonRanger · Stereo Camera Shroud · Vian Garg', description: 'A stereo camera shroud redesign for chassis fit, sensor visibility, and mounting clearance on the MoonRanger lunar rover.' },
  { path: '/projects/rethink-the-rink', card: 'rethink-the-rink', title: 'AegisVest · Rethink the Rink · Vian Garg', description: 'A hockey goalie chest protector concept with movement powered ventilation and a pentagonal impact lattice.' },
  { path: '/projects/first-global-uae', card: 'first-global-uae', title: 'FIRST Global Team UAE 2024 · Vian Garg', description: 'Led the UAE’s national team to second place among 193 countries at FIRST Global 2024.' },
  { path: '/projects/skyryder', card: 'skyryder', title: 'Skyryder · Vian Garg', description: 'An original playable game project published independently on itch.io.' },
  { path: '/projects/flight-simulator', card: 'flight-simulator', title: 'Flight Simulator · Vian Garg', description: 'A six degree of freedom flight simulator built in Python and Ursina, awarded the AppLovin prize at TartanHacks.' },
  { path: '/projects/halcon', card: 'halcon', title: 'HALCON · Aerodynamics Internship · Vian Garg', description: 'Aerodynamics Engineering Internship at HALCON, EDGE Group in Abu Dhabi: CFD, stability analysis, engineering utilities, and simulation programming.' },
  { path: '/projects/surface-frame', card: 'surface-frame', title: 'SurfaceFrame · Immich digital photo frame · Vian Garg', description: 'Repurposing a Surface RT as a photo frame with staged updates, checksum verification and automatic rollback.' },
];

export const NOT_FOUND: PageMeta = { path: '/', title: 'Page not found · Vian Garg', description: 'Page not found.', card: 'home' };
export const SITE_ORIGIN = 'https://www.andrew.cmu.edu/user/viang';

/** The address to share. Home keeps its trailing slash, as do the generated folders. */
export const shareUrl = (path: string) => `${SITE_ORIGIN}${path === '/' ? '' : path}/`;
export const cardUrl = (card: string) => `${SITE_ORIGIN}/social/${card}.webp`;
