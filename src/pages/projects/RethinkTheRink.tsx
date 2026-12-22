import { ArrowRight } from 'lucide-react';
import bellows from '@/assets/projects/aegisvest-bellows.png?format=webp&quality=90';
import componentSamples from '@/assets/projects/aegisvest-component-samples.jpg?format=webp&w=1280&quality=82';
import lattice from '@/assets/projects/aegisvest-lattice.png?format=webp&quality=90';
import { AegisModel } from '@/components/ProjectModels';
import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { aegisVestPrototype } from '@/config/projects';
import { useSEO } from '@/hooks/use-seo';
import './RethinkTheRink.css';

function AegisVestDiagram() {
  return (
    <div className="aegis-diagram" role="group" aria-label="AegisVest heat and impact diagram">
      <div className="aegis-mechanism">
        <img src={bellows} alt="Team rendering of the red and blue one way bellows assembly" width={637} height={392} decoding="async" />
        <div>
          <p className="site-kicker">Heat</p>
          <h3>Motion powered airflow</h3>
          <p>Body movement compresses the bellows. One way valves and channels are designed to route cooler air in and warm air out.</p>
          <p className="aegis-flow">
            <span>Cool intake</span><ArrowRight aria-hidden="true" />
            <span>Bellows</span><ArrowRight aria-hidden="true" />
            <span>Warm exhaust</span>
          </p>
        </div>
      </div>
      <div className="aegis-mechanism">
        <img src={lattice} alt="Team rendering of the repeating Type 5 pentagonal lattice" width={530} height={282} decoding="async" />
        <div>
          <p className="site-kicker">Impact</p>
          <h3>Type 5 pentagonal lattice</h3>
          <p>The team selected this lattice to spread the force of a frontal impact and absorb energy. Shoulder and clavicle guards were designed to deflect side impacts.</p>
          <p className="aegis-flow">
            <span>Frontal impact</span><ArrowRight aria-hidden="true" />
            <span>Force spread and energy absorption</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RethinkTheRink() {
  useSEO('AegisVest · Rethink the Rink | Vian Garg', 'A hockey goalie chest protector concept with movement powered ventilation and a pentagonal impact lattice.');

  return (
    <ProjectLayout
      slug="rethink-the-rink"
      title="AegisVest · Rethink the Rink"
      subtitle="A goalie chest protector designed around airflow and impact protection."
      metadata={[
        { key: 'ROLE', value: 'Engineer' },
        { key: 'CONTEXT', value: 'Rethink the Rink Make-a-Thon, CMU Manufacturing Futures Institute' },
        { key: 'TIMEFRAME', value: 'Jan to Mar 2026' },
      ]}
      cover={{
        image: aegisVestPrototype,
        caption: "The team’s AegisVest display prototype at the 2026 Rethink the Rink Make-a-Thon.",
        layout: 'tall',
      }}
      brief="Our team designed a chest protector to help goalies stay cool under padding and manage impacts while retaining mobility."
      primaryFigure={{
        content: <AegisVestDiagram />,
        label: 'Design diagram',
        caption: "Component renders from the team’s final poster. The arrows describe the intended operation.",
      }}
      workedOn={[
        'Built a bellows mockup and designed one way channels to bring cooler air into the vest.',
        'Compared stock foam, hexagonal, modified Kagome, and Type 5 pentagonal designs in impact simulations.',
      ]}
      approach={['Product design', 'Impact protection', 'Thermal management', 'Manufacturing design']}
      model={<AegisModel />}
      reinforced="In the team’s simulations, the Type 5 lattice spread force and absorbed energy better than stock foam. The next engineering step was testing a functional prototype made with the selected materials. Covestro licensed the team’s design. It was selected for potential commercialization with Bauer Hockey."
      photos={[
        { src: componentSamples, caption: 'The bellows mockup and lattice sample on display at the Make-a-Thon.', altText: 'Bellows mockup on a blue base next to a cutout lattice sample on a display table' },
      ]}
    />
  );
}
