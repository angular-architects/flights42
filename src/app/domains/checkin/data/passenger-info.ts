export interface PassportInfo {
  passportNumber: string;
  issuedOn: string;
  validUntil: string;
  issuingAuthority: string;
}

export interface PassengerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  passport: PassportInfo;
}

export const initPassengerInfo: PassengerInfo = {
  firstName: '',
  lastName: '',
  email: 'me@here.com',
  phoneNumber: '1234 5678',
  passport: {
    passportNumber: '',
    issuedOn: '',
    validUntil: '',
    issuingAuthority: '',
  },
};
