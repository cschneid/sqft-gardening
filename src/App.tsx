import { GardenPlanner } from './components/GardenPlanner/GardenPlanner';
import { GardenProvider } from './utils/gardenStore';

export function App() {
  return (
    <GardenProvider>
      <GardenPlanner />
    </GardenProvider>
  );
}


