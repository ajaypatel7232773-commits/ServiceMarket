import { Suspense, lazy } from 'react';
import { Switch, Route } from 'react-router-dom';
import PageLoader from './components/PageLoader';
import './App.css';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const CustomerLayout = lazy(() => import('./components/CustomerLayout'));

const App = () => (
  <Suspense fallback={<PageLoader />}>
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/" component={CustomerLayout} />
    </Switch>
  </Suspense>
);

export default App;
