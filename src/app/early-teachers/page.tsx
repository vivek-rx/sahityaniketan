"use client";

import { EARLY_TEACHERS } from "@/lib/data/people";
import {
  PeoplePageShell,
  PeoplePortraitCard,
} from "@/components/people/people-directory-page";

export default function EarlyTeachersPage() {
  return (
    <PeoplePageShell
      currentSlug="early-teachers"
      eyebrow={[
        "निःस्वार्थ सेवा • १९४५ ते १९५५",
        "निःस्वार्थ सेवा • १९४५ से १९५५",
        "Honorary Service • 1945 to 1955",
      ]}
      title={[
        "प्रारंभीचे समर्पित शिक्षक",
        "प्रारंभिक समर्पित शिक्षक",
        "Early Devoted Teachers",
      ]}
      subtitle={[
        "ग्रंथालयाच्या सुरुवातीच्या काळात राष्ट्रभाषा हिंदी प्रचार सभा, हैदराबादचे वर्ग आणि वाचनालय निःस्वार्थ भावनेने सांभाळणारे आदरणीय शिक्षक.",
        "पुस्तकालय के प्रारंभिक वर्षों में राष्ट्रभाषा हिंदी प्रचार सभा, हैदराबाद की कक्षाएं और वाचनालय निःस्वार्थ भाव से संभालने वाले आदरणीय शिक्षक।",
        "The respected educators who taught classes under the Hindi Prachar Sabha, Hyderabad and nurtured the early reading room on nominal honorary stipends.",
      ]}
    >
      <div className="grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
        {EARLY_TEACHERS.map((person) => (
          <PeoplePortraitCard
            key={person.id}
            person={person}
            portraitBg="bg-[#ECE8E1] dark:bg-[#241C1A]"
            monogramClass="text-[#4E3B2B] dark:text-[#E5C996]"
          />
        ))}
      </div>
    </PeoplePageShell>
  );
}
