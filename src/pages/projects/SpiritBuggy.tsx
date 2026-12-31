import { spiritShellPhoto } from '@/config/featured-media';
import { BuggyRolls } from '@/components/BuggyRolls';
import { HeatRuns } from '@/components/HeatRuns';
import { BuggyJourney } from '@/components/ModelJourneys';
import { CaseSection, ProjectLayout } from '@/components/layout/ProjectLayout';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import { useSEO } from '@/hooks/use-seo';
import heatingDiagram from '@/assets/projects/srs-heating-control.svg';
import heatingSimulation from '@/assets/projects/srs-simulation.png?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import spiritBuggyPhoto from '@/assets/projects/spirit-buggy.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import spiritBuggyPhoto3 from '@/assets/projects/spirit-buggy-3.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import heatingRun from '@/assets/projects/spirit-heating-run.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';
import rollsStaging from '@/assets/projects/spirit-rolls-staging.jpg?format=webp&w=1280&quality=82&as=metadata:src;width;height';

export default function SpiritBuggy() {
  useSEO('/projects/spirit-buggy');

  return (
    <ProjectLayout
      slug="spirit-buggy"
      cover={{ image: spiritShellPhoto, caption: "Carbon fiber shell in the SPIRIT workshop.", layout: "tall" }}
      title="SPIRIT Buggy · CMU Buggy"
      subtitle="Composite vehicle fabrication, steering analysis, and heating box instrumentation."
      metadata={[
        { key: 'ROLE', value: 'Build Lead' },
        { key: 'CONTEXT', value: 'CMU Sweepstakes / Buggy' },
        { key: 'TOOLS', value: 'SolidWorks, ANSYS, Composites, Python, Streamlit, Phidget22' },
        { key: 'TIMEFRAME', value: 'Aug 2025 to present' },
        { key: 'STATUS', value: 'Active' },
      ]}
      brief="I led SPIRIT’s first new carbon fiber buggy design in more than 15 years and built instrumentation and thermal control software for the team’s heating box."
      objective="Build a carbon fiber buggy using a male mold, evaluate the steering assembly before racing, and instrument the heating box to characterize warmup behavior."
      workedOn={[
        'Introduced a male mold construction method new to the CMU Buggy team',
        'Designed the steering assembly in SolidWorks and evaluated structural margins with ANSYS',
        'Led carbon fiber layup using Nomex honeycomb core sandwiched between carbon fiber weave',
        'Built SRS heating box temperature monitoring, CSV logging, and Phidget device discovery in Python',
        'Built a Python thermal controller with four thermocouple inputs, time proportioned relay control, and latched fault shutdown',
        'Logged temperature and heater state data during physical runs to investigate warmup behavior',
      ]}
      approach={[
        'SolidWorks',
        'ANSYS',
        'Carbon Fiber Layup',
        'Composite Fabrication',
        'FEA',
        'Python / Streamlit',
        'Phidget22',
        'Temperature monitoring',
        'Control simulation',
        'Thermocouple instrumentation',
        'Relay control',
      ]}
      challenges={[
        'Introducing a novel male mold method with no prior team precedent.',
        'Validating steering geometry under race loads before first physical test.',
        'Separating temperatures, software requests, and hardware state when diagnosing heating runs.',
      ]}
      journey={{ title: 'Inside the shell', Model: BuggyJourney }}
      after={
        <>
          <CaseSection title="Nine practice rolls" intro="GPS from cameras on two SPIRIT buggies, logged about once a second on September 21, 2025. Each line is one roll, from the end of the first hills to the top of Frew Street. The data is the team’s and the chart is mine.">
            <BuggyRolls />
            <p className="site-note">Speeds are averaged over five seconds.</p>
          </CaseSection>
          <CaseSection title="Two heating runs" intro="On December 3 one sensor suddenly read much colder than the rest. The controller saw them disagree by more than 30 °C and switched every heater off.">
            <HeatRuns />
            <p className="site-note">Logs from the team’s heating box, one reading every five seconds. The two runs used different numbers of heaters and different control settings.</p>
          </CaseSection>
        </>
      }
      evidenceTitle="Heating box work"
      reinforced="The team’s race time improved by 5 seconds, about 3 percent. The heating box thermal controller passed 16 hardware free regression tests. Physical runs provided temperature and heater state logs for warmup analysis."
      photos={[
        { src: spiritBuggyPhoto, caption: 'SPIRIT buggies at RaceDay 2026', altText: 'SPIRIT buggies at RaceDay 2026' },
        { src: rollsStaging, caption: 'SPIRIT buggies and tools staged for October practice rolls.', altText: 'Blue and red buggies on stands beside toolboxes and crates' },
        { src: spiritBuggyPhoto3, caption: 'SPIRIT buggy on track, 1985', altText: 'SPIRIT buggy on track, 1985' },
      ]}
      links={[
        { label: 'SPIRIT Racing Systems', href: 'https://www.spiritracingsystems.com/' },
      ]}
      slots={
        <>
          <section aria-labelledby="srs-heating" className="flex flex-col gap-4">
            <h3 id="srs-heating" className="site-entry-title">SRS / Heating box monitoring &amp; control simulation</h3>
            <p className="leading-relaxed">As part of SPIRIT Buggy, I migrated heating box temperature monitoring into a Python dashboard and standalone logger, with measured history, explicit logging controls, and CSV downloads.</p>
            <ul className="list-disc list-inside space-y-2 leading-relaxed">
              <li>Phidget discovery and attach/detach reporting distinguish device descriptors from measured I/O values.</li>
              <li>Four independent simulated zones handle hysteresis, stale or missing sensors, and latched overtemperature faults.</li>
              <li>Separate CSV event logs record simulation configuration, state transitions, resets, and stops.</li>
            </ul>
            <TechnicalFigure src={{ src: heatingDiagram, width: 800, height: 500 }} label="Heating box architecture / conceptual" caption="Architecture of the October 16 monitoring and four zone simulation stage." altText="Heating box architecture diagram showing thermocouple acquisition, a Python dashboard, CSV history, and a separate four zone simulator." />
            <div className="max-w-sm">
              <TechnicalFigure src={heatingSimulation} label="SRS dashboard / software simulation" caption="Saved October 16, 2026 verification screenshot: a synthetic 23°C input produces a simulated heating request." altText="SRS heating dashboard showing Zone 0 at a synthetic 23 degrees Celsius and a simulated heating request." />
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">The October 16 verification records 43 passing tests covering device inventory, mappings, simulation states, hysteresis boundaries, faults, reset, and logging failures.</p>
          </section>
          <section aria-labelledby="spirit-workshop" className="flex flex-col gap-5">
            <h3 id="spirit-workshop" className="site-entry-title">Workshop &amp; heating run documentation</h3>

            <TechnicalFigure src={heatingRun} label="October 31 / temperature logging" caption="Photographed heating run display showing four temperature channels, a rising temperature history, and a heater ON software indicator." altText="Laptop displaying a four channel temperature log and rising temperature curves during an October 31 heating run." />
          </section>
        </>
      }
    />
  );
}
