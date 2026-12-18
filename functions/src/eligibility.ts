// Pure function: easy to unit test. Rules come from the examRules collection, not hard-coded.
export interface ExamRule {
  name: string;
  maxQualificationLevel: number; // e.g. scribe must be at or below this level
  minAge: number;
  requireLanguageMatch: boolean;
  backupAllowed: boolean;
}

export interface VolunteerProfile {
  status: string;
  qualificationLevel: number;
  age: number;
  languages: string[];
  skills: string[];
  availableDates: string[];
  institutionId?: string | null;
}

export interface AssistRequest {
  category: "exam" | "general";
  date: string;
  language: string;
  skillsNeeded?: string[];
}

export function checkEligibility(
  req: AssistRequest,
  vol: VolunteerProfile,
  rule?: ExamRule | null
): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (vol.status !== "verified") reasons.push("Volunteer is not verified");
  if (!vol.availableDates.includes(req.date)) reasons.push("Not available on the requested date");
  if (!vol.languages.includes(req.language.toLowerCase())) {
    if (req.category === "general" || rule?.requireLanguageMatch) reasons.push("Language mismatch");
  }

  if (req.category === "exam") {
    if (!rule) {
      reasons.push("No exam rules found");
    } else {
      if (vol.qualificationLevel > rule.maxQualificationLevel) reasons.push("Qualification above allowed level");
      if (vol.age < rule.minAge) reasons.push("Below minimum age");
    }
  }
  return { eligible: reasons.length === 0, reasons };
}

export function scoreVolunteer(req: AssistRequest, vol: VolunteerProfile): number {
  let score = 0;
  if (vol.languages.includes(req.language.toLowerCase())) score += 3;
  for (const s of req.skillsNeeded ?? []) if (vol.skills.includes(s)) score += 1;
  if (vol.institutionId) score += 1;
  return score;
}
