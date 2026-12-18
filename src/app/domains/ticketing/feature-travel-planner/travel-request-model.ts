export interface TravelRequest {
  from: string;
  to: string;
  duration: string;
  preferences: string;
}

export const initialTravelRequest: TravelRequest = {
  from: 'Graz',
  to: 'Rome',
  duration: '3',
  preferences: '',
};
