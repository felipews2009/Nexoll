import type { Area } from "~/domain/taxonomy";
import type { AgeRange } from "./age";

export type Profile = {
  username: string;
  displayName: string;
  school: string;
  state: string;
  grade: string;
  bio: string;
  interests: Area[];
  ageRange: AgeRange | null;
  isPublic: boolean;
};

export type Viewer =
  | { status: "indisponivel" }
  | { status: "anonimo" }
  | { status: "logado"; email: string; role: StaffRole; profile: Profile };

export type StaffRole = "admin" | "moderator" | null;
