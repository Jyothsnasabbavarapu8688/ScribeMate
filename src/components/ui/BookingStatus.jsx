import React from 'react';
import StatusBadge from './StatusBadge';
import { getDisplayBookingStatus } from '../../utils/constants';

export default function BookingStatus({ status, className = '' }) {
  const friendlyLabel = getDisplayBookingStatus(status);
  return <StatusBadge status={friendlyLabel} className={className} />;
}
