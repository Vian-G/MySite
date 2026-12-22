import { ArrowUpRight } from 'lucide-react';
import { roverFieldPhoto } from '@/config/featured-media';
import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import { RoverModel } from '@/components/ProjectModels';
import { TrackHero } from '@/components/TrackHero';
import { TrackRuns } from '@/components/TrackRuns';
import { useSEO } from '@/hooks/use-seo';
import moonMinersPhoto from '@/assets/projects/moon-miners.jpg?format=webp&w=1280&quality=82';
import moonMinersPhoto2 from '@/assets/projects/moon-miners-2.jpg?format=webp&w=1280&quality=82';
import moonMinersPhoto3 from '@/assets/projects/moon-miners-3.jpg?format=webp&w=1280&quality=82';
import moonMinersPhoto4 from '@/assets/projects/moon-miners-4.jpg?format=webp&w=1280&quality=82';
import digging from '@/assets/projects/moon-miners-digging.jpg?format=webp&w=1280&quality=82';
import pitWork from '@/assets/projects/moon-miners-pit.jpg?format=webp&w=1280&quality=82';
import award from '@/assets/projects/moon-miners-award.jpg?format=webp&w=960&quality=78';
import trackingSetup from '@/assets/projects/moon-miners-tracking-setup.jpg?format=webp&w=960&quality=78';
import trackingResults from '@/assets/projects/moon-miners-tracking-results.jpg?format=webp&w=1280&quality=82';
import avionicsBench from '@/assets/projects/moon-miners-avionics-bench.jpg?format=webp&w=1280&quality=82';

export default function MoonMiners() {
useSEO('Moon Miners · NASA Lunabotics | Vian Garg', 'Rover mobility, Nav2 tuning, and Python to ESP32 wireless teleoperation for CMU Moon Miners.');

  return (
    <ProjectLayout
      slug="moon-miners"
      cover={{ image: roverFieldPhoto, caption: "Moon Miners excavation rover during an outdoor mobility test." }}
      title="CMU Moon Miners · NASA Lunabotics"
      subtitle="Rover mobility, autonomous navigation tuning, and wireless test bot teleoperation."
      metadata={[
        { key: 'ROLE', value: 'Mobility Lead' },
    { key: 'CONTEXT', value: 'CMU Moon Miners · NASA Lunabotics' },
        { key: 'TOOLS', value: 'Onshape, ROS 2 / Nav2, Python, ESP32, Leica metrology' },
        { key: 'TIMEFRAME', value: 'Aug 2025 to present' },
        { key: 'STATUS', value: 'Active' },
      ]}
      brief="I develop tracked mobility and test systems for a high payload lunar rover, spanning mechanical design, embedded teleoperation, autonomy integration, and quantitative field testing."
      objective="Design and fabricate a high payload autonomous lunar excavation rover capable of scoring autonomous navigation points at the NASA Lunabotics competition."
      workedOn={[
        'Designed and fabricated a metal track system for the team’s lunar excavation rover',
        'Synchronized Leica ground travel measurements, motor encoder data, and drawbar force across 13 tracked rover trials. Analyzed 11 qualifying runs to characterize traction versus slip.',
        'Tuned ROS 2 / Nav2 voxel costmaps to match track geometry and the rover’s physical mobility constraints',
        'Built a Python/Pygame client and ESP32 firmware linked by authenticated UDP over the robot\'s Wi-Fi access point',
        'Added explicit arming, held deadman controls, stop/reset behavior, and disconnect handling without automatic rearming',
        'Packaged the Windows teleoperation client for sharing and validated software behavior separately from powered motor commissioning',
        'Developing a repeatable tensile testing workflow for printed track materials. The preliminary failure modes will inform the next test matrix.',
      ]}
      approach={[
        'Onshape',
        'Metal fabrication',
        'ROS 2 / Nav2',
        'Leica metrology',
        'Drawbar testing',
        'Python / Pygame',
        'ESP32 firmware',
        'Authenticated UDP',
      ]}
      challenges={[
        'Achieving required drawbar pull ratio on lunar regolith simulant.',
        'Matching autonomous navigation parameters to physical track geometry constraints.',
        'Handling stale commands and lost connections while keeping arming and operator intent explicit.',
      ]}
      model={<><RoverModel /><TrackHero /></>}
      reinforced="The metal track system achieved a drawbar pull ratio of 1.55 on BP-1 lunar simulant. The team earned NASA Lunabotics autonomy points and won the Caterpillar First Steps Award for best first year team. Separately, TacoBell teleoperation passed 71 software tests. An earlier mobility test series yielded 893 Leica observations for analysis."
      photos={[
        { src: moonMinersPhoto, caption: 'Team photo at University of Central Florida', altText: 'Team photo at University of Central Florida' },
        { src: moonMinersPhoto2, caption: 'Exploded CAD view', altText: 'Exploded CAD view' },
        { src: moonMinersPhoto3, caption: 'ATLAS Robot in Exolith Lab Arena', altText: 'ATLAS Robot in Exolith Lab Arena' },
        { src: avionicsBench, caption: 'Moon Miners teammates working on rover avionics at the bench.', altText: 'Two teammates assembling an electronics component at a workbench' },
        { src: moonMinersPhoto4, caption: 'Mobility test bed', altText: 'Mobility test bed for evaluating rover performance' },
      ]}
      links={[
        { label: 'Moon Miners', href: 'https://www.cmu-moon-miners.com/' },
      ]}
      slots={
        <section aria-labelledby="lunabotics-gallery" className="flex flex-col gap-5">
          <h3 id="lunabotics-gallery" className="site-entry-title">Field testing, pit work &amp; competition</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

            <TechnicalFigure src={digging} label="Excavation" caption="The excavation conveyor working in the test arena." altText="Moon Miners rover digging into simulant with its excavation conveyor inside an enclosed arena." />
            <TechnicalFigure src={pitWork} label="Pit work" caption="Electronics and integration work at the pit table." altText="Team members working with rover electronics, wiring, batteries, and laptops on a pit table." />
            <TechnicalFigure src={award} label="Team / competition" caption="Moon Miners team members with a NASA Lunabotics award." altText="Four Moon Miners team members holding an award in front of the NASA globe sign." />
            <TechnicalFigure src={trackingSetup} label="Mobility / tracking setup" caption="Weighted tracked test platform with a tracking prism mounted above the chassis." altText="Tracked rover test platform carrying weight plates and a raised survey prism, with a tether held beside the test area." />
          </div>
          <TechnicalFigure label="October 31 tracking runs" caption="Leica paths for 11 runs, rebuilt from 893 observations. Distances and speeds use exported coordinate units. Paths and radii describe the prism, not necessarily the rover centerline.">
            <TrackRuns />
          </TechnicalFigure>
          <a href={trackingResults} target="_blank" rel="noopener noreferrer" className="site-text-link">
            Open the original analysis chart <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </section>
      }
    />
  );
}
