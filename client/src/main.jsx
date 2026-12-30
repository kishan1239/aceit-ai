/**
 * ============================================================
 * AceIt.AI - React Entry Point
 * ============================================================
 * This is the very first JavaScript file that runs. It renders
 * the root <App /> component into the #root div (from index.html),
 * and wraps it with BrowserRouter (for routing) and StrictMode.
 * ============================================================
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';

// Bootstrap CSS (imported once, globally available everywhere)
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Our custom global styles (loaded AFTER Bootstrap so it can override it)
import './styles/style.css';
import './styles/motion.css';
import './styles/ultimate-ui.css';
import './styles/mobile.css';

import './index.css';
import './styles/living-resume-theme.css';
import './styles/studio-nav-hero.css';
import './styles/living-resume-app.css';
import './styles/living-resume-admin.css';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </React.StrictMode>
);