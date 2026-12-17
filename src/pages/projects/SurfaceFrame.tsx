import { ArrowLeft, ArrowUpRight, Database, HardDrive, Laptop, Smartphone, Tablet } from 'lucide-react';
import { Link } from 'wouter';
import { FactList } from '@/components/layout/FactList';
import { PageIntro } from '@/components/layout/PageIntro';
import surfacePhoto from '@/assets/projects/surface-frame.jpg?format=webp&w=1280&quality=82';
import { ProjectNavigation } from '@/components/layout/ProjectLayout';
import { TechnicalFigure } from '@/components/ui/TechnicalFigure';
import surfaceSrcSet from '@/assets/projects/surface-frame.jpg?format=webp&w=640;960;1280&quality=82&as=srcset';
import { useSEO } from '@/hooks/use-seo';
import './SurfaceFrame.css';

function Connection({ label, planned = false }: { label: string; planned?: boolean }) {
  return (
    <div className="sf-link">
      <svg width="22" height="54" aria-hidden="true">
        <path d="M11 0V50" strokeDasharray={planned ? '4 4' : undefined} />
        <path d="m5 44 6 7 6-7" />
      </svg>
      {label}
    </div>
  );
}

function Architecture() {
  return (
    <TechnicalFigure label="01 / System architecture" caption="Solid lines show the current library connections. The dashed line marks the planned sender.">
      <div className="sf-board sf-map">
        <div className="sf-node"><Smartphone />Phone or Immich client</div>
        <Connection label="Select photos in Immich" />
        <div className="sf-node sf-host">
          <Laptop />Immich laptop
          <small>Surface Pro 6 · Ubuntu · Docker Compose</small>
          <span><Database size={16} /> Local SSD · PostgreSQL and caches</span>
        </div>
        <div className="sf-branches">
          <div>
            <Connection label="SMB 3.1.1" />
            <div className="sf-node"><HardDrive />WD My Cloud Home<small>Original photos and videos</small></div>
          </div>
          <div>
            <Connection label="SSH/SCP · planned" planned />
            <div className="sf-node"><Tablet />Surface RT<small>Raspberry Pi OS · slideshow</small></div>
          </div>
        </div>
      </div>
    </TechnicalFigure>
  );
}

const steps = [
  ['Album', 'Add a photo to SurfaceFrame.'],
  ['Sender', 'Detect a change in album membership.'],
  ['Sender', 'Download selected originals via the Immich API.'],
  ['Sender', 'Resize and optimize images with ImageMagick.'],
  ['Sender', 'Generate a SHA-256 manifest for the prepared files.'],
  ['Sender', 'Copy images and manifest to RT staging over SSH/SCP.'],
  ['Receiver', 'Validate the manifest, checksums and image files.'],
  ['Receiver', 'Activate the collection atomically with renameat2.'],
  ['Receiver', 'Restart the slideshow with photo-frame.'],
];

function Sequence() {
  return (
    <TechnicalFigure label="02 / Synchronization sequence" caption="The sender steps are planned. The receiver steps have been tested in isolation.">
      <ol className="sf-board sf-sequence">
        {steps.map(([actor, action], index) => (
          <li key={action}>
            <span className="site-kicker">{actor}</span>
            <svg width="28" height="32" aria-hidden="true">

              <circle cx="14" cy="16" r="12" />
              <text x="14" y="20" textAnchor="middle">{index + 1}</text>
            </svg>
            {action}
          </li>
        ))}
      </ol>
    </TechnicalFigure>
  );
}

function Recovery() {
  return (
    <TechnicalFigure label="03 / Failure recovery" caption="The receiver reports success or failure through the SSH exit code.">
      <div className="sf-board sf-recovery">
        <div>
          <p className="site-kicker">Before activation</p>
          <div className="sf-node">Failed transfer, invalid checksum or unreadable image</div>
          <Connection label="Reject update" />
          <strong>Keep the current slideshow running</strong>
        </div>
        <div>
          <p className="site-kicker">After activation</p>
          <div className="sf-node">Slideshow fails to start with the new collection</div>
          <Connection label="Roll back" />
          <strong>Restore the previous working collection</strong>
        </div>
      </div>
    </TechnicalFigure>
  );
}

function Storage() {
  return (
    <TechnicalFigure label="04 / Storage architecture" caption="Only the prepared display copies belong on the frame. The originals stay on the NAS.">
      <dl className="sf-board sf-storage">
        {[
          ['WD My Cloud Home', 'Original photos and videos'],
          ['Laptop SSD', 'PostgreSQL database and caches'],
          ['Surface RT', 'Staged and active slideshow collections'],
        ].map(([device, contents]) => (
          <div key={device}>
            <dt>{device}</dt>
            <svg width="40" height="28" viewBox="0 0 40 28" aria-hidden="true">
              <path d="M0 14H24M24 3V25M24 3H39M24 25H39" />
            </svg>
            <dd>{contents}</dd>
          </div>
        ))}
      </dl>
    </TechnicalFigure>
  );
}

export default function SurfaceFrame() {
  useSEO('SurfaceFrame – Immich digital photo frame | Vian Garg', 'Repurposing a Surface RT as a photo frame with staged updates, checksum verification and automatic rollback.');

  return (
    <article className="site-stack sf">
      <div className="case-heading">
        <PageIntro title="SurfaceFrame" eyebrow={
          <Link href="/projects" className="site-text-link"><ArrowLeft size={16} /> All projects</Link>
        } description="A Surface RT repurposed as a digital photo frame, designed to display one album from my self-hosted Immich library.">
          <div className="sf-tags"><span>Immich v3</span><span>Raspberry Pi OS</span><span>SSH/SCP</span></div>
        </PageIntro>
        <div className="site-split case-lead case-lead-split">
          <figure className="site-figure">
            <img src={surfacePhoto} srcSet={surfaceSrcSet} sizes="(min-width: 700px) 55vw, 100vw" width="1440" height="1060"
              alt="My Surface RT showing the Burj Khalifa silhouetted against a golden sky" fetchPriority="high" decoding="async" />
            <figcaption>My Surface RT running the local slideshow on Raspberry Pi OS.</figcaption>
          </figure>
          <section className="site-prose">
            <p className="site-kicker">In development · Receiver installed</p>
            <h2 className="site-heading">Overview</h2>
            <p className="site-copy">I wanted to change the photos on my frame from my phone without copying files to the tablet. My plan is to make one Immich album, <code>SurfaceFrame</code>, the entire playlist.</p>
            <p className="site-copy case-result">I installed the receiver on the Surface RT. It passed isolated tests. I still need to connect the Immich sender and automate album monitoring.</p>
            <a className="site-text-link" href="https://github.com/Vian-G/SurfaceFrame">View source on GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>
          </section>
        </div>
      </div>

      <section className="site-section sf-section">
        <div className="site-prose">
          <h2 className="site-heading">One library, two machines</h2>
          <p className="site-copy">Immich v3 runs on a Surface Pro 6 while I develop the system. Docker Compose manages the services on Ubuntu. Immich reads the NAS through External Libraries over SMB 3.1.1.</p>
          <p className="site-copy">The Surface RT already runs a slideshow on Raspberry Pi OS. Keeping image preparation on the laptop leaves the tablet with two jobs, checking each delivery and displaying the photos.</p>
        </div>
        <Architecture />
      </section>

      <section className="site-section sf-section">
        <div className="site-prose">
          <h2 className="site-heading">From album to screen</h2>
          <p className="site-copy">The planned monitor will watch for additions and removals. Each update will contain the complete selection, so removing a photo from the album will take it off the frame on the next successful update.</p>
          <p className="site-copy">A full replacement means sending unchanged photos again. In return, the receiver can check one complete collection without tracking individual edits or deleting files from a running slideshow.</p>
        </div>
        <Sequence />
      </section>

      <section className="site-section sf-section">
        <div className="site-prose">
          <h2 className="site-heading">Keeping the frame running</h2>
          <p className="site-copy">A network interruption can leave half a collection on disk. The receiver keeps incoming files in an isolated staging directory and prevents overlapping deployments. The current slideshow keeps playing during validation.</p>
          <p className="site-copy">A matching checksum confirms the bytes arrived intact. The receiver also checks that each file is a readable image. Only then does Linux <code>renameat2</code> switch directories in one atomic operation.</p>
          <p className="site-copy">Starting the slideshow is a separate step. If the existing <code>photo-frame</code> launcher fails to start it, the receiver automatically restores the previous collection.</p>
        </div>
        <Recovery />
      </section>

      <section className="site-section sf-section">
        <div className="site-prose">
          <h2 className="site-heading">Where the photos live</h2>
          <p className="site-copy">The WD My Cloud Home is the permanent home for the originals. Keeping that storage separate means I can move Immich to a dedicated Ubuntu laptop without moving the photo library with it.</p>
        </div>
        <Storage />
      </section>

      <section className="site-section sf-section">
        <div className="site-prose">
          <h2 className="site-heading">What comes next</h2>
          <p className="site-copy">My next step is to connect the sender and test a full update from Immich to the display. Then I’ll automate album changes, move the server to its permanent laptop and add Tailscale for private remote access.</p>
        </div>
        <div className="site-prose">
          <h3 className="site-entry-title">Technology stack</h3>
          <FactList items={[
            { label: 'Running', value: 'Immich v3, Ubuntu, Docker Compose, PostgreSQL, External Libraries, SMB 3.1.1' },
            { label: 'Receiver tested', value: 'Raspberry Pi OS, SSH/SCP, SHA-256, renameat2, photo-frame' },
            { label: 'Planned', value: 'Immich API integration, ImageMagick, album monitoring, Tailscale' },
          ]} />
        </div>
      </section>
      <ProjectNavigation slug="surface-frame" />
    </article>
  );
}
