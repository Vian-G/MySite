import { weldingArcPhoto, weldingTelemetryPlot } from '@/config/featured-media';
import { WeldModel } from '@/components/ProjectModels';
import { ProjectLayout } from '@/components/layout/ProjectLayout';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import { useSEO } from '@/hooks/use-seo';
import ur10ePhoto from '@/assets/projects/ur10e.jpg?format=webp&w=1280&quality=82';
import weldingCell from '@/assets/projects/ur10e-2.jpg?format=webp&w=1280&quality=82';
import motionCaptureSetup from '@/assets/projects/ur10e-3.jpg?format=webp&w=1280&quality=82';
import yaskawaDiagram from '@/assets/projects/yaskawa-welding.svg';

export default function EmitLab() {
useSEO('EMIT Lab · Robotic Welding | Vian Garg', 'Robotic welding research at CMU EMIT Lab: UR10e motion recreation and Yaskawa experiment software, simulation, and logging.');

  return (
    <ProjectLayout
      slug="emit-lab"
      cover={{ image: weldingArcPhoto, caption: "Welding arc at the test piece, from lab footage.", layout: "arc" }}
      photos={[
        { src: ur10ePhoto, caption: 'UR10e robot arm.', altText: 'UR10e cobot arm beside a work surface in the lab' },
        { src: weldingCell, caption: 'Robotic welding hardware.', altText: 'Close view of a robotic welding head and its cabling' },
        { src: motionCaptureSetup, caption: 'Lab test area.', altText: 'Overhead view of a fenced robot test cell' },
      ]}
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
      model={<WeldModel />}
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
          </section>
          <section aria-labelledby="yaskawa-workstream" className="flex flex-col gap-4">
            <h3 id="yaskawa-workstream" className="site-entry-title">Yaskawa / Welding experiment software</h3>
            <p className="leading-relaxed">I developed MATLAB workspaces backed by a C++ gateway to YMConnect for motion preparation, ESAB status and parameter workflows, diagnostics, and experiment logging.</p>
            <ul className="list-disc list-inside space-y-2 leading-relaxed">
              <li>INFORM job editing, preview, and upload/readback workflows, with job review separated from execution.</li>
              <li>Connection state, reviewed jobs, HOLD, and global STOP remain visible while navigating long experiment forms.</li>
              <li>Navigation and resizing preserve experiment drafts and queued targets without issuing commands.</li>
              <li>Simulation, mocks, and native fake transport validate behavior without a real controller connection.</li>
            </ul>
            <TechnicalFigure src={weldingTelemetryPlot.src} label="Weld telemetry" caption="Recorded current, voltage, wire feed, and gas flow during a separate weld trial." altText={weldingTelemetryPlot.alt} />
            <TechnicalFigure src={yaskawaDiagram} label="Yaskawa software architecture / conceptual" caption="MATLAB experiment interface, C++ gateway, and Yaskawa/ESAB workflows, supported by simulation and session logging. Live workflow acceptance remains pending." altText="Software architecture diagram connecting MATLAB through a C++ gateway to Yaskawa and ESAB workflows, with simulation and logging." />
          </section>
        </>
      }
    />
  );
}
