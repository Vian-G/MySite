import halconWake from '@/assets/projects/halcon-wake.png?format=webp&quality=90';
import weldClose from '@/assets/models/weld-close.webp';
import flightBank from '@/assets/models/flight-bank.webp';
import diggingPhoto from '@/assets/projects/moon-miners-digging.jpg?format=webp&w=960&quality=78';
import { spiritBuggiesPhoto } from '@/config/featured-media';
import type { ResponsiveImage } from '@/types/images';
import surfacePhoto from '@/assets/projects/surface-frame-room.jpg?format=webp&w=1280&quality=82';
import surfaceSrcSet from '@/assets/projects/surface-frame-room.jpg?format=webp&w=640;960;1280&quality=82&as=srcset';
import aegisVestPhoto from '@/assets/projects/aegisvest-prototype.jpg?format=webp&w=1280&quality=82';
import moonRangerPhoto from '@/assets/projects/moon-ranger.jpg?format=webp&w=1280&quality=82';
import moonRangerSrcSet from '@/assets/projects/moon-ranger.jpg?format=webp&w=640;960;1280&quality=82&as=srcset';
import skyryderPhoto from '@/assets/projects/skyryder.jpg?format=webp&w=1280&quality=82';
import skyryderSrcSet from '@/assets/projects/skyryder.jpg?format=webp&w=640;960;1280&quality=82&as=srcset';
import firstGlobalUaePhoto from '@/assets/projects/first-global-uae-2.jpg?format=webp&w=960&quality=78';
import flightSimulatorPhoto from '@/assets/projects/flight-simulator-flight.jpg?format=webp&w=1280&quality=82';
import flightSimulatorSrcSet from '@/assets/projects/flight-simulator-flight.jpg?format=webp&w=640;960;1280&quality=82&as=srcset';

export const aegisVestPrototype = {
  src: aegisVestPhoto,
  alt: 'AegisVest prototype on a mannequin at the Rethink the Rink showcase',
  width: 1500,
  height: 1992,
};

const cardImage = (src: string, srcSet: string): ResponsiveImage => ({
  src,
  srcSet,
  sizes: '(min-width: 1024px) 50vw, 100vw',
});

export const flightSimulatorImage = cardImage(flightSimulatorPhoto, flightSimulatorSrcSet);
export const flightSimulatorImageAlt = 'A white airplane above green terrain in the flight simulator, with flight data overlaid';

export type Project = {
  id: string;
  slug: string;
  title: string;
  role: string;
  problem: string;
  stack: string[];
  result: string;
  href: string;
  photo?: ResponsiveImage;
  imageAlt?: string;
  type?: string;
  summary: string;
  tools: string;
  facts: string[];
  /** One sentence on my own part of the work, for featured projects. */
  contribution?: string;
  /** The headline number, shown large. */
  stat?: { value: string; label: string };
  /** When true, this project is surfaced in featured contexts (e.g. homepage highlights). */
  featured?: boolean;
};

/** Strongest visuals first. This order drives the archive and the previous and next links. */
export const projects: Project[] = [
  {
    id: '01',
    slug: 'moon-miners',
    title: 'CMU Moon Miners · NASA Lunabotics',
    role: 'Mobility Lead',
    problem: 'Developing a high payload autonomous lunar excavation rover for competition.',
    stack: ['Onshape', 'ROS 2 / Nav2', 'ESP32', 'Python'],
    result: 'Designed and fabricated a metal track system achieving a drawbar pull ratio of 1.55 on BP‑1 simulant.',
    stat: { value: '1.55', label: 'Drawbar pull ratio of last year’s metal track on BP‑1 lunar simulant' },
    href: '/projects/moon-miners',
    photo: { src: diggingPhoto },
    imageAlt: 'Moon Miners rover throwing up dust as its conveyor digs in the test arena',
    summary:
      'Tracked mobility and test systems for a high payload lunar rover, including mechanical design, teleoperation, Nav2 costmap tuning, and quantitative field testing.',
    tools: 'Onshape, ROS 2, Nav2, ESP32, Python, Leica metrology, drawbar testing',
    facts: [
      'Drawbar pull ratio of 1.55 on BP-1 lunar regolith simulant',
      '13 tracked rover trials with 11 qualifying runs analyzed',
      '71 passing teleoperation software tests',
      'Team earned NASA Lunabotics autonomy points and the Caterpillar First Steps Award',
    ],
    contribution: 'I designed and fabricated a metal track system and measured how the rover moved under load across 13 field trials.',
    featured: true,
  },
  {
    id: '02',
    slug: 'emit-lab',
    title: 'EMIT Lab · Robotic Welding',
    role: 'Robotics Researcher',
    problem: 'Connecting perception, robot motion, and welding telemetry in a testable industrial workflow.',
    stack: ['UR10e', 'MATLAB / C++', 'YMConnect', 'ESAB'],
    result: 'Validated robot and welder control behavior with 296 offline tests.',
    stat: { value: '296', label: 'Offline software tests for robot and welder control' },
    href: '/projects/emit-lab',
    photo: { src: weldClose },
    imageAlt: '3D model of a robot torch throwing sparks while it stacks weld beads into a twisted square tower',
    summary: 'Software that connects weld perception to UR10e motion and records robot and welder telemetry during Yaskawa and ESAB experiments.',
    tools: 'UR10e, URScript, Python, computer vision, MATLAB, C++, YMConnect, ESAB, Linux/SSH',
    facts: [
      'Converted computer vision detected weld waypoints into URScript for a UR10e',
      'Automated physical wire feed and travel speed sweeps and aligned robot and welder logs',
      '296 offline tests for command readback, stop, and fault handling',
    ],
    contribution: 'I built software that turns detected weld paths into robot motion and records what the robot and welder do during an experiment.',
    featured: true,
  },
  {
    id: '03',
    slug: 'spirit-buggy',
    title: 'SPIRIT Buggy · CMU Buggy',
    role: 'Build Lead',
    problem: "SPIRIT's first new carbon fiber buggy design in more than 15 years.",
    stack: ['SolidWorks', 'Composites', 'Python', 'Instrumentation'],
    result: 'The team improved its race time by 5 seconds, approximately 3 percent.',
    stat: { value: '5 s', label: 'Faster team race time' },
    href: '/projects/spirit-buggy',
    photo: spiritBuggiesPhoto,
    imageAlt: spiritBuggiesPhoto.alt,
    summary:
      'Composite vehicle fabrication and steering analysis, plus instrumentation and thermal control for the team’s heating box.',
    tools: 'SolidWorks, ANSYS, carbon fiber, Nomex, Python, thermocouple instrumentation, relay control',
    facts: [
      'Led SPIRIT’s first new carbon fiber buggy design in more than 15 years',
      'Introduced male mold construction with Nomex and carbon fiber',
      '16 hardware free thermal controller regression tests',
      '5 second team race time improvement, about 3 percent',
    ],
    contribution: 'I led the composite build, designed the steering assembly, and instrumented the team’s heating box to study warmup behavior.',
    featured: true,
  },
  {
    id: '04',
    slug: 'moon-ranger',
    title: 'MoonRanger · Stereo Camera Shroud Redesign',
    role: 'Mechanical Design Contributor',
    problem: 'Fit the stereo camera shroud into the chassis while preserving sensor visibility and fastener access.',
    stack: ['Mechanical CAD', 'Fastener Design', 'Stereo Vision Hardware'],
    result: 'Integrated the revised stereo camera shroud into the full rover CAD model.',
    href: '/projects/moon-ranger',
    photo: cardImage(moonRangerPhoto, moonRangerSrcSet),
    summary:
      'Revised the lunar rover’s stereo camera shroud for chassis fit, sensor visibility, and mounting clearance.',
    tools: 'Mechanical CAD, design for integration, fastener design, stereo vision hardware',
    facts: [
      'Revised upper geometry, mounting options, fastener clearance, wall thickness, and fillets',
      'Integrated Revision 1 into the full rover CAD model',
    ],
    featured: false,
  },
  {
    id: '05',
    slug: 'rethink-the-rink',
    title: 'AegisVest · Rethink the Rink',
    role: 'Engineer, CMU Manufacturing Futures Institute',
    problem: 'Balance impact absorption, mobility, and cooling in a goalie chest protector.',
    stack: ['Product Design', 'Impact Protection', 'Thermal Management'],
    result: 'Covestro licensed the design. It was selected for potential commercialization with Bauer Hockey.',
    href: '/projects/rethink-the-rink',
    photo: aegisVestPrototype,
    imageAlt: aegisVestPrototype.alt,
    summary: 'A goalie chest protector concept pairing motion powered airflow with a Type 5 pentagonal impact lattice.',
    tools: 'Product design, impact protection, thermal management, manufacturing design',
    facts: [
      'Compared stock foam and three lattice geometries in impact simulation',
      'Designed a movement powered bellows and one way air channels for cooling',
      'Design licensed by Covestro and selected for potential Bauer Hockey commercialization',
    ],
  },
  {
    id: '06',
    slug: 'first-global-uae',
    title: 'FIRST Global Team UAE 2024',
    role: 'National Robotics Vice President',
    problem: "Led the UAE's 22 member national team at FIRST Global 2024 in Athens, Greece.",
    stack: ['Mechanical Design', 'Team Leadership', 'Cascade Lift Mechanisms', 'Omni Wheel Drivetrains'],
    result: 'Team UAE placed second among 193 countries and scored a record 172 points.',
    stat: { value: '2nd', label: 'Among 193 countries at FIRST Global 2024' },
    href: '/projects/first-global-uae',
    photo: { src: firstGlobalUaePhoto },
    imageAlt: 'The UAE flag raised above a packed stadium at FIRST Global',
    summary:
      "Led the UAE's 22 member national team to second place among 193 countries at FIRST Global 2024 in Athens, Greece, building a robot with a 6 foot telescoping cascade lift and an omni wheel drivetrain.",
    tools: 'Mechanical Design, Team Leadership, Cascade Lift Mechanisms, Omni Wheel Drivetrains',
    facts: [
      'Led a 22 member national team as Robotics Vice President',
      'Robot featured a 6 foot telescoping cascade lift and omni wheel drivetrain',
      'Second place among 193 countries at FIRST Global 2024 in Athens, Greece',
      'Team scored a record 172 points',
    ],
  },
  {
    id: '07',
    slug: 'skyryder',
    title: 'Skyryder',
    role: 'Independent Developer',
    problem: 'Designing and building an original playable game project independently, outside of coursework.',
    stack: ['Game Design', 'Level Design', 'Itch.io'],
    result: 'Published and playable free on itch.io.',
    href: '/projects/skyryder',
    photo: cardImage(skyryderPhoto, skyryderSrcSet),
    type: 'Interactive Work / Playable Project',
    summary: 'Skyryder is an original playable game project, published independently on itch.io.',
    tools: 'Game Design, Level Design, Itch.io',
    facts: [
      'Original playable game project, designed and built independently',
      'Published and playable free on itch.io',
    ],
  },
  {
    id: '08',
    slug: 'flight-simulator',
    title: 'Flight Simulator · 6 DOF Physics and 3D Simulation',
    role: 'Solo Project',
    problem: 'Run an interactive 3D flight simulation on low spec systems with 4 GB RAM.',
    stack: ['Python', 'Ursina', '6 DOF Dynamics', 'State Space Modeling'],
    result: 'Won the $1,000 AppLovin prize at TartanHacks and reduced load time by 8.37 seconds.',
    stat: { value: '8.37 s', label: 'Shorter load time' },
    href: '/projects/flight-simulator',
    photo: { src: flightBank },
    imageAlt: 'A small plane banking toward a ring in the browser version of the flight simulator',
    summary: 'An interactive flight simulator with custom six degree of freedom physics and state space dynamics connected to a 3D Ursina interface.',
    tools: 'Python, Ursina, six degree of freedom dynamics, state space modeling',
    facts: ['$1,000 AppLovin prize at TartanHacks among 1,200+ competitors', '8.37 second reduction in load time'],
  },
  {
    id: '09',
    slug: 'halcon',
    title: 'HALCON · Aerodynamics Internship',
    role: 'Aerodynamics Engineering Intern',
    problem: 'Exploring aerodynamic behavior and stability through engineering analysis and simulation.',
    stack: ['ANSYS Fluent', 'XFLR5', 'Python', 'Simulation'],
    result: 'The NEAT controller reached 93% accuracy in a Pygame simulation with 500 hits.',
    stat: { value: '93%', label: 'Accuracy of the NEAT controller in a Pygame simulation with 500 hits' },
    href: '/projects/halcon',
    photo: { src: halconWake },
    imageAlt: 'Ansys Fluent wake plots for a model rocket at four angles of attack, from 0° to 45°',
    type: 'Internship / HALCON, EDGE Group',
    summary: 'Aerodynamic analysis, state space flight models, simulation tools, and a machine learning controller at HALCON, EDGE Group.',
    tools: 'ANSYS Fluent, XFLR5, OpenRocket, Python, Pygame, NEAT, state space modeling',
    facts: [
      'Aerodynamics Engineering Intern, June to August 2024, Abu Dhabi, UAE',
      'Performed CFD and stability analysis using ANSYS Fluent and XFLR5',
      'Built state space utilities, a matrix calculator, and a Pygame simulation environment',
      '93% accuracy in a Pygame simulation with 500 hits',
    ],
  },
  {
    id: '10',
    slug: 'surface-frame',
    title: 'SurfaceFrame · Immich powered digital photo frame',
    role: 'Personal project',
    problem: 'Update a slideshow from an Immich album while keeping a working collection available.',
    stack: ['Immich', 'Raspberry Pi OS', 'SSH', 'SHA-256'],
    result: 'Receiver installed and tested.',
    href: '/projects/surface-frame',
    photo: cardImage(surfacePhoto, surfaceSrcSet),
    imageAlt: 'Surface RT on a side table displaying a waterfront skyline beside a glowing lamp',
    summary: 'A second life for a Surface RT as a digital photo frame, with a library I host and a way to recover from failed updates.',
    tools: 'Immich v3, Ubuntu, Docker Compose, PostgreSQL, Raspberry Pi OS, SSH/SCP, SHA-256, renameat2',
    facts: [
      'Checks staged images and their SHA-256 manifest before activation',
      'Restores the previous collection if the slideshow fails to start',
    ],
  },
];

/** The name without its context, such as “EMIT Lab”. */
export const shortTitle = ({ title }: Project) => title.split(' · ')[0];

/**
 * Returns the previous and next projects relative to the given slug,
 * wrapping around at the ends (last → first, first → last).
 * Throws a clear error if the slug is not found in the canonical list.
 */
export function getAdjacentProjects(slug: string): { prev: Project; next: Project } {
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) {
    throw new Error(
      `getAdjacentProjects: unknown slug "${slug}". Valid slugs are: ${projects.map((p) => p.slug).join(', ')}.`,
    );
  }
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  return { prev, next };
}
