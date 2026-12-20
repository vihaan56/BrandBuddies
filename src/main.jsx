import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/index.css';
import App from './App';

const root = document.getElementById('root');
const snapshot = document.getElementById('bb-public-data');
const initial = snapshot ? JSON.parse(snapshot.textContent) : null;
snapshot?.remove();
const app = <StrictMode><App initial={initial} /></StrictMode>;
if (initial && !location.hash && !location.search) hydrateRoot(root, app);
else createRoot(root).render(app);
