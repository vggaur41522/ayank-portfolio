import { ProfileId } from '../context/ProfileContext';

export interface UserCredential {
  password: string;
  profileId: ProfileId;
  displayName: string;
  isAdmin?: boolean;
}

export const USER_CREDENTIALS: Record<string, UserCredential> = {
  ayank:  { password: '0788', profileId: 'ayank',  displayName: 'Ayank',  isAdmin: true },
  eeshan: { password: '7877', profileId: 'eeshan', displayName: 'Eeshan', isAdmin: false },
  arya:   { password: '5105', profileId: 'arya',   displayName: 'Arya',   isAdmin: false },
  ayaan:  { password: '1010', profileId: 'ayaan',  displayName: 'Ayaan',  isAdmin: false },
};

export function validateLogin(username: string, password: string): ProfileId | null {
  const key = username.trim().toLowerCase();
  const cred = USER_CREDENTIALS[key];
  if (cred && cred.password === password.trim()) {
    return cred.profileId;
  }
  return null;
}
