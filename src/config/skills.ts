export type SkillCategory = {
  label: string;
  title: string;
  description: string;
};

export const skills: SkillCategory[] = [
  {
    label: 'Software / Controls',
    title: 'Autonomy, Robot Motion, Computer Vision',
    description: 'Python, C, C++, MATLAB, URScript, ROS 2, Nav2, Yaskawa YMConnect, Git, and Linux/SSH.',
  },
  {
    label: 'Robotics / Embedded',
    title: 'Teleoperation, Instrumentation, Robot Integration',
    description: 'ESP32, UR10e, welding process telemetry, thermocouple instrumentation, relay control, KiCad, and LTspice.',
  },
  {
    label: 'Mechanical Design',
    title: 'CAD, Fabrication, Structural Analysis',
    description: 'Onshape, SolidWorks, ANSYS, composite fabrication, and metal fabrication.',
  },
  {
    label: 'Simulation / Analysis',
    title: 'Flight Dynamics, CFD, Physical and Software Testing',
    description: 'Ursina, Pygame, state space modeling, six degree of freedom dynamics, ANSYS Fluent, XFLR5, offline regression testing, Leica metrology, and drawbar testing.',
  },
];
