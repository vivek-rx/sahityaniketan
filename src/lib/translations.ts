import mrJson from "../locales/mr/translation.json";
import hiJson from "../locales/hi/translation.json";
import enJson from "../locales/en/translation.json";

export type Language = "mr" | "hi" | "en";

export interface Translations {
  // Common & Header
  skipToContent: string;
  contactUs: string;
  deptTitle: string;
  deptSubtitle: string;
  govPartner: string;
  libraryTitle: string;
  librarySub: string;
  locationTag: string;
  searchPlaceholder: string;
  mobileApp: string;
  androidIos: string;
  exploreLibrary: string;
  membership: string;

  // Nav items
  navHome: string;
  navAbout: string;
  navCatalogue: string;
  navLibrary: string;
  navEvents: string;
  navGallery: string;
  navNews: string;
  navContact: string;

  // Hero Section
  initiativeBadge: string;
  heroHeadline: string;
  heroHeadlineHighlight: string;
  heroDescription: string;
  heroSearchBtn: string;
  quickFiltersLabel: string;
  statBooks: string;
  statBooksLabel: string;
  statManuscripts: string;
  statManuscriptsLabel: string;
  statYears: string;
  statYearsLabel: string;

  // Age Groups
  ageGroupTitle: string;
  ageGroupSubtitle: string;
  ageGroupPrimary: string;
  ageGroupPrimaryDesc: string;
  ageGroupMiddle: string;
  ageGroupMiddleDesc: string;
  ageGroupSecondary: string;
  ageGroupSecondaryDesc: string;
  ageGroupSenior: string;
  ageGroupSeniorDesc: string;

  // Curator / Human Touch
  curatorTitle: string;
  curatorRole: string;
  curatorQuote: string;
  curatorName: string;
  curatorCity: string;
  archivalBadge: string;
  readNote: string;

  // Featured Books Shelf
  shelfTitle: string;
  shelfSubtitle: string;
  tabAll: string;
  tabMarathi: string;
  tabHindi: string;
  tabSanskrit: string;
  tabHeritage: string;
  viewAllCatalogue: string;
  readOnlineBtn: string;
  borrowPhysical: string;

  // About Section
  aboutTitle: string;
  aboutSubtitle: string;
  aboutStory: string;
  aboutPillars: {
    vision: string;
    visionDesc: string;
    mission: string;
    missionDesc: string;
    heritage: string;
    heritageDesc: string;
  };

  // Footer
  footerAbout: string;
  footerAboutText: string;
  footerAddress: string;
  footerAddressText: string;
  footerPhone: string;
  footerEmail: string;
  footerHours: string;
  footerHoursText: string;
  footerRights: string;
  footerGovtNote: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  mr: mrJson,
  hi: hiJson,
  en: enJson,
};

// NFC normalization helper for dynamic/pasted strings
export function normalizeString(str: string): string {
  return str.normalize("NFC");
}