"use client";

import { createContext, useContext, useEffect, useReducer } from "react";
import type { Profile, Experience, Project, Skill, Achievement } from "@/types";

const STORAGE_KEY = "resume-optimizer-profile";

const empty: Profile = {
  experiences: [],
  projects: [],
  skills: [],
  achievements: [],
};

type Action =
  | { type: "ADD_EXPERIENCES"; payload: Experience[] }
  | { type: "ADD_PROJECTS"; payload: Project[] }
  | { type: "ADD_SKILLS"; payload: Skill[] }
  | { type: "ADD_ACHIEVEMENTS"; payload: Achievement[] }
  | { type: "UPDATE_EXPERIENCE"; payload: Experience }
  | { type: "UPDATE_PROJECT"; payload: Project }
  | { type: "UPDATE_SKILL"; payload: Skill }
  | { type: "UPDATE_ACHIEVEMENT"; payload: Achievement }
  | { type: "REMOVE_EXPERIENCE"; payload: string }
  | { type: "REMOVE_PROJECT"; payload: string }
  | { type: "REMOVE_SKILL"; payload: string }
  | { type: "REMOVE_ACHIEVEMENT"; payload: string }
  | { type: "HYDRATE"; payload: Profile };

function reducer(state: Profile, action: Action): Profile {
  switch (action.type) {
    case "HYDRATE":
      return action.payload;
    case "ADD_EXPERIENCES":
      return { ...state, experiences: [...state.experiences, ...action.payload] };
    case "ADD_PROJECTS":
      return { ...state, projects: [...state.projects, ...action.payload] };
    case "ADD_SKILLS": {
      // merge into existing categories when possible
      const merged = [...state.skills];
      for (const incoming of action.payload) {
        const existing = merged.find(
          (s) => s.category.toLowerCase() === incoming.category.toLowerCase()
        );
        if (existing) {
          const newItems = incoming.items.filter((i) => !existing.items.includes(i));
          existing.items = [...existing.items, ...newItems];
        } else {
          merged.push(incoming);
        }
      }
      return { ...state, skills: merged };
    }
    case "ADD_ACHIEVEMENTS":
      return { ...state, achievements: [...state.achievements, ...action.payload] };
    case "UPDATE_EXPERIENCE":
      return { ...state, experiences: state.experiences.map((e) => e.id === action.payload.id ? action.payload : e) };
    case "UPDATE_PROJECT":
      return { ...state, projects: state.projects.map((p) => p.id === action.payload.id ? action.payload : p) };
    case "UPDATE_SKILL":
      return { ...state, skills: state.skills.map((s) => s.id === action.payload.id ? action.payload : s) };
    case "UPDATE_ACHIEVEMENT":
      return { ...state, achievements: state.achievements.map((a) => a.id === action.payload.id ? action.payload : a) };
    case "REMOVE_EXPERIENCE":
      return { ...state, experiences: state.experiences.filter((e) => e.id !== action.payload) };
    case "REMOVE_PROJECT":
      return { ...state, projects: state.projects.filter((p) => p.id !== action.payload) };
    case "REMOVE_SKILL":
      return { ...state, skills: state.skills.filter((s) => s.id !== action.payload) };
    case "REMOVE_ACHIEVEMENT":
      return { ...state, achievements: state.achievements.filter((a) => a.id !== action.payload) };
    default:
      return state;
  }
}

interface ProfileContextValue {
  profile: Profile;
  dispatch: React.Dispatch<Action>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, dispatch] = useReducer(reducer, empty);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "HYDRATE", payload: JSON.parse(raw) });
    } catch {}
  }, []);

  // Persist to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {}
  }, [profile]);

  return (
    <ProfileContext.Provider value={{ profile, dispatch }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside ProfileProvider");
  return ctx;
}
