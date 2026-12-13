import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { useSEO } from '@/hooks/use-seo';

export default function RethinkTheRink() {
  useSEO('Rethink the Rink | Vian Garg', 'A hockey goalie chest-protector concept combining impact protection with thermal management.');

  return (
    <ProjectLayout
      slug="rethink-the-rink"
      plateText="PROJECT 09 / PROTECTIVE EQUIPMENT"
      title="Rethink the Rink – Protective Equipment Design"
      subtitle="A goalie chest-protector concept for impact absorption, mobility, and cooling."
      metadata={[
        { key: 'ROLE', value: 'Engineer' },
        { key: 'CONTEXT', value: 'CMU Manufacturing Futures Institute' },
        { key: 'TIMEFRAME', value: 'Jan – Mar 2026' },
      ]}
      brief="Developed a chest-protector concept that addresses the competing demands of goalie mobility, impact absorption, and heat management."
      workedOn={[
        'Engineered a protective concept combining hexagonal impact plates with motorsport-inspired thermal management.',
      ]}
      approach={['Product design', 'Impact protection', 'Thermal management', 'Manufacturing design']}
      reinforced="Covestro licensed the team’s design. It was selected for potential commercialization with Bauer Hockey."
    />
  );
}
