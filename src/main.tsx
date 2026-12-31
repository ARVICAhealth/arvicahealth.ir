import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { waitForEntryStylesheet } from './config/entryStylesheet';

// Do not replace the inline boot screen until the application's critical
// stylesheet is available. A failed first transfer gets one fresh request.
void waitForEntryStylesheet(document.querySelector<HTMLLinkElement>('link[data-arvica-entry-style]')).then(() => {
  createRoot(document.getElementById('root')!).render(<App />);
}).catch(() => { window.dispatchEvent(new Event('arvica-boot-failed')); });
