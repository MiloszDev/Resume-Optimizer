"use client";

import { useState } from "react";
import { Briefcase, FolderGit2, Zap, Trophy } from "lucide-react";
import { ExperienceList } from "@/components/profile/ExperienceList";
import { ProjectList } from "@/components/profile/ProjectList";
import { SkillList } from "@/components/profile/SkillList";
import { AchievementList } from "@/components/profile/AchievementList";
import { useProfile } from "@/store/profileStore";

const tabs = [
  { id: "experiences", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Zap },
  { id: "achievements", label: "Achievements", icon: Trophy },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<TabId>("experiences");
  const { profile, dispatch } = useProfile();

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Everything extracted from your chats. Edit or add items manually here.
        </p>
      </div>

      <div className="flex gap-1 border-b border-border mb-8">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors duration-150 cursor-pointer -mb-px ${
              activeTab === id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
            {label}
            <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
              {profile[id].length}
            </span>
          </button>
        ))}
      </div>

      {activeTab === "experiences" && (
        <ExperienceList
          items={profile.experiences}
          onChange={(items) => {
            dispatch({ type: "HYDRATE", payload: { ...profile, experiences: items } });
          }}
        />
      )}
      {activeTab === "projects" && (
        <ProjectList
          items={profile.projects}
          onChange={(items) => {
            dispatch({ type: "HYDRATE", payload: { ...profile, projects: items } });
          }}
        />
      )}
      {activeTab === "skills" && (
        <SkillList
          items={profile.skills}
          onChange={(items) => {
            dispatch({ type: "HYDRATE", payload: { ...profile, skills: items } });
          }}
        />
      )}
      {activeTab === "achievements" && (
        <AchievementList
          items={profile.achievements}
          onChange={(items) => {
            dispatch({ type: "HYDRATE", payload: { ...profile, achievements: items } });
          }}
        />
      )}
    </div>
  );
}
