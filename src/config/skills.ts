export type SkillCategory = {
  label: string;
  title: string;
  description: string;
  /** Slugs of case studies that show it. */
  projects: string[];
};

export const skills: SkillCategory[] = [
  {
    label: 'Software / Controls',
    title: 'Autonomy, Robot Motion, Computer Vision',
    description: 'Python, C, C++, MATLAB, URScript, ROS 2, Nav2, Yaskawa YMConnect, Git, and Linux/SSH.',
    projects: ['emit-lab', 'moon-miners'],
  },
  {
    label: 'Robotics / Embedded',
    title: 'Teleoperation, Instrumentation, Robot Integration',
    description: 'ESP32, UR10e, welding process telemetry, thermocouple instrumentation, relay control, KiCad, and LTspice.',
    projects: ['moon-miners', 'spirit-buggy'],
  },
  {
    label: 'Mechanical Design',
    title: 'CAD, Fabrication, Structural Analysis',
    description: 'Onshape, SolidWorks, ANSYS, composite fabrication, and metal fabrication.',
    projects: ['moon-miners', 'spirit-buggy', 'moon-ranger'],
  },
  {
    label: 'Simulation / Analysis',
    title: 'Flight Dynamics, CFD, Physical and Software Testing',
    description: 'Ursina, Pygame, state space modeling, six degree of freedom dynamics, ANSYS Fluent, XFLR5, offline regression testing, Leica metrology, and drawbar testing.',
    projects: ['flight-simulator', 'halcon', 'moon-miners'],
  },
];
