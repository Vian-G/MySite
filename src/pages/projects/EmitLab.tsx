import { weldingArcPhoto, weldingTelemetryPlot } from '@/config/featured-media';
import { WeldJourney } from '@/components/ModelJourneys';
import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { Steps } from '@/components/Steps';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import { useSEO } from '@/hooks/use-seo';
import yaskawaDiagram from '@/assets/projects/yaskawa-welding.svg';

export default function EmitLab() {
  useSEO('/projects/emit-lab');

  return (
    <ProjectLayout
      slug="emit-lab"
      cover={{ image: weldingArcPhoto, caption: "Welding arc at the test piece, from lab footage.", layout: "arc" }}
      title="EMIT Lab · Robotic Welding"
      subtitle="Human motion recreation and industrial welding experiment software at CMU."
      metadata={[
        { key: 'ROLE', value: 'Robotics Researcher' },
        { key: 'CONTEXT', value: 'CMU Engineering Materials for Transformative Technologies Lab' },
        { key: 'TOOLS', value: 'UR10e, URScript, Python, MATLAB, C++, YMConnect, ESAB' },
        { key: 'TIMEFRAME', value: 'May 2026 to present' },
        { key: 'STATUS', value: 'Active' },
      ]}
      brief="I build software that connects perception, robot motion, welding hardware, and experiment telemetry across UR10e and Yaskawa robotic welding workflows."
      objective="Translate weld waypoints into inspectable robot programs and measure how the robot and welder respond during experiments."
      workedOn={[
        'Built a Python pipeline that converts computer vision detected weld waypoints into URScript for a UR10e cobot',
        'Engineered remote validation infrastructure for uploading and testing scripts over VPN via SSH',
        'Mapped the full motion capture pipeline end to end before writing a line of URScript',
        'Developed a MATLAB experiment interface and C++ gateway for Yaskawa robot jobs, ESAB welding integration, simulation, and session logging',
        'Automated physical wire feed and travel speed sweeps, then aligned robot and welder logs to compare commanded and measured speeds and identify delayed arc feedback',
      ]}
      approach={[
        'UR10e',
        'URScript',
        'Python',
        'Computer vision',
        'EtherNet/IP',
        'SSH',
        'Industrial Robotics',
        'MATLAB / C++',
        'YMConnect / INFORM',
        'ESAB integration',
        'Offline simulation',
      ]}
      challenges={[
        'Mapping the complete motion capture to execution pipeline before implementation.',
        'Remote script validation without physical lab access.',
        'Keeping job review and experiment preparation separate from explicit live actions.',
      ]}
      journey={{ title: 'From a detected path to a robot command', Model: WeldJourney }}
      evidenceTitle="Two workstreams"
      reinforced="Validated command readback, stop, and fault handling with 296 offline tests for the robot and welder control tooling. Separate physical sweeps and synchronized logs exposed a delay in arc feedback."
      links={[
        { label: 'CMU EMIT Lab', href: 'https://www.meche.engineering.cmu.edu/faculty/emit-lab.html' },
        { label: 'EMIT Lab on GitHub', href: 'https://github.com/CMU-EMIT-Lab' },
      ]}
      slots={
        <>
          <section aria-labelledby="ur10e-workstream" className="flex flex-col gap-4">
            <h3 id="ur10e-workstream" className="site-entry-title">UR10e / Human motion recreation</h3>
            <p className="leading-relaxed">I mapped the motion capture pipeline and built the Python perception to motion layer that turned detected weld waypoints into URScript. Remote upload and script testing over VPN and SSH made it possible to inspect programs without being in the lab.</p>
            <Steps label="UR10e pipeline" steps={[
              { title: 'Path', text: 'Computer vision detects the weld waypoints.' },
              { title: 'Command', text: 'My Python pipeline writes them as URScript.' },
              { title: 'Check', text: 'The script is uploaded and tested over VPN and SSH.' },
            ]} />
          </section>
          <section aria-labelledby="yaskawa-workstream" className="flex flex-col gap-4">
            <h3 id="yaskawa-workstream" className="site-entry-title">Yaskawa / Welding experiment software</h3>
            <p className="leading-relaxed">I developed MATLAB workspaces backed by a C++ gateway to YMConnect for motion preparation, ESAB status and parameter workflows, diagnostics, and experiment logging.</p>
            <Steps label="Yaskawa experiment" steps={[
              { title: 'Prepare', text: 'MATLAB sets up the robot job and the welding parameters.' },
              { title: 'Run', text: 'The C++ gateway passes the job to the robot through YMConnect.' },
              { title: 'Log', text: 'Robot and welder logs are aligned to compare commanded and measured speeds.' },
            ]} />
            <ul className="list-disc list-inside space-y-2 leading-relaxed">
              <li>INFORM job editing, preview, and upload/readback workflows, with job review separated from execution.</li>
              <li>Connection state, reviewed jobs, HOLD, and global STOP remain visible while navigating long experiment forms.</li>
              <li>Navigation and resizing preserve experiment drafts and queued targets without issuing commands.</li>
              <li>Simulation, mocks, and native fake transport validate behavior without a real controller connection.</li>
            </ul>
            <h4 className="case-subhead">What each test covers</h4>
            <dl className="case-compare">
              <div><dt>Offline</dt><dd>296 software tests of command readback, stop, and fault handling.</dd></div>
              <div><dt>On hardware</dt><dd>Wire feed and travel speed sweeps. Their synchronized logs exposed a delay in arc feedback.</dd></div>
            </dl>
            <TechnicalFigure src={weldingTelemetryPlot} label="Weld telemetry" caption="Recorded current, voltage, wire feed, and gas flow during a separate weld trial." altText={weldingTelemetryPlot.alt} />
            <TechnicalFigure src={{ src: yaskawaDiagram, width: 800, height: 500 }} label="Yaskawa software architecture / conceptual" caption="MATLAB experiment interface, C++ gateway, and Yaskawa/ESAB workflows, supported by simulation and session logging." altText="Software architecture diagram connecting MATLAB through a C++ gateway to Yaskawa and ESAB workflows, with simulation and logging." />
          </section>
        </>
      }
    />
  );
}
