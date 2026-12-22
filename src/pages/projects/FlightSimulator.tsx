import { FlightModelDemo } from '@/components/ProjectModels';
import { ProjectLayout } from '@/components/layout/ProjectLayout';
import flightAnalytics from '@/assets/projects/flight-simulator-analytics.jpg?format=webp&w=1280&quality=82';
import { flightSimulatorImage, flightSimulatorImageAlt } from '@/config/projects';
import { useSEO } from '@/hooks/use-seo';

export default function FlightSimulator() {
  useSEO('Flight Simulator | Vian Garg', 'A six degree of freedom flight simulator built in Python and Ursina, awarded the AppLovin prize at TartanHacks.');

  return (
    <ProjectLayout
      slug="flight-simulator"
      title="Flight Simulator · 6 DOF Physics and 3D Simulation"
      subtitle="Custom flight physics and an interactive 3D simulator for low spec systems."
      metadata={[
        { key: 'ROLE', value: 'Solo Project' },
        { key: 'TIMEFRAME', value: 'Dec 2024 to Jan 2025' },
      ]}
      brief="Built a flight simulator that combines a custom dynamics model with an interactive 3D interface."
      objective="Run a real time 3D flight simulation on systems with 4 GB RAM."
      workedOn={[
        'Implemented custom six degree of freedom flight physics and state space dynamics in Python.',
        'Connected the model to a 3D Ursina interface and optimized loading and runtime for low spec systems.',
      ]}
      approach={['Python', 'Ursina', '6 DOF flight dynamics', 'State space modeling']}
      model={<FlightModelDemo />}
      reinforced="Reduced load time by 8.37 seconds and won the $1,000 AppLovin prize at TartanHacks, which drew more than 1,200 competitors."
      photos={[
        { src: flightSimulatorImage, caption: 'The working simulator during a test flight.', altText: flightSimulatorImageAlt },
        { src: flightAnalytics, caption: 'The simulator’s postflight analytics screen after a test run.', altText: 'Four time series plots on the simulator’s postflight analytics screen' },
      ]}
    />
  );
}
