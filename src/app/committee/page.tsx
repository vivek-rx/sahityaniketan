"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/context/language-context";
import { getCommitteePhotos } from "@/lib/actions/committee";
import {
  EXECUTIVE_MEMBERS,
  EXECUTIVE_OFFICE_BEARERS,
} from "@/lib/data/people";
import {
  PeoplePageShell,
  PeoplePortraitCard,
} from "@/components/people/people-directory-page";

export default function CommitteePage() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";

  const [photos, setPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    getCommitteePhotos()
      .then((map) => {
        if (!cancelled) setPhotos(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <PeoplePageShell
      currentSlug="committee"
      eyebrow={[
        "कार्यकाल २०२३-२४ ते २०२८-२९",
        "कार्यकाल २०२३-२४ से २०२८-२९",
        "Term 2023–24 to 2028–29",
      ]}
      title={[
        "कार्यकारिणी मंडळ",
        "कार्यकारिणी मंडल",
        "Executive Committee",
      ]}
      subtitle={[
        "साहित्य निकेतन ग्रंथालयाचे दैनंदिन व्यवस्थापन, वाचन कक्ष सुविधा, पुस्तक संपादन व सांस्कृतिक उपक्रम सांभाळणारे पदाधिकारी व सदस्य.",
        "साहित्य निकेतन पुस्तकालय का दैनिक प्रबंधन, अध्ययन कक्ष सुविधाएं, पुस्तक चयन एवं सांस्कृतिक उपक्रम संभालने वाले पदाधिकारी व सदस्य।",
        "The elected office-bearers and committee members managing daily library operations, study hall services, book acquisitions, and literary programmes.",
      ]}
    >
      {/* Office-Bearers */}
      <div>
        <h2
          className={`${headingFont} mb-6 text-xl font-bold text-[#1E1915] dark:text-[#FAF2E8] sm:text-2xl`}
        >
          {isEn
            ? "Office-Bearers"
            : isHi
              ? "प्रमुख पदाधिकारी"
              : "प्रमुख पदाधिकारी"}
        </h2>
        <div className="grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {EXECUTIVE_OFFICE_BEARERS.map((person) => (
            <PeoplePortraitCard
              key={person.id}
              person={person}
              photoUrl={person.photoSlug ? photos[person.photoSlug] : undefined}
              portraitBg="bg-[#EEE9E0] dark:bg-[#24181D]"
              monogramClass="text-[#5C1A1F] dark:text-[#E5B869]"
            />
          ))}
        </div>
      </div>

      {/* Executive Committee Members */}
      <div className="mt-16 border-t border-[#E5DAC6] pt-14 dark:border-[#2C1E23]">
        <h2
          className={`${headingFont} mb-6 text-xl font-bold text-[#1E1915] dark:text-[#FAF2E8] sm:text-2xl`}
        >
          {isEn
            ? "Committee Members"
            : isHi
              ? "कार्यकारिणी सदस्य"
              : "कार्यकारिणी सदस्य"}
        </h2>
        <div className="grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
          {EXECUTIVE_MEMBERS.map((person) => (
            <PeoplePortraitCard
              key={person.id}
              person={person}
              photoUrl={person.photoSlug ? photos[person.photoSlug] : undefined}
              portraitBg="bg-[#F0ECE4] dark:bg-[#21161A]"
              monogramClass="text-[#5C1A1F] dark:text-[#E5B869]"
            />
          ))}
        </div>
      </div>
    </PeoplePageShell>
  );
}
