export type RootStackParamList = {
  Login: undefined;
  Register: undefined;

  Home: { userId: string };

  Account: { userId: string };
  UserInfo: { userId: string };
  ProfileSetup: { userId: string };
  History: { userId: string };
  SOS: { userId: string };

  BarcodeScanner: { userId: string };
  About: undefined;
};
