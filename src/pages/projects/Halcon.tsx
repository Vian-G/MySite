import { ProjectLayout } from '@/components/layout/ProjectLayout';
import AirfoilFlowDemo from '@/components/AirfoilFlowDemo';
import { useSEO } from '@/hooks/use-seo';

export default function Halcon() {
useSEO('HALCON – Aerodynamics Internship | Vian Garg', 'Aerodynamics Engineering Internship at HALCON, EDGE Group in Abu Dhabi: CFD, stability analysis, engineering utilities, and simulation programming.');

  return (
    <ProjectLayout
      slug="halcon"
      plateText="PROJECT 07 / HALCON INTERNSHIP"
      title="HALCON – Aerodynamics Internship"
      subtitle="A summer working across aerodynamic analysis, mathematical modeling, and simulation."
      metadata={[
        { key: 'ROLE', value: 'Aerodynamics Engineering Intern' },
        { key: 'ORGANIZATION', value: 'HALCON, EDGE Group' },
        { key: 'LOCATION', value: 'Abu Dhabi, UAE' },
        { key: 'TIMEFRAME', value: 'June–August 2024' },
        { key: 'TOOLS', value: 'ANSYS Fluent, XFLR5, OpenRocket, Python, Pygame, NEAT' },
        { key: 'STATUS', value: 'Completed internship' },
      ]}
      brief="During my summer internship at HALCON, EDGE Group in Abu Dhabi, I developed flight models, aerodynamic analyses, and a machine-learning controller evaluated in project tests."
      objective="Connect engineering analysis with practical software tools for exploring aerodynamic behavior and stability."
      workedOn={[
        'Performed trajectory, CFD, and stability studies using OpenRocket, ANSYS Fluent, and XFLR5.',
        'Built state-space flight models, stability-gain tools, and a Pygame flight simulator to evaluate control behavior.',
        'Developed an object-oriented controller using NEAT, a neuroevolution method.',
      ]}
      approach={['ANSYS Fluent', 'XFLR5', 'OpenRocket', 'Python', 'Pygame', 'NEAT', 'State-space modeling', 'CFD']}
      challenges={[
        'Moving between mathematical models, simulation code, and engineering analysis tools.',
        'Keeping numerical utilities organized and reusable while exploring simulation behavior.',
      ]}
      primaryFigure={{
        label: 'AERODYNAMICS / LIVE FLUID SIMULATION',
        svg: <AirfoilFlowDemo />,
        contentClassName: 'max-w-none p-3 drop-shadow-none',
        caption: 'Live, coarse-grid 2D flow solver created for this portfolio. Adjust the airfoil angle to restart the flow around a new orientation. This is not HALCON simulation data.',
      }}
      reinforced="The NEAT-based controller achieved 93 percent targeting success in project tests."
    />
  );
}
