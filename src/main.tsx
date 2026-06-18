import React from 'react';
import ReactDOM from 'react-dom/client';
import { TonConnectUIProvider } from '@tonconnect/ui-react';
import App from './App';

// const manifestUrl = 'https://raw.githubusercontent.com/ton-community/tutorials/main/03-client/es/tonconnect-manifest.json';

const manifestUrl = `http://127.0.0.1:3000/tonconnect-manifest.json`;
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TonConnectUIProvider manifestUrl={manifestUrl}>
      <App />
    </TonConnectUIProvider>
  </React.StrictMode>
);