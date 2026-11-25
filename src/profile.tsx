import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const STORAGE_KEY = "cadence.profile";

export interface Profile {
  name: string;
}

interface ProfileContextValue {
  profile: Profile | null;
  save: (name: string) => void;
  signOut: () => void;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

function readProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { name?: unknown };
    if (typeof parsed.name !== "string") return null;
    const name = cleanName(parsed.name);
    return name ? { name } : null;
  } catch {
    return null;
  }
}

export function cleanName(value: string): string {
  return value.replace(/\s+/g, " ").trim().slice(0, 40);
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    setProfile(readProfile());
  }, []);

  const save = (name: string) => {
    const cleaned = cleanName(name);
    if (!cleaned) return;
    const next = { name: cleaned };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setProfile(next);
  };

  const signOut = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(null);
  };

  return <ProfileContext.Provider value={{ profile, save, signOut }}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const value = useContext(ProfileContext);
  if (!value) throw new Error("Profile is unavailable.");
  return value;
}
