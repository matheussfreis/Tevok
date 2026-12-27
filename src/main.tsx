import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { FirebaseErrorBoundary } from './components/FirebaseErrorBoundary.tsx';
import { ensureEarlyInstallPromptCapture } from './hooks/usePWA.ts';
import './index.css';

ensureEarlyInstallPromptCapture();

createRoot(document.getElementById('root')!).render(
  <FirebaseErrorBoundary>
    <App />
  </FirebaseErrorBoundary>,
);
