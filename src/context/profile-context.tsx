"use client";

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction } from 'react';

export type Profile = 'parent' | 'child' | null;

interface ProfileContextType {
  profile: Profile;
  setProfile: Dispatch<SetStateAction<Profile>>;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(null);

  return (
    <ProfileContext.Provider value={{ profile, setProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
