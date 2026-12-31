import { CascadeJourney } from '@/components/ModelJourneys';
import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { useSEO } from '@/hooks/use-seo';
import firstGlobalUaePhoto from '@/assets/projects/first-global-uae.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import firstGlobalUaePhoto2 from '@/assets/projects/first-global-uae-2.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import firstGlobalUaePhoto3 from '@/assets/projects/first-global-uae-3.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';

export default function FirstGlobalUae() {
  useSEO('/projects/first-global-uae');

  return (
    <ProjectLayout
      slug="first-global-uae"
      title="FIRST Global Team UAE 2024"
      subtitle="Led the UAE's 22 member national team at FIRST Global 2024 in Athens, Greece."
      metadata={[
        { key: 'ROLE', value: 'National Robotics Vice President' },
        { key: 'CONTEXT', value: 'FIRST Global 2024 · Athens, Greece' },
        { key: 'TOOLS', value: 'Mechanical Design, Team Leadership, Cascade Lift Mechanisms, Omni Wheel Drivetrains' },
        { key: 'TIMEFRAME', value: 'Jan to Oct 2024' },
        { key: 'STATUS', value: 'Completed' },
      ]}
      brief="Led the UAE's 22 member national team to second place among 193 countries at FIRST Global 2024 in Athens, Greece."
      objective="Build a competition robot and lead the UAE national team to a top finish at FIRST Global 2024."
      workedOn={[
        'Led a 22 member national team as Robotics Vice President',
        'Helped engineer the competition robot, including its 6 foot telescoping cascade lift and omni wheel drivetrain',
      ]}
      approach={[
        'Mechanical Design',
        'Team Leadership',
        'Cascade Lift Mechanisms',
        'Omni Wheel Drivetrains',
      ]}
      challenges={[
        'Designing a reliable 6 foot cascade lift within competition weight and size limits.',
        'Coordinating a 22 member team across design, build, and competition phases.',
      ]}
      journey={{ title: 'How the lift climbs', Model: CascadeJourney }}
      reinforced="Team UAE placed second among 193 countries and scored a record 172 points at FIRST Global 2024."
      photos={[
        { src: firstGlobalUaePhoto, caption: 'Team UAE at FIRST Global 2024', altText: 'Team UAE at the FIRST Global 2024 competition in Athens' },
        { src: firstGlobalUaePhoto2, caption: 'Raising the UAE flag in the stadium.', altText: 'A person in white raising the UAE flag above a packed stadium' },
        { src: firstGlobalUaePhoto3, caption: 'FIRST Global The Emirates logo.', altText: 'Falcon emblem in UAE flag colors above the words FIRST Global The Emirates' },
      ]}
      links={[
        { label: 'FIRST Global Team UAE 2024', href: 'https://first.global/2024-nations/united-arab-emirates-2024/' },
        { label: 'Khaleej Times Article', href: 'https://www.khaleejtimes.com/uae/education/dubai-students-passports-stolen-in-athens-team-still-bags-silver-in-robotics-contest' },
      ]}
    />
  );
}
