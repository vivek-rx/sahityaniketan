"use client";

import { CURRENT_TRUSTEES } from "@/lib/data/people";
import {
  PeoplePageShell,
  PeoplePortraitCard,
} from "@/components/people/people-directory-page";

export default function TrusteesPage() {
  return (
    <PeoplePageShell
      currentSlug="trustees"
      eyebrow={[
        "नोंदणी क्र. BHR/3/1962",
        "पंजीकरण क्र. BHR/3/1962",
        "Reg. No. BHR/3/1962",
      ]}
      title={[
        "विद्यमान विश्वस्त मंडळ",
        "वर्तमान न्यासी मंडल",
        "Current Board of Trustees",
      ]}
      subtitle={[
        "साहित्य निकेतन सार्वजनिक ग्रंथालयाचे धोरणात्मक मार्गदर्शन, मालमत्ता संरक्षण आणि लोकशाही प्रशासन सांभाळणारे विद्यमान विश्वस्त.",
        "साहित्य निकेतन सार्वजनिक पुस्तकालय का नीतिगत मार्गदर्शन, संपत्ति संरक्षण और लोकतांत्रिक प्रशासन संभालने वाले वर्तमान न्यासी।",
        "The incumbent trustees guiding Sahitya Niketan's stewardship, governance, and long-term mission since 1962.",
      ]}
    >
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-3">
        {CURRENT_TRUSTEES.map((person) => (
          <PeoplePortraitCard
            key={person.id}
            person={person}
            portraitBg="bg-[#EFE7DA] dark:bg-[#27191E]"
            monogramClass="text-[#6E1220] dark:text-[#E5B869]"
          />
        ))}
      </div>
    </PeoplePageShell>
  );
}
