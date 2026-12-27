import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App';

const container = document.getElementById('root') || document.getElementById('app');
const root = createRoot(container);
root.render(<App />);
