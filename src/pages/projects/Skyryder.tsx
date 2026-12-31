import { ArrowUpRight } from 'lucide-react';
import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { useSEO } from '@/hooks/use-seo';
import skyryderPhoto from '@/assets/projects/skyryder.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import skyryderPhoto2 from '@/assets/projects/skyryder-2.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import skyryderPhoto3 from '@/assets/projects/skyryder-3.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';

export default function Skyryder() {
  useSEO('/projects/skyryder');

  return (
    <ProjectLayout
      slug="skyryder"
      title="Skyryder"
      subtitle="An original playable game project, designed and built independently."
      action={
        <a className="site-button" href="https://vian-g.itch.io/skyryder" target="_blank" rel="noopener noreferrer">
          Play on itch.io <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      }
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
      reinforced="Skyryder is published on itch.io, where anyone can play it for free."
      photos={[
        { src: skyryderPhoto, caption: 'Skyryder gameplay', altText: 'Skyryder game screenshot showing gameplay' },
        { src: skyryderPhoto2, caption: 'Award at TartanHacks 2026', altText: 'Skyryder awarded at TartanHacks 2026' },
        { src: skyryderPhoto3, caption: 'Multi computer set up for hackathon', altText: 'Setup with multiple computers for hackathon participation' },
      ]}
    />
  );
}
