import roverWide from '@/assets/projects/moon-miners-field-test.jpg?format=webp&w=1920&quality=70';
import roverSizes from '@/assets/projects/moon-miners-field-test.jpg?format=webp&w=640;960;1280&quality=82&as=srcset';
import platformWide from '@/assets/projects/moon-miners-tracking-setup.jpg?format=webp&w=1920&quality=70';
import platformSizes from '@/assets/projects/moon-miners-tracking-setup.jpg?format=webp&w=640;960;1280&quality=82&as=srcset';
import weldPhoto from '@/assets/projects/emit-weld-closeup.jpg?format=webp&w=840&quality=82';
import weldPlot from '@/assets/projects/emit-weld-telemetry.png?format=webp&quality=90';
import buggiesPhoto from '@/assets/projects/spirit-buggy.jpg?format=webp&w=1280&quality=82';
import buggiesSizes from '@/assets/projects/spirit-buggy.jpg?format=webp&w=640;960;1280&quality=82&as=srcset';
import shellPhoto from '@/assets/projects/spirit-carbon-shell.jpg?format=webp&w=960&quality=78';

export const roverFieldPhoto = {
  src: roverWide,
  srcSet: `${roverSizes}, ${roverWide} 1920w`,
  sizes: '(min-width: 1440px) 1328px, (min-width: 1000px) calc(100vw - 112px), (min-width: 700px) calc(100vw - 80px), calc(100vw - 40px)',
  alt: 'Moon Miners tracked excavation rover in an outdoor sand test area',
  width: 2000,
  height: 1500,
};

/** The weighted platform that carries this year's printed tracks. */
export const platformPhoto = {
  src: platformWide,
  srcSet: `${platformSizes}, ${platformWide} 1920w`,
  sizes: roverFieldPhoto.sizes,
  alt: 'Tracked test platform on printed tracks, carrying weight plates and a survey prism, on lunar simulant',
  width: 4032,
  height: 3024,
};

/** Half width, for the case study and the archive. */
export const roverFieldPhotoSmall = { ...roverFieldPhoto, sizes: '(min-width: 700px) 50vw, calc(100vw - 40px)' };

export const weldingArcPhoto = {
  src: weldPhoto,
  alt: 'Detail of a bright welding arc and sparks at a metal test piece',
  width: 840,
  height: 1066,
};

export const weldingTelemetryPlot = {
  src: weldPlot,
  alt: 'Recorded traces showing repeated pulses of welding current, voltage, wire feed, and gas flow over time',
  width: 477,
  height: 220,
};

export const spiritShellPhoto = {
  src: shellPhoto,
  alt: 'Carbon fiber buggy shell on a fabrication fixture in the SPIRIT workshop',
  width: 3120,
  height: 4160,
};

export const spiritBuggiesPhoto = {
  src: buggiesPhoto,
  srcSet: buggiesSizes,
  sizes: '(min-width: 700px) 50vw, calc(100vw - 40px)',
  alt: 'Three SPIRIT buggies painted in blue, red, and purple stripes, lined up on crates',
  width: 6000,
  height: 4000,
};
