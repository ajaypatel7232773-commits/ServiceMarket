import { Suspense, lazy, useEffect } from 'react';
import { useHistory, Switch, Route, Redirect } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { IonPage, IonHeader, IonToolbar, IonTabs, IonRouterOutlet, IonTabBar, IonTabButton } from '@ionic/react';
import Header from './Header';
import PageLoader from './PageLoader';
import { setUnauthorizedHandler } from '../services/api';
import { logout } from '../store/slices/authSlice';
import Footer from './Footer';
import CustomerSocketBridge from './CustomerSocketBridge';

const HomePage = lazy(() => import('../pages/HomePage'));
const AboutPage = lazy(() => import('../pages/AboutPage'));
const ContactPage = lazy(() => import('../pages/ContactPage'));
const ServicesPage = lazy(() => import('../pages/ServicesPage'));
const TechnologyPage = lazy(() => import('../pages/TechnologyPage'));
const BlogPage = lazy(() => import('../pages/BlogPage'));
const PrivacyPage = lazy(() => import('../pages/PrivacyPage'));
const AccessibilityPage = lazy(() => import('../pages/AccessibilityPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const BookPage = lazy(() => import('../pages/BookPage'));
const BookingsPage = lazy(() => import('../pages/BookingsPage'));

const RoutesWithFooter = () => (
  <>
    <Switch>
      <Route exact path="/" component={HomePage} />
      <Route path="/about" component={AboutPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/services" component={ServicesPage} />
      <Route path="/technology" component={TechnologyPage} />
      <Route path="/blog" component={BlogPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/accessibility" component={AccessibilityPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/book/:serviceId" component={BookPage} />
      <Route path="/bookings" component={BookingsPage} />
      <Route render={() => <Redirect to="/" />} />
    </Switch>
    <Footer />
  </>
);

const CustomerLayout = () => {
  const history = useHistory();
  const dispatch = useDispatch();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      dispatch(logout());
      history.replace('/login');
    });
    return () => setUnauthorizedHandler(null);
  }, [dispatch, history]);

  return (
    <IonPage>
      <CustomerSocketBridge />
      <IonTabs>
        <IonTabBar slot="top" className="customer-tab-bar">
          <IonTabButton tab="home">
            <IonHeader>
              <IonToolbar className="customer-app-toolbar">
                <Header />
              </IonToolbar>
            </IonHeader>
          </IonTabButton>

        </IonTabBar>
        <IonRouterOutlet>
          <Suspense fallback={<PageLoader />}>
            <RoutesWithFooter />
          </Suspense>
        </IonRouterOutlet>
      </IonTabs>
    </IonPage>
  );
};

export default CustomerLayout;