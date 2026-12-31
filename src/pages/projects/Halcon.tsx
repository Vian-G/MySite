import { CaseSection, ProjectLayout } from '@/components/layout/ProjectLayout';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import glider from '@/assets/projects/halcon-glider.png?format=webp&quality=90';
import response from '@/assets/projects/halcon-response.png?format=webp&quality=90';
import wake from '@/assets/projects/halcon-wake.png?format=webp&quality=90';
import AirfoilFlowDemo from '@/components/AirfoilFlowDemo';
import { useSEO } from '@/hooks/use-seo';

// Frame the original 960 × 540 slide figures without redrawing the plots.
function SlidePanel({ src, alt, x, y, width, height }: {
  src: string; alt: string; x: number; y: number; width: number; height: number;
}) {
  return (
    <div className="overflow-hidden" style={{ aspectRatio: width + ' / ' + height }}>
      <img src={src} alt={alt} loading="lazy" width={960} height={540}
        style={{ maxWidth: 'none', width: (960 / width) * 100 + '%', transform: 'translate(' + (-x / 960) * 100 + '%, ' + (-y / 540) * 100 + '%)' }} />
    </div>
  );
}

export default function Halcon() {
  useSEO('/projects/halcon');

  return (
    <ProjectLayout
      slug="halcon"
      cover={{
        image: {
          src: wake, width: 960, height: 540,
          alt: 'Four Fluent plots at 0°, 15°, 30°, and 45°. The wake extends straight behind the rocket at 0° and angles upward at 45°.',
        },
        caption: 'Turbulent kinetic energy in a model rocket’s wake at four angles of attack, from my internship presentation. Each panel has its own color scale, so compare the wake shape rather than the colors across panels.',
        layout: 'slide',
      }}
      title="HALCON · Aerodynamics Internship"
      subtitle="Eight weeks studying flight stability, from a modular glider in XFLR5 to a playable flight model in Python."
      metadata={[
        { key: 'ROLE', value: 'Aerodynamics Engineering Intern' },
        { key: 'ORGANIZATION', value: 'HALCON, EDGE Group' },
        { key: 'LOCATION', value: 'Abu Dhabi, UAE' },
        { key: 'TIMEFRAME', value: 'June 24 to August 16, 2024' },
        { key: 'TOOLS', value: 'ANSYS Fluent, XFLR5, OpenRocket, Python, Pygame, NEAT' },
        { key: 'STATUS', value: 'Completed internship' },
      ]}
      brief="At HALCON in Abu Dhabi, I studied how aircraft respond to changes in geometry and control inputs. I built a glider model in XFLR5, wrote a state space solver in Python, and turned that solver into a game where I could fly the model myself."
      workedOn={[
        'In XFLR5, I analyzed NACA airfoils and built a scale model of a modular glider. I varied the center of gravity and horizontal stabilizer configuration to compare stability.',
        'I wrote a matrix calculator and used Euler integration to follow longitudinal motion over time. I compared oscillations over short and long periods with and without a linear controller.',
        'In Pygame, I connected the elevator controls to the flight model and added randomized targets, collision detection, and scoring. I then reorganized the game into classes so a neural network could play it.',
        'I designed a model rocket in OpenRocket and compared recovery and propulsion options. I modeled it in Onshape, built the surrounding fluid domain in SpaceClaim, and studied the wake in Ansys Fluent.',
      ]}
      approach={['XFLR5', 'OpenRocket', 'Onshape', 'SpaceClaim', 'Ansys Fluent', 'Python', 'Pygame', 'NEAT']}
      links={[{ label: 'Boom2D · Pygame simulator and NEAT code on GitHub', href: 'https://github.com/Vian-G/Boom2D' }]}
      slots={
        <>
          <TechnicalFigure
            label="XFLR5 / modular glider"
            caption="I used the same scale model to compare how moving the center of gravity and changing the horizontal stabilizer affected stability."
          >
            <div className="grid grid-cols-2 items-center gap-3 max-w-lg">
              <SlidePanel src={glider} alt="Oblique view of the glider and its modeled wake in XFLR5" x={16} y={71} width={228} height={120} />
              <SlidePanel src={glider} alt="Top view of the glider with the yaw stability direction marked" x={16} y={208} width={228} height={278} />
            </div>
          </TechnicalFigure>
          <TechnicalFigure
            label="State space model / pitch response"
            caption="The plots show the same four variables over ten seconds. With feedback, the body angle settles sooner. The vertical scales differ between runs."
          >
            <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-4 max-w-xl">
              <div>
                <p className="site-note mb-2">Without feedback</p>
                <SlidePanel src={response} alt="Uncontrolled velocity, moment and angle traces with repeated oscillations" x={13} y={87} width={220} height={188} />
              </div>
              <div>
                <p className="site-note mb-2">With feedback</p>
                <SlidePanel src={response} alt="Controlled traces showing the body angle settling near zero" x={13} y={308} width={220} height={189} />
              </div>
            </div>
          </TechnicalFigure>
        </>
      }
      evidenceTitle="Stability studies"
      after={
        <CaseSection title="Try an airfoil" intro="I wrote this small flow solver for the portfolio, separately from the internship. Tilt the airfoil and watch the slow wake grow behind it.">
          <TechnicalFigure caption="Air moves from left to right. The plot shows speed or pressure relative to the incoming flow on a coarse 2D grid. It is not HALCON simulation data.">
            <AirfoilFlowDemo />
          </TechnicalFigure>
        </CaseSection>
      }
      reinforced="The NEAT controller recorded 93% accuracy in a Pygame simulation with 500 hits."
    />
  );
}
