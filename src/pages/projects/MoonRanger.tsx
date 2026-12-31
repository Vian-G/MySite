import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import shroudOriginal from '@/assets/models/shroud-original.webp';
import shroudRevised from '@/assets/models/shroud-revised.webp';
import { ShroudJourney } from '@/components/ModelJourneys';
import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { useSEO } from '@/hooks/use-seo';
import moonRangerPhoto from '@/assets/projects/moon-ranger.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import moonRangerPhoto2 from '@/assets/projects/moon-ranger-2.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import moonRangerPhoto3 from '@/assets/projects/moon-ranger-3.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import shroudPrint from '@/assets/projects/moon-ranger-shroud-print.jpg?format=webp&w=960&quality=78&as=metadata:src;width;height';

export default function MoonRanger() {
  useSEO('/projects/moon-ranger');

  return (
    <ProjectLayout
      slug="moon-ranger"
      title="MoonRanger · Stereo Camera Shroud Redesign"
      subtitle="Chassis fit, mounting clearance, and sensor visibility for a lunar rover’s stereo camera assembly."
      metadata={[
        { key: 'ROLE', value: 'Mechanical Design Contributor' },
        { key: 'CONTEXT', value: 'CMU / Astrobotic / NASA Ames' },
        { key: 'TOOLS', value: 'Mechanical CAD, fastener design, stereo vision hardware' },
        { key: 'TIMEFRAME', value: 'Spring 2026' },
      ]}
      brief="I revised the stereo camera shroud on MoonRanger, an autonomous lunar rover developed by CMU, Astrobotic, and NASA Ames."
      objective="Improve how the shroud fits the chassis while preserving sensor visibility and meeting mounting constraints."
      workedOn={[
        'Adjusted the upper shroud geometry to fit the chassis and revised the mounting geometry around the stereo camera assembly.',
        'Revised one and two bolt mounting options and fastener clearance, added material where needed for fasteners, unified wall thickness, and added fillets.',
      ]}
      approach={[
        'Mechanical CAD',
        'Design for integration',
        'Fastener design',
        'Stereo Vision Hardware',
      ]}
      journey={{ title: 'What changed in the shroud', Model: ShroudJourney }}
      slots={(
        <div className="case-pair">
          <TechnicalFigure src={shroudOriginal} label="Original" altText="Gray shroud with a closed pocket around each of two camera lenses, and a blue cone showing what each lens sees" caption="Each lens looks out through a closed pocket." />
          <TechnicalFigure src={shroudRevised} label="My revision" altText="Rust colored shroud with an open center and flared side walls around the same two camera view cones" caption="The center is open and the side walls flare outward." />
        </div>
      )}
      evidenceTitle="Side by side"
      reinforced="Integrated Revision 1 of the stereo camera shroud into the full rover CAD model."
      photos={[
        { src: moonRangerPhoto, caption: 'MoonRanger lunar render', altText: 'MoonRanger lunar render' },
        { src: shroudPrint, caption: 'A 3D print of the stereo camera shroud.', altText: 'Two red 3D printed shroud pieces with round camera openings' },
        { src: moonRangerPhoto2, caption: 'Exploded CAD view', altText: 'Exploded CAD view' },
        { src: moonRangerPhoto3, caption: 'Stereo vision camera shroud system FEA', altText: 'Stereo vision camera shroud system FEA' },
      ]}
      links={[
        { label: 'MoonRanger', href: 'https://labs.ri.cmu.edu/moonranger/' },
      ]}
    />
  );
}
