import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { useSEO } from '@/hooks/use-seo';
import skyryderPhoto from '@/assets/projects/skyryder.jpg?format=webp&w=1280&quality=82';
import skyryderPhoto2 from '@/assets/projects/skyryder-2.jpg?format=webp&w=1280&quality=82';
import skyryderPhoto3 from '@/assets/projects/skyryder-3.jpg?format=webp&w=1280&quality=82';

export default function Skyryder() {
  useSEO('Skyryder | Vian Garg', 'An original playable game project published independently on itch.io.');

  return (
    <ProjectLayout
      slug="skyryder"
      title="Skyryder"
      subtitle="An original playable game project, designed and built independently."
      metadata={[
        { key: 'ROLE', value: 'Independent Developer' },
        { key: 'CONTEXT', value: 'Personal Project' },
        { key: 'TOOLS', value: 'Game Design, Level Design, Itch.io' },
        { key: 'STATUS', value: 'Published' },
      ]}
      brief="Skyryder is an original playable game project designed and built independently outside of coursework."
      objective="Design, build, and publish a complete playable game independently."
      workedOn={[
        'Designed and built the game from scratch independently',
        'Published and made freely available on itch.io',
      ]}
      approach={[
        'Game Design',
        'Level Design',
        'Itch.io',
      ]}
      reinforced="Published independently on itch.io. Demonstrates the ability to scope, execute, and ship a self-directed creative project from concept to completion."
      photos={[
        { src: skyryderPhoto, caption: 'Skyryder gameplay', altText: 'Skyryder game screenshot showing gameplay' },
        { src: skyryderPhoto2, caption: 'Award at TartanHacks 2026', altText: 'Skyryder awarded at TartanHacks 2026' },
        { src: skyryderPhoto3, caption: 'Multi computer set up for hackathon', altText: 'Setup with multiple computers for hackathon participation' },
      ]}
      links={[
        { label: 'Play on itch.io', href: 'https://vian-g.itch.io/skyryder' },
      ]}
    />
  );
}
