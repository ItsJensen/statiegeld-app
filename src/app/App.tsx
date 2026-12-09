import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from '../components/ui';
import { AppRoutes } from './router';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}
