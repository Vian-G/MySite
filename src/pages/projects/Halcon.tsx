import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import wake from '@/assets/projects/halcon-wake.png?format=webp&quality=90';
import AirfoilFlowDemo from '@/components/AirfoilFlowDemo';
import { useSEO } from '@/hooks/use-seo';

export default function Halcon() {
  useSEO('HALCON – Aerodynamics Internship | Vian Garg', 'Aerodynamics Engineering Internship at HALCON, EDGE Group in Abu Dhabi: CFD, stability analysis, engineering utilities, and simulation programming.');

  return (
    <ProjectLayout
      slug="halcon"
      title="HALCON – Aerodynamics Internship"
      subtitle="Eight weeks studying flight stability, from a modular glider in XFLR5 to a playable flight model in Python."
      metadata={[
        { key: 'ROLE', value: 'Aerodynamics Engineering Intern' },
        { key: 'ORGANIZATION', value: 'HALCON, EDGE Group' },
        { key: 'LOCATION', value: 'Abu Dhabi, UAE' },
        { key: 'TIMEFRAME', value: 'June 24 – August 16, 2024' },
        { key: 'TOOLS', value: 'ANSYS Fluent, XFLR5, OpenRocket, Python, Pygame, NEAT' },
        { key: 'STATUS', value: 'Completed internship' },
      ]}
      brief="At HALCON in Abu Dhabi, I studied how aircraft respond to changes in geometry and control inputs. I built a glider model in XFLR5, wrote a state-space solver in Python, and turned that solver into a game where I could fly the model myself."
      workedOn={[
        'In XFLR5, I analyzed NACA airfoils and built a scale model of a modular glider. I varied the center of gravity and horizontal stabilizer configuration to compare stability.',
        'I wrote a matrix calculator and used Euler integration to follow longitudinal motion over time. I compared short- and long-period oscillations with and without a linear controller.',
        'In Pygame, I connected the elevator controls to the flight model and added randomized targets, collision detection, and scoring. I then reorganized the game into classes so a neural network could play it.',
        'I designed a model rocket in OpenRocket and compared recovery and propulsion options. I modeled it in Onshape, built the surrounding fluid domain in SpaceClaim, and studied the wake in Ansys Fluent.',
      ]}
      approach={['XFLR5', 'OpenRocket', 'Onshape', 'SpaceClaim', 'Ansys Fluent', 'Python', 'Pygame', 'NEAT']}
      links={[{ label: 'Boom2D · Pygame simulator and NEAT code on GitHub', href: 'https://github.com/Vian-G/Boom2D' }]}
      slots={
        <TechnicalFigure
          src={wake}
          altText="Four Fluent plots at 0°, 15°, 30°, and 45°. The wake extends straight behind the rocket at 0° and angles upward at 45°."
          label="ANSYS FLUENT / MODEL ROCKET"
          caption="Turbulent kinetic energy in the wake at four angles of attack, from my internship presentation. Each panel has its own color scale, so compare the wake shape rather than the colors across panels."
        />
      }
      primaryFigure={{
        label: 'AERODYNAMICS / LIVE FLUID SIMULATION',
        content: <AirfoilFlowDemo />,
        caption: 'Live, coarse-grid 2D flow solver created for this portfolio. Adjust the airfoil angle to restart the flow around a new orientation. This is not HALCON simulation data.',
      }}
      reinforced="The NEAT controller recorded 93% accuracy in a 500-hit Pygame simulation."
    />
  );
}
