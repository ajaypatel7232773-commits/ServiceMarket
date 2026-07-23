import { IonSpinner } from '@ionic/react';

const PageLoader = () => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '40vh',
      width: '100%',
    }}
  >
    <IonSpinner name="crescent" />
  </div>
);

export default PageLoader;
