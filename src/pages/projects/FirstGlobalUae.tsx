import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import { SystemsRibbonSvg } from '@/components/ui/SystemsRibbonSvg';
import { useSEO } from '@/hooks/use-seo';
import firstGlobalUaePhoto from '@/assets/projects/first-global-uae.jpg?format=webp&w=1280&quality=82';
import firstGlobalUaePhoto2 from '@/assets/projects/first-global-uae-2.jpg?format=webp&w=1280&quality=82';
import firstGlobalUaePhoto3 from '@/assets/projects/first-global-uae-3.jpg?format=webp&w=1280&quality=82';

export default function FirstGlobalUae() {
  useSEO('FIRST Global Team UAE 2024 | Vian Garg', "Led the UAE's national team to a 2nd-of-193-countries finish at FIRST Global 2024.");

  return (
    <ProjectLayout
      slug="first-global-uae"
      plateText="PROJECT 06 / COMPETITION ROBOTICS"
      title="FIRST Global Team UAE 2024"
      subtitle="Led the UAE's 22-member national team at FIRST Global 2024 in Athens, Greece."
      metadata={[
        { key: 'ROLE', value: 'National Robotics Vice President' },
    { key: 'CONTEXT', value: 'FIRST Global 2024 – Athens, Greece' },
        { key: 'TOOLS', value: 'Mechanical Design, Team Leadership, Cascade Lift Mechanisms, Omni-Wheel Drivetrains' },
        { key: 'TIMEFRAME', value: 'Jan – Oct 2024' },
        { key: 'STATUS', value: 'Completed' },
      ]}
      brief="Led the UAE's 22-member national team to a 2nd-of-193-countries finish at FIRST Global 2024 in Athens, Greece."
      objective="Build a competition robot and lead the UAE national team to a top finish at FIRST Global 2024."
      workedOn={[
        'Led a 22-member national team as Robotics Vice President',
        'Helped engineer the competition robot, including its 6-foot telescoping cascade lift and omni-wheel drivetrain',
      ]}
      approach={[
        'Mechanical Design',
        'Team Leadership',
        'Cascade Lift Mechanisms',
        'Omni-Wheel Drivetrains',
      ]}
      challenges={[
        'Designing a reliable 6-foot cascade lift within competition weight and size limits.',
        'Coordinating a 22-member team across design, build, and competition phases.',
      ]}
      primaryFigure={{
        label: 'SYSTEM SCHEMATIC / CONCEPTUAL',
        svg: <SystemsRibbonSvg activeState="06" />,
      }}
      reinforced="Team UAE placed second among 193 countries and scored a record 172 points at FIRST Global 2024."
      photos={[
        { src: firstGlobalUaePhoto, caption: 'Team UAE at FIRST Global 2024', altText: 'Team UAE at the FIRST Global 2024 competition in Athens' },
        { src: firstGlobalUaePhoto2, caption: 'Cascade lift mechanism', altText: '6-foot telescoping cascade lift mechanism on the competition robot' },
        { src: firstGlobalUaePhoto3, caption: 'Competition robot', altText: 'Full competition robot with omni-wheel drivetrain on the field' },
      ]}
      links={[
        { label: 'FIRST Global Team UAE 2024', href: 'https://first.global/2024-nations/united-arab-emirates-2024/' },
        { label: 'Khaleej Times Article', href: 'https://www.khaleejtimes.com/uae/education/dubai-students-passports-stolen-in-athens-team-still-bags-silver-in-robotics-contest' },
      ]}
      slots={
        <>
          <TechnicalFigure caption="Robot CAD" altText="Reserved figure slot for competition robot CAD" isSlot />
          <TechnicalFigure caption="Cascade lift detail" altText="Reserved figure slot for cascade lift mechanism detail" isSlot />
          <TechnicalFigure caption="Competition field" altText="Reserved figure slot for robot on competition field" isSlot />
        </>
      }
    />
  );
}
