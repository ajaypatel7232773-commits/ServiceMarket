import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { ConfigProvider } from 'antd';
import { store } from './store';
import '@ionic/react/css/core.css';
import './index.css';
import App from './App.jsx';

const theme = {
  token: {
    colorPrimary: '#2E4E42',
    colorSuccess: '#7ABF6F',
    borderRadius: 8,
  },
};

createRoot(document.getElementById('root')).render(
  <ConfigProvider theme={theme}>
    <Provider store={store}>
      <IonApp>
        <IonReactRouter>
          <App />
        </IonReactRouter>
      </IonApp>
    </Provider>
  </ConfigProvider>
);
