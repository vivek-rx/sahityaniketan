import { COMMITTEE_MEMBERS, type CommitteeMember } from "@/lib/committee";

/** Trilingual string tuple: [marathi, hindi, english] */
export type L3 = [string, string, string];

export type PeopleGroupSlug =
  | "trustees"
  | "committee"
  | "founding-trustees"
  | "founders"
  | "early-teachers";

export interface PersonEntry {
  id: string;
  name: string;
  nameEn: string;
  role: L3;
  bio?: L3;
  highlights?: L3[];
  photoSlug?: string;
}

export const CURRENT_TRUSTEES: PersonEntry[] = [
  {
    id: "cur-1",
    name: "श्री. शरद पांडुरंग हेब्बळकर",
    nameEn: "Shri Sharad Pandurang Hebbalkar",
    role: ["विद्यमान विश्वस्त", "वर्तमान न्यासी", "Incumbent Trustee"],
  },
  {
    id: "cur-2",
    name: "श्री. रामचंद्र नरसदासजी झांवर",
    nameEn: "Shri Ramchandra Narsingdasji Zanwar",
    role: ["विद्यमान विश्वस्त", "वर्तमान न्यासी", "Incumbent Trustee"],
  },
  {
    id: "cur-3",
    name: "सौ. शरयु शरदराव हेब्बळकर",
    nameEn: "Mrs. Sharayu Sharadrao Hebbalkar",
    role: ["विद्यमान विश्वस्त", "वर्तमान न्यासी", "Incumbent Trustee"],
  },
];

export const EXECUTIVE_OFFICE_BEARERS: PersonEntry[] = COMMITTEE_MEMBERS.slice(0, 5).map(
  (m: CommitteeMember) => ({
    id: `com-${m.slug}`,
    name: m.name,
    nameEn: m.nameEn,
    role: [m.role, m.roleHi, m.roleEn],
    photoSlug: m.slug,
  })
);

export const EXECUTIVE_MEMBERS: PersonEntry[] = COMMITTEE_MEMBERS.slice(5).map(
  (m: CommitteeMember) => ({
    id: `com-${m.slug}`,
    name: m.name,
    nameEn: m.nameEn,
    role: [m.role, m.roleHi, m.roleEn],
    photoSlug: m.slug,
  })
);

export const FOUNDING_TRUSTEES_1962: PersonEntry[] = [
  {
    id: "t62-1",
    name: "श्री. एकनाथ माधवराव कुलकर्णी",
    nameEn: "Shri Eknath Madhavrao Kulkarni",
    role: ["संस्थापक विश्वस्त (१९६२)", "संस्थापक न्यासी (१९६२)", "Founding Trustee (1962)"],
    bio: [
      "सोसायटीज रजिस्ट्रेशन ॲक्ट १८६० अंतर्गत नोंदणी (BHR/3/1962) प्रक्रियेचे मुख्य सूत्रधार. ग्रंथालयाची सनद, लोकशाही नियमावली आणि शासकीय मान्यता मिळवून देण्यात निर्णायक योगदान.",
      "सोसाइटीज पंजीकरण अधिनियम १८६० के तहत पंजीकरण (BHR/3/1962) प्रक्रिया के मुख्य सूत्रधार। पुस्तकालय की संविधि, लोकतांत्रिक नियमावली और सरकारी मान्यता दिलाने में निर्णायक योगदान।",
      "Key architect of the registration under the Societies Registration Act 1860 (BHR/3/1962). Instrumental in securing the library's charter, democratic bye-laws, and government recognition.",
    ],
    highlights: [
      ["नोंदणी क्र. BHR/3/1962", "पंजीकरण क्र. BHR/3/1962", "Reg. No. BHR/3/1962"],
      ["संस्थात्मक नियमावली", "संस्थागत नियमावली", "Institutional Charter"],
      ["लोकशाही प्रशासन", "लोकतांत्रिक प्रशासन", "Democratic Governance"],
    ],
  },
  {
    id: "t62-2",
    name: "श्री. भगवानदासजी सालीग्रामजी लोहिया",
    nameEn: "Shri Bhagwandasji Saligramji Lohia",
    role: ["संस्थापक विश्वस्त (१९६२)", "संस्थापक न्यासी (१९६२)", "Founding Trustee (1962)"],
    bio: [
      "अंबाजोगाईतील प्रख्यात दानशूर व्यक्तिमत्त्व. ग्रंथालयाला आर्थिक स्थैर्य मिळवून देण्यासाठी, भाजी मंडईतील प्लॉट क्र. १२७ मिळविण्यासाठी आणि लोकसहभागातून निधी संकलनासाठी मोलाचे मार्गदर्शन.",
      "अंबाजोगाई के प्रसिद्ध दानी व्यक्तित्व। पुस्तकालय को आर्थिक स्थिरता दिलाने, भाजी मंडई के प्लॉट क्र. १२७ हासिल करने और जनसहभाग से निधि संकलन के लिए मूल्यवान मार्गदर्शन।",
      "A renowned philanthropist of Ambajogai. Provided invaluable guidance for financial stability, securing Plot No. 127 at the vegetable market, and community-driven fundraising.",
    ],
    highlights: [
      ["आर्थिक स्थैर्य", "आर्थिक स्थिरता", "Financial Stability"],
      ["वास्तू उभारणी", "भवन निर्माण", "Building Construction"],
      ["दानशूर नेतृत्व", "दानशील नेतृत्व", "Philanthropic Leadership"],
    ],
  },
  {
    id: "t62-3",
    name: "श्री. चंद्रगुप्त बिहारीलाल गुप्त",
    nameEn: "Shri Chandragupta Biharilal Gupta",
    role: ["संस्थापक विश्वस्त (१९६२)", "संस्थापक न्यासी (१९६२)", "Founding Trustee (1962)"],
    bio: [
      "स्वातंत्र्यलढ्यातील अग्रणी कार्यकर्ते व राष्ट्रभाषा हिंदी प्रचार सभा, हैदराबादचे मार्गदर्शक. ग्रंथालयातील संदर्भ ग्रंथ दालन आणि युवक वाचक चळवळ समृद्ध करण्यात आयुष्यभर योगदान.",
      "स्वतंत्रता आंदोलन के अग्रणी कार्यकर्ता एवं राष्ट्रभाषा हिंदी प्रचार सभा, हैदराबाद के मार्गदर्शक। पुस्तकालय के संदर्भ ग्रंथ विभाग और युवा पाठक आंदोलन को समृद्ध करने में जीवनभर योगदान।",
      "Eminent freedom fighter and guide of the Hindi Prachar Sabha, Hyderabad. Dedicated a lifetime to enriching the reference wing and the young readers' movement.",
    ],
    highlights: [
      ["राष्ट्रभाषा प्रसार", "राष्ट्रभाषा प्रचार", "National-Language Advocacy"],
      ["स्वातंत्र्यलढा वारसा", "स्वतंत्रता आंदोलन विरासत", "Freedom-Struggle Legacy"],
      ["ग्रंथ संग्रह", "ग्रंथ संग्रहण", "Book Collection"],
    ],
  },
];

export const FOUNDERS_1945: PersonEntry[] = [
  {
    id: "f45-1",
    name: "श्री. गोविंदलाल जाजू",
    nameEn: "Shri Govindlal Jaju",
    role: ["संस्थापक अग्रणी (१९४५)", "संस्थापक अग्रणी (१९४५)", "Founding Pioneer (1945)"],
  },
  {
    id: "f45-2",
    name: "श्री. विश्वराव जाधव",
    nameEn: "Shri Vishwarao Jadhav",
    role: ["संस्थापक सदस्य (१९४५)", "संस्थापक सदस्य (१९४५)", "Founding Member (1945)"],
  },
  {
    id: "f45-3",
    name: "श्री. रामचंद्रजी क्षीरसागर",
    nameEn: "Shri Ramchandraji Kshirsagar",
    role: ["संस्थापक सदस्य (१९४५)", "संस्थापक सदस्य (१९४५)", "Founding Member (1945)"],
  },
  {
    id: "f45-4",
    name: "श्री. विपत वहमवार",
    nameEn: "Shri Vipat Wahamwar",
    role: ["संस्थापक सदस्य (१९४५)", "संस्थापक सदस्य (१९४५)", "Founding Member (1945)"],
  },
  {
    id: "f45-5",
    name: "श्री. चंद्रगुप्त आर्य",
    nameEn: "Shri Chandragupta Arya",
    role: ["संस्थापक सदस्य (१९४५)", "संस्थापक सदस्य (१९४५)", "Founding Member (1945)"],
  },
  {
    id: "f45-6",
    name: "श्री. के. बी. पाटील",
    nameEn: "Shri K. B. Patil",
    role: ["संस्थापक सदस्य (१९४५)", "संस्थापक सदस्य (१९४५)", "Founding Member (1945)"],
  },
  {
    id: "f45-7",
    name: "श्री. प्र. गो. रामदासी",
    nameEn: "Shri P. G. Ramdasi",
    role: [
      "संस्थापक सदस्य व शिक्षक (१९४५)",
      "संस्थापक सदस्य एवं शिक्षक (१९४५)",
      "Founding Member & Teacher (1945)",
    ],
  },
];

export const EARLY_TEACHERS: PersonEntry[] = [
  {
    id: "t-1",
    name: "प्र. गो. भावठाणकर",
    nameEn: "P. G. Bhavthankar",
    role: ["समर्पित शिक्षक व मार्गदर्शक", "समर्पित शिक्षक एवं मार्गदर्शक", "Devoted Teacher (1945–55)"],
  },
  {
    id: "t-2",
    name: "ज्ञा. लु. खोपुसकर",
    nameEn: "Dnya. Lu. Khopuskar",
    role: ["राष्ट्रभाषा वर्ग शिक्षक", "राष्ट्रभाषा वर्ग शिक्षक", "Language Teacher (1945–55)"],
  },
  {
    id: "t-3",
    name: "विनायकराव जानवळकर",
    nameEn: "Vinayakrao Janwalkar",
    role: ["वाचनालय मार्गदर्शक", "वाचनालय मार्गदर्शक", "Reading-Room Guide (1945–55)"],
  },
  {
    id: "t-4",
    name: "प्र. गो. रामदासी",
    nameEn: "P. G. Ramdasi",
    role: ["संस्थापक शिक्षक व ग्रंथसेवक", "संस्थापक शिक्षक एवं ग्रंथसेवक", "Founding Teacher (1945–55)"],
  },
];

export interface PersonRecordWithGroup extends PersonEntry {
  slug: string;
  groupSlug: PeopleGroupSlug;
  groupHref: string;
  groupLabel: L3;
  termLabel?: L3;
}

function slugFromEntry(entry: PersonEntry): string {
  return entry.photoSlug || entry.id;
}

export function getAllPeopleRecords(): PersonRecordWithGroup[] {
  const wrap = (
    list: PersonEntry[],
    groupSlug: PeopleGroupSlug,
    groupHref: string,
    groupLabel: L3,
    termLabel?: L3
  ): PersonRecordWithGroup[] =>
    list.map((p) => ({
      ...p,
      slug: slugFromEntry(p),
      groupSlug,
      groupHref,
      groupLabel,
      termLabel,
    }));

  return [
    ...wrap(
      CURRENT_TRUSTEES,
      "trustees",
      "/trustees",
      ["विद्यमान विश्वस्त मंडळ", "वर्तमान न्यासी मंडल", "Current Board of Trustees"],
      ["नोंदणी क्र. BHR/3/1962", "पंजीकरण क्र. BHR/3/1962", "Reg. No. BHR/3/1962"]
    ),
    ...wrap(
      EXECUTIVE_OFFICE_BEARERS,
      "committee",
      "/committee",
      ["कार्यकारिणी मंडळ", "कार्यकारिणी मंडल", "Executive Committee"],
      ["कार्यकाल २०२३-२४ ते २०२८-२९", "कार्यकाल २०२३-२४ से २०२८-२९", "Term 2023–24 to 2028–29"]
    ),
    ...wrap(
      EXECUTIVE_MEMBERS,
      "committee",
      "/committee",
      ["कार्यकारिणी मंडळ", "कार्यकारिणी मंडल", "Executive Committee"],
      ["कार्यकाल २०२३-२४ ते २०२८-२९", "कार्यकाल २०२३-२४ से २०२८-२९", "Term 2023–24 to 2028–29"]
    ),
    ...wrap(
      FOUNDING_TRUSTEES_1962,
      "founding-trustees",
      "/founding-trustees",
      ["पहिले विश्वस्त मंडळ (१९६२)", "प्रथम न्यासी मंडल (१९६२)", "First Board of Trustees (1962)"],
      ["स्थापना नोंदणी १९६२", "स्थापना पंजीकरण १९६२", "Registered 1962"]
    ),
    ...wrap(
      FOUNDERS_1945,
      "founders",
      "/founders",
      ["१९४५ चे संस्थापक", "१९४५ के संस्थापक", "1945 Founding Pioneers"],
      ["स्थापना: १ ऑगस्ट १९४५", "स्थापना: १ अगस्त १९४५", "Founded 1 August 1945"]
    ),
    ...wrap(
      EARLY_TEACHERS,
      "early-teachers",
      "/early-teachers",
      ["प्रारंभीचे समर्पित शिक्षक", "प्रारंभिक समर्पित शिक्षक", "Early Devoted Teachers"],
      ["सेवा काळ: १९४५ ते १९५५", "सेवा काल: १९४५ से १९५५", "Service: 1945–1955"]
    ),
  ];
}

export function getPersonBySlug(slug: string): PersonRecordWithGroup | null {
  return getAllPeopleRecords().find((p) => p.slug === slug) ?? null;
}

export function getPersonHref(person: PersonEntry): string {
  return `/people/${encodeURIComponent(slugFromEntry(person))}`;
}

export const PEOPLE_PAGES: {
  slug: PeopleGroupSlug;
  href: string;
  label: L3;
}[] = [
  {
    slug: "trustees",
    href: "/trustees",
    label: ["विद्यमान विश्वस्त मंडळ", "वर्तमान न्यासी मंडल", "Current Trustees"],
  },
  {
    slug: "committee",
    href: "/committee",
    label: ["कार्यकारिणी मंडळ", "कार्यकारिणी मंडल", "Executive Committee"],
  },
  {
    slug: "founding-trustees",
    href: "/founding-trustees",
    label: ["पहिले विश्वस्त (१९६२)", "प्रथम न्यासी (१९६२)", "1962 Founding Trustees"],
  },
  {
    slug: "founders",
    href: "/founders",
    label: ["१९४५ चे संस्थापक", "१९४५ के संस्थापक", "1945 Founding Pioneers"],
  },
  {
    slug: "early-teachers",
    href: "/early-teachers",
    label: ["प्रारंभीचे शिक्षक", "प्रारंभिक शिक्षक", "Early Teachers (1945–55)"],
  },
];
