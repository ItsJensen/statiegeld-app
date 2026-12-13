import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from '../components/ui';
import { applyVariantFromUrl } from '../store/useAbTest';
import { AppRoutes } from './router';

applyVariantFromUrl();

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}
