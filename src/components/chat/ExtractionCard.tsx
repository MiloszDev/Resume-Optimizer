import { Briefcase, FolderGit2, Zap, Trophy, CheckCircle2 } from "lucide-react";
import type { Profile } from "@/types";

interface Props {
  extracted: Partial<Profile>;
}

const icons = {
  experiences: Briefcase,
  projects: FolderGit2,
  skills: Zap,
  achievements: Trophy,
};

const labels = {
  experiences: "experience",
  projects: "project",
  skills: "skill group",
  achievements: "achievement",
};

export function ExtractionCard({ extracted }: Props) {
  const entries = (Object.keys(extracted) as (keyof Profile)[]).filter(
    (k) => (extracted[k]?.length ?? 0) > 0
  );

  if (entries.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-sm">
      <div className="flex items-center gap-2 font-medium text-primary">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        Saved to your profile
      </div>
      <div className="flex flex-col gap-1.5 pl-6">
        {entries.map((key) => {
          const Icon = icons[key];
          const count = extracted[key]!.length;
          return (
            <div key={key} className="flex items-center gap-2 text-muted-foreground">
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>
                {count} {labels[key]}{count !== 1 ? "s" : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
