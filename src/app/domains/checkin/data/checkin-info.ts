import { initPassengerInfo, PassengerInfo } from './passenger-info';

export interface CheckinInfo {
  ticketId: string;
  conditionsAccepted: boolean;
  passenger: PassengerInfo;
}

export const initCheckinInfo: CheckinInfo = {
  ticketId: '123456',
  conditionsAccepted: false,
  passenger: initPassengerInfo,
};
