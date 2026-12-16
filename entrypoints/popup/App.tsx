import { MemoryRouter } from 'react-router-dom';
import { PopupRoutes } from '@/modules/dubbing';

export function App() {
  return (
    <MemoryRouter>
      <PopupRoutes />
    </MemoryRouter>
  );
}
