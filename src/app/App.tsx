import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from '../components/ui';
import { applyVariantFromUrl } from '../store/useAbTest';
import { applyDataModeFromUrl } from '../store/useDataMode';
import { AppRoutes } from './router';

applyVariantFromUrl();
applyDataModeFromUrl();

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}
