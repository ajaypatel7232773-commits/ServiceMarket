import { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import _get from 'lodash/get';
import { getSocket } from '../socket/socketClient';
import { parseJwtPayloadId } from '../utils/jwt';
import { upsertBookingFromSocket } from '../store/slices/bookingsSlice';

const CustomerSocketBridge = () => {
  const token = useSelector((s) => s.auth.token);
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();

  const refreshNotifications = useCallback(() => {
    window.dispatchEvent(new CustomEvent('customer-notifications-refresh'));
  }, []);

  useEffect(() => {
    const socket = getSocket();
    const fromUser = _get(user, '_id');
    const fromToken = token ? parseJwtPayloadId(token) : null;
    const customerId = fromUser || fromToken;

    if (!customerId) {
      socket.disconnect();
      return undefined;
    }

    const joinRoom = () => {
      socket.emit('join', String(customerId));
    };

    const onBookingUpdate = (payload) => {
      const booking = _get(payload, 'booking');
      if (!booking) return;
      dispatch(upsertBookingFromSocket(booking));
      refreshNotifications();
    };

    const onNotificationRefresh = () => {
      refreshNotifications();
    };

    socket.on('connect', joinRoom);
    socket.on('bookingUpdate', onBookingUpdate);
    socket.on('customerNotificationRefresh', onNotificationRefresh);

    if (!socket.connected) {
      socket.connect();
    } else {
      joinRoom();
    }

    return () => {
      socket.off('connect', joinRoom);
      socket.off('bookingUpdate', onBookingUpdate);
      socket.off('customerNotificationRefresh', onNotificationRefresh);
      socket.disconnect();
    };
  }, [token, user, dispatch, refreshNotifications]);

  return null;
};

export default CustomerSocketBridge;
