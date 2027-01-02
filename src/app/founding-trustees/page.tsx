"use client";

import { FOUNDING_TRUSTEES_1962 } from "@/lib/data/people";
import {
  PeoplePageShell,
  PeoplePortraitCard,
} from "@/components/people/people-directory-page";

export default function FoundingTrusteesPage() {
  return (
    <PeoplePageShell
      currentSlug="founding-trustees"
      eyebrow={[
        "सोसायटीज रजिस्ट्रेशन ॲक्ट, १८६० • BHR/3/1962",
        "सोसायटीज रजिस्ट्रेशन एक्ट, १८६० • BHR/3/1962",
        "Societies Registration Act, 1860 • BHR/3/1962",
      ]}
      title={[
        "पहिले विश्वस्त मंडळ (१९६२)",
        "प्रथम न्यासी मंडल (१९६२)",
        "First Board of Trustees (1962)",
      ]}
      subtitle={[
        "१९६२ मध्ये ग्रंथालयाला कायदेशीर मान्यता, लोकशाही नियमावली आणि स्थायी वास्तूचा पाया रचणारे पहिले विश्वस्त.",
        "१९६२ में पुस्तकालय को कानूनी मान्यता, लोकतांत्रिक नियमावली और स्थायी भवन की नींव रखने वाले प्रथम न्यासी।",
        "The three founding trustees who registered Sahitya Niketan in 1962 and established its legal charter, democratic bye-laws, and permanent home.",
      ]}
    >
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-3">
        {FOUNDING_TRUSTEES_1962.map((person) => (
          <PeoplePortraitCard
            key={person.id}
            person={person}
            portraitBg="bg-[#ECE2D4] dark:bg-[#2B1B20]"
            monogramClass="text-[#5B0A18] dark:text-[#F4D98C]"
          />
        ))}
      </div>
    </PeoplePageShell>
  );
}
