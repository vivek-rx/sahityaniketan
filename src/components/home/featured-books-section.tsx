"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { Framer3DBook } from "@/components/ui/framer-3d-book";
import { authorEnFor, titleEnFor } from "@/lib/book-titles";

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function toAsciiDigits(value: string): string {
  return value.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)));
}

function toDevanagariDigits(value: string | number): string {
  return toAsciiDigits(String(value)).replace(/\d/g, (d) => DEVANAGARI_DIGITS[Number(d)]);
}

const TITLE_HI: Record<string, string> = {
  "मृत्युंजय": "मृत्युंजय",
  "श्यामची आई": "श्याम की माँ",
  "ययाति": "ययाति",
  "छावा": "छावा",
  "श्रीमान योगी": "श्रीमान योगी",
  "स्वामी": "स्वामी",
  "पानिपत": "पानीपत",
  "बटाट्याची चाळ": "बटाट्याची चाल",
  "व्यक्ती आणि वल्ली": "व्यक्ति और वल्ली",
  "नटसम्राट": "नटसम्राट",
  "कोसला": "कोसला",
  "फकिरा": "फकीरा",
  "विशाखा": "विशाखा",
  "बलुतं": "बलुत",
  "उचल्या": "उचल्या",
  "झाडाझडती": "झाडाझडती",
  "विवेकसिंधु": "विवेकसिंधु",
  "गीतार्णव व पसोडी": "गीतार्णव और पसोडी",
  "अंबाजोगाई दर्शन व सांस्कृतिक वारसा": "अंबाजोगाई दर्शन एवं सांस्कृतिक विरासत",
  "मराठवाडा मुक्ती संग्राम इतिहास": "मराठवाड़ा मुक्ति संग्राम इतिहास",
  "आधुनिक भारताचा इतिहास": "आधुनिक भारत का इतिहास",
  "महाराष्ट्राचा समग्र भूगोल": "महाराष्ट्र का समग्र भूगोल",
  "भारतीय राज्यघटना व राजकारण": "भारतीय संविधान एवं राजव्यवस्था",
  "गोदान": "गोदान",
  "गबन": "गबन",
  "मेघदूतम्": "मेघदूतम्",
  "अभिज्ञानशाकुन्तलम्": "अभिज्ञानशाकुन्तलम्",
};

const AUTHOR_HI: Record<string, string> = {
  "रणजित देसाई": "रणजीत देसाई",
  "साने गुरुजी (पांडुरंग सदाशिव साने)": "साने गुरुजी (पांडुरंग सदाशिव साने)",
  "बिपीन चंद्र व ग्रोव्हर": "बिपिन चंद्र एवं ग्रोवर",
  "अण्णाभाऊ साठे": "अण्णा भाऊ साठे",
};

interface HeritageBook {
  id: string;
  title: string;
  titleMarathi: string;
  titleHindi?: string;
  author: string;
  authorMarathi: string;
  authorHindi?: string;
  coverImage: string;
  categoryKey: "recent" | "marathi" | "hindi" | "sanskrit" | "heritage";
  languageLabel: string;
  languageLabelEn?: string;
  languageLabelHi?: string;
  year: string;
  yearEn?: string;
  yearHi?: string;
  callNumber: string;
  shelf: string;
  shelfEn?: string;
  shelfHi?: string;
  publisher: string;
  description: string;
  descriptionMarathi: string;
  descriptionHindi?: string;
  isRecent?: boolean;
  isRare?: boolean;
}

export function getBookTitle(book: HeritageBook, lang: string): string {
  if (lang === "en") return book.title || titleEnFor(book.titleMarathi) || book.titleMarathi;
  if (lang === "hi") return book.titleHindi || TITLE_HI[book.titleMarathi] || book.titleMarathi || book.title;
  return book.titleMarathi || book.title;
}

export function getBookAuthor(book: HeritageBook, lang: string): string {
  if (lang === "en") return book.author || authorEnFor(book.authorMarathi) || book.authorMarathi;
  if (lang === "hi") return book.authorHindi || AUTHOR_HI[book.authorMarathi] || book.authorMarathi || book.author;
  return book.authorMarathi || book.author;
}

export function getBookDescription(book: HeritageBook, lang: string): string {
  if (lang === "en") return book.description || book.descriptionMarathi;
  if (lang === "hi") return book.descriptionHindi || book.descriptionMarathi || book.description;
  return book.descriptionMarathi || book.description;
}

export function getBookShelf(book: HeritageBook, lang: string): string {
  if (lang === "en") return book.shelfEn || book.shelf;
  if (lang === "hi") return book.shelfHi || book.shelf;
  return book.shelf;
}

export function getBookLanguageLabel(book: HeritageBook, lang: string): string {
  if (lang === "en") return book.languageLabelEn || book.languageLabel;
  if (lang === "hi") return book.languageLabelHi || book.languageLabel;
  return book.languageLabel;
}

/**
 * Fallback cards are static showcase entries with short ids (b4, b12, ...).
 * Map the ones that exist in the live catalogue to their real record ids, and
 * send the remaining showcase-only entries to a catalogue search instead of a
 * dead /catalogue/<id> route.
 */
const FALLBACK_BOOK_IDS: Record<string, string> = {
  b4: "79c62757-90a3-4d09-be56-a23afe19ea3e",
  b5: "0e8c014a-9d97-43b8-9a6e-3f5fde2832d2",
  b7: "02c10b06-d692-4b92-9cb9-c1d313c98c95",
  b8: "53a58a09-8ff4-4dd7-a3c6-7924585ae10d",
  b10: "a1c61474-57e8-4295-a09e-e6e92f50d359",
  b11: "a65ef043-7c7b-4085-a3ff-51efb32626e0",
  b12: "7db13ffb-3ac1-4ea5-a181-ee0810109be1",
  b14: "9297dd7f-9c80-4fe8-852f-61933a1cc044",
  b15: "e3d64685-39ca-479c-b4be-d6077eba9922",
  b17: "477c07cc-22da-42ff-9bc7-bf76b73c5aa2",
  b18: "176925ea-825a-47c6-8802-d7877d2f38f1",
  b19: "8608d1ba-f1e3-4a9b-913b-9996d2efb18a",
  b24: "383b2589-e8d0-4c2f-88b3-7574ce187126",
  b27: "969fe7f6-3261-44e6-a41f-af141109b259",
};

export function getBookHref(
  book: Pick<HeritageBook, "id" | "title" | "titleMarathi">
): string {
  const mapped = FALLBACK_BOOK_IDS[book.id];
  if (mapped) return `/catalogue/${mapped}`;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(book.id)) return `/catalogue/${book.id}`;
  return `/catalogue?q=${encodeURIComponent(book.titleMarathi || book.title)}`;
}

export function getBookYear(book: HeritageBook, lang: string): string {
  const raw = lang === "en" ? book.yearEn || book.year : lang === "hi" ? book.yearHi || book.year : book.year;
  if (!raw || raw === "—") return raw;
  return lang === "en" ? toAsciiDigits(raw) : toDevanagariDigits(raw);
}

const POPULAR_TITLE_ORDER = [
  "मृत्युंजय",
  "श्यामची आई",
  "ययाति",
  "छावा",
  "श्रीमान योगी",
  "स्वामी",
  "पानिपत",
  "बटाट्याची चाळ",
  "व्यक्ती आणि वल्ली",
  "नटसम्राट",
  "कोसला",
  "फकिरा",
  "विशाखा",
  "बलुतं",
  "उचल्या",
  "झाडाझडती",
];

function popularityRank(title: string): number {
  const idx = POPULAR_TITLE_ORDER.findIndex((t) => title.includes(t));
  return idx === -1 ? POPULAR_TITLE_ORDER.length : idx;
}

function isRealCover(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith("/api/covers/")) return false;
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/images/covers/") ||
    trimmed.startsWith("/images/real/")
  );
}

const INITIAL_BOOKS: HeritageBook[] = [
  {
    id: "477c07cc-22da-42ff-9bc7-bf76b73c5aa2",
    title: "Mrityunjay",
    titleMarathi: "मृत्युंजय",
    titleHindi: "मृत्युंजय",
    author: "Shivaji Sawant",
    authorMarathi: "शिवाजी सावंत",
    authorHindi: "शिवाजी सावंत",
    coverImage: "/images/covers/mrityunjay.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९६७",
    yearEn: "1967",
    yearHi: "१९६७",
    callNumber: "891.463 SAW",
    shelf: "कप्पा क्र. म-०४",
    publisher: "कॉन्टिनेन्टल प्रकाशन",
    description: "A timeless masterpiece delving into the inner life and valour of Karna.",
    descriptionMarathi: "महाभारतातील दानवीर कर्णाच्या जीवनावरील अजरामर मराठी महाकादंबरी.",
    descriptionHindi: "महाभारत के महानायक कर्ण की जीवनगाथा पर आधारित कालजयी उपन्यास।",
  },
  {
    id: "176925ea-825a-47c6-8802-d7877d2f38f1",
    title: "Shyamchi Aai",
    titleMarathi: "श्यामची आई",
    titleHindi: "श्याम की माँ (श्यामची आई)",
    author: "Sane Guruji",
    authorMarathi: "साने गुरुजी",
    authorHindi: "साने गुरुजी",
    coverImage: "/images/covers/shyamchi-aai.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९३५",
    yearEn: "1935",
    yearHi: "१९३५",
    callNumber: "891.463 SAN",
    shelf: "कप्पा क्र. म-०१",
    publisher: "साधना प्रकाशन",
    description: "A touching classic of maternal love and moral values cherished across generations.",
    descriptionMarathi: "मातृप्रेमाचे अजरामर स्तोत्र आणि भारतीय संस्कारांची पायाभरणी करणारी महान कादंबरी.",
    descriptionHindi: "मातृप्रेम एवं उदात्त मानवीय संस्कारों का अमर महाकाव्य।",
  },
  {
    id: "53a58a09-8ff4-4dd7-a3c6-7924585ae10d",
    title: "Yayati",
    titleMarathi: "ययाति",
    titleHindi: "ययाति",
    author: "V. S. Khandekar",
    authorMarathi: "वि. स. खांडेकर",
    authorHindi: "वि. स. खांडेकर",
    coverImage: "/images/covers/yayati.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९५९",
    yearEn: "1959",
    yearHi: "१९५९",
    callNumber: "891.463 KHA",
    shelf: "कप्पा क्र. म-०२",
    publisher: "देशमुख आणि कंपनी",
    description: "First Jnanpith Award winner in Marathi, exploring human desire and renunciation.",
    descriptionMarathi: "मराठीतील पहिल्या ज्ञानपीठ पुरस्काराने सन्मानित अजरामर कादंबरी.",
    descriptionHindi: "मराठी का प्रथम ज्ञानपीठ पुरस्कार प्राप्त कालजयी उपन्यास।",
  },
  {
    id: "3ed69831-0a21-4c5f-b6e4-b426224df468",
    title: "Chhava",
    titleMarathi: "छावा",
    titleHindi: "छावा",
    author: "Shivaji Sawant",
    authorMarathi: "शिवाजी सावंत",
    authorHindi: "शिवाजी सावंत",
    coverImage: "/images/covers/chhava.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९७९",
    yearEn: "1979",
    yearHi: "१९७९",
    callNumber: "891.463 SAW",
    shelf: "कप्पा क्र. म-०५",
    publisher: "कॉन्टिनेन्टल प्रकाशन",
    description: "A powerful historical novel on the courage and sacrifice of Chhatrapati Sambhaji Maharaj.",
    descriptionMarathi: "छत्रपती संभाजी महाराज यांच्या धगधगत्या शौर्याची व बलिदानाची महागाथा.",
    descriptionHindi: "छत्रपति संभाजी महाराज के शौर्य और बलिदान की महागाथा।",
  },
  {
    id: "b3b78a47-65f8-4c6c-8643-9ae6d4d76b13",
    title: "Shriman Yogi",
    titleMarathi: "श्रीमान योगी",
    titleHindi: "श्रीमान योगी",
    author: "Ranjit Desai",
    authorMarathi: "रणजित देसाई",
    authorHindi: "रणजीत देसाई",
    coverImage: "/images/covers/shriman-yogi.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९६८",
    yearEn: "1968",
    yearHi: "१९६८",
    callNumber: "891.463 DES",
    shelf: "कप्पा क्र. म-०७",
    publisher: "मेहता पब्लिशिंग हाऊस",
    description: "The monumental biographical novel chronicling the life of Chhatrapati Shivaji Maharaj.",
    descriptionMarathi: "छत्रपती शिवाजी महाराज यांच्या संपूर्ण जीवनावरील महाकादंबरी.",
    descriptionHindi: "छत्रपति शिवाजी महाराज के संपूर्ण जीवन पर आधारित महाउपन्यास।",
  },
  {
    id: "02c10b06-d692-4b92-9cb9-c1d313c98c95",
    title: "Swami",
    titleMarathi: "स्वामी",
    titleHindi: "स्वामी",
    author: "Ranjit Desai",
    authorMarathi: "रणजित देसाई",
    authorHindi: "रणजीत देसाई",
    coverImage: "/images/covers/swami.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९६२",
    yearEn: "1962",
    yearHi: "१९६२",
    callNumber: "891.463 DES",
    shelf: "कप्पा क्र. म-०६",
    publisher: "मेहता पब्लिशिंग हाऊस",
    description: "Sahitya Akademi award-winning historical epic on Madhavrao Peshwa and Ramabai.",
    descriptionMarathi: "थोरले माधवराव पेशवे आणि रमाबाई यांच्या उदात्त जीवनावरील अजरामर मराठी कादंबरी.",
    descriptionHindi: "माधवराव पेशवा एवं रमाबाई के जीवन पर आधारित ऐतिहासिक उपन्यास।",
  },
  {
    id: "9241a137-fc0d-4c96-9759-b9815cc3860a",
    title: "Panipat",
    titleMarathi: "पानिपत",
    titleHindi: "पानीपत",
    author: "Vishwas Patil",
    authorMarathi: "विश्वास पाटील",
    authorHindi: "विश्वास पाटील",
    coverImage: "/images/covers/panipat.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९८८",
    yearEn: "1988",
    yearHi: "१९८८",
    callNumber: "891.463 PAT",
    shelf: "कप्पा क्र. म-०८",
    publisher: "राजहंस प्रकाशन",
    description: "A gripping historical narrative of the Third Battle of Panipat.",
    descriptionMarathi: "पानिपतच्या तिसऱ्या युद्धाचा जिवंत, अंगावर काटा आणणारा ऐतिहासिक पट.",
    descriptionHindi: "पानीपत के तीसरे युद्ध की सजीव ऐतिहासिक गाथा।",
  },
  {
    id: "8608d1ba-f1e3-4a9b-913b-9996d2efb18a",
    title: "Batatyachi Chaal",
    titleMarathi: "बटाट्याची चाळ",
    titleHindi: "बटाट्याची चाळ",
    author: "P. L. Deshpande",
    authorMarathi: "पु. ल. देशपांडे",
    authorHindi: "पु. ल. देशपांडे",
    coverImage: "/images/covers/batatyachi-chal.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९५८",
    yearEn: "1958",
    yearHi: "१९५८",
    callNumber: "891.467 DES",
    shelf: "कप्पा क्र. म-१०",
    publisher: "मौजे प्रकाशन",
    description: "An iconic humorous portrayal of Mumbai chawl life by P. L. Deshpande.",
    descriptionMarathi: "महाराष्ट्राचे लाडके व्यक्तिमत्त्व पु. ल. देशपांडे यांचे अजरामर विनोदी चाळजीवन चित्रण.",
    descriptionHindi: "पु. ल. देशपांडे की कालजयी हास्य रचना।",
  },
  {
    id: "4b996df0-bfd6-4141-aa43-3deb360f7d40",
    title: "Vyakti ani Valli",
    titleMarathi: "व्यक्ती आणि वल्ली",
    titleHindi: "व्यक्ती आणि वल्ली",
    author: "P. L. Deshpande",
    authorMarathi: "पु. ल. देशपांडे",
    authorHindi: "पु. ल. देशपांडे",
    coverImage: "/images/covers/vyakti-ani-valli.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९६६",
    yearEn: "1966",
    yearHi: "१९६६",
    callNumber: "891.467 DES",
    shelf: "कप्पा क्र. म-११",
    publisher: "मौजे प्रकाशन",
    description: "Beloved character sketches of eccentric, unforgettable Maharashtrian personalities.",
    descriptionMarathi: "महाराष्ट्रातील अवलिया व्यक्तिरेखांचे अविस्मरणीय व विनोदी शब्दचित्रण.",
    descriptionHindi: "अविस्मरणीय चरित्रों का लोकप्रिय हास्य-व्यंग्य संग्रह।",
  },
  {
    id: "bbe288f7-32b4-4adf-8332-c576eaa7ee8b",
    title: "Natsamrat",
    titleMarathi: "नटसम्राट",
    titleHindi: "नटसम्राट",
    author: "Kusumagraj",
    authorMarathi: "वि. वा. शिरवाडकर (कुसुमाग्रज)",
    authorHindi: "वि. वा. शिरवाडकर (कुसुमाग्रज)",
    coverImage: "/images/covers/natsamrat.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९७१",
    yearEn: "1971",
    yearHi: "१९७१",
    callNumber: "891.462 KUS",
    shelf: "कप्पा क्र. म-१२",
    publisher: "पॉप्युलर प्रकाशन",
    description: "The towering tragedy of Marathi theatre centered on Appasaheb Belwalkar.",
    descriptionMarathi: "मराठी रंगभूमीवरील सर्वोच्च शोकांतिका — आप्पासाहेब बेलवलकरांची महागाथा.",
    descriptionHindi: "मराठी रंगमंच की सर्वोच्च त्रासदी।",
  },
  {
    id: "aa5f7bb0-ab9e-4a2b-90b5-6fe3817b5310",
    title: "Kosala",
    titleMarathi: "कोसला",
    titleHindi: "कोसला",
    author: "Bhalchandra Nemade",
    authorMarathi: "भालचंद्र नेमाडे",
    authorHindi: "भालचंद्र नेमाडे",
    coverImage: "/images/covers/kosala.jpg",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९६३",
    yearEn: "1963",
    yearHi: "१९६३",
    callNumber: "891.463 NEM",
    shelf: "कप्पा क्र. म-०३",
    publisher: "पॉप्युलर प्रकाशन",
    description: "Landmark existential novel by Jnanpith laureate Bhalchandra Nemade.",
    descriptionMarathi: "मराठी कादंबरी विश्वात युगप्रवर्तक ठरलेली ज्ञानपीठ विजेत्या नेमाड्यांची कादंबरी.",
    descriptionHindi: "ज्ञानपीठ विजेता भालचंद्र नेमाडे का युगप्रवर्तक उपन्यास।",
  },
  {
    id: "7d9e1068-c7c8-4703-a992-46402e95141c",
    title: "Fakira",
    titleMarathi: "फकिरा",
    titleHindi: "फकिरा",
    author: "Annabhau Sathe",
    authorMarathi: "अण्णाभाऊ साठे",
    authorHindi: "अण्णाभाऊ साठे",
    coverImage: "/images/covers/fakira.png",
    categoryKey: "marathi",
    languageLabel: "मराठी",
    languageLabelEn: "Marathi",
    languageLabelHi: "मराठी",
    year: "१९५९",
    yearEn: "1959",
    yearHi: "१९५९",
    callNumber: "891.463 SAT",
    shelf: "कप्पा क्र. म-१४",
    publisher: "सुरेश एजन्सी",
    description: "A fierce chronicle of the folk hero Fakira fighting famine and oppression.",
    descriptionMarathi: "दुष्काळात गरिबांचे रक्षण करणाऱ्या लोकनायक फकिरा मांग यांच्या संघर्षाची गौरवगाथा.",
    descriptionHindi: "लोकनायक फकिरा के संघर्ष की गौरवगाथा।",
  },
];

type ApiBookRecord = {
  id?: string;
  title?: string;
  titleMarathi?: string;
  titleEn?: string;
  title_marathi?: string;
  title_hindi?: string;
  author?: string;
  authorMarathi?: string;
  authorEn?: string;
  author_marathi?: string;
  author_hindi?: string;
  coverImage?: string;
  cover_url?: string;
  language?: string;
  publication_year?: string | number;
  year?: string | number;
  category?: string;
  is_featured?: boolean;
  isbn?: string;
  callNumber?: string;
  shelf_number?: string | number;
  shelf?: string;
  publisher?: string;
  description?: string;
  descriptionMarathi?: string;
};

export function FeaturedBooksSection() {
  const { language } = useLanguage();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"popular" | "new" | "rare">("popular");
  const [booksList, setBooksList] = useState<HeritageBook[]>(INITIAL_BOOKS);
  const [query, setQuery] = useState("");

  useEffect(() => {
    async function fetchDynamicBooks() {
      try {
        const res = await fetch("/api/books?limit=50");
        if (!res.ok) return;
        const data = await res.json();
        const sourceList: ApiBookRecord[] = Array.isArray(data.books) ? data.books : [];
        if (sourceList.length === 0) return;

        const mapped: HeritageBook[] = sourceList.map((b, idx) => {
          const lang = (b.language || "").toLowerCase();
          const rawTitleMr = (b.titleMarathi || b.title_marathi || b.title || "").trim();
          const rawAuthorMr = (b.authorMarathi || b.author_marathi || b.author || "").trim();
          const resolvedTitleEn = (b.titleEn || titleEnFor(rawTitleMr) || b.title || rawTitleMr).trim();
          const resolvedAuthorEn = (b.authorEn || authorEnFor(rawAuthorMr) || b.author || rawAuthorMr).trim();
          const resolvedTitleHi = (b.title_hindi || TITLE_HI[rawTitleMr] || rawTitleMr).trim();
          const resolvedAuthorHi = (b.author_hindi || AUTHOR_HI[rawAuthorMr] || rawAuthorMr).trim();
          const rawYear = b.publication_year ?? b.year;
          const yearAscii = rawYear ? toAsciiDigits(String(rawYear)) : "—";
          const yearDeva = rawYear ? toDevanagariDigits(rawYear) : "—";
          const pubYear = parseInt(yearAscii, 10);

          let catKey: HeritageBook["categoryKey"] = "marathi";
          const isRecentBook = pubYear >= 2020 || Boolean(b.category?.includes("नवे"));
          const isRareBook =
            Boolean(b.is_featured) ||
            (pubYear > 0 && pubYear < 1975) ||
            Boolean(b.category?.includes("इतिहास")) ||
            Boolean(b.category?.includes("संतसाहित्य")) ||
            Boolean(b.category?.includes("संशोधन"));
          if (lang.includes("hindi") || lang === "hi") catKey = "hindi";
          else if (lang.includes("sanskrit") || lang === "sa" || b.category?.includes("संस्कृत")) catKey = "sanskrit";
          else if (isRareBook) catKey = "heritage";
          else if (isRecentBook) catKey = "recent";
          return {
            id: b.id || `book-${idx}`,
            title: resolvedTitleEn,
            titleMarathi: rawTitleMr,
            titleHindi: resolvedTitleHi,
            author: resolvedAuthorEn,
            authorMarathi: rawAuthorMr,
            authorHindi: resolvedAuthorHi,
            coverImage: b.coverImage || b.cover_url || "",
            categoryKey: catKey,
            languageLabel: b.language === "hi" ? "हिन्दी" : b.language === "sa" ? "संस्कृत" : "मराठी",
            languageLabelEn: b.language === "hi" ? "Hindi" : b.language === "sa" ? "Sanskrit" : "Marathi",
            languageLabelHi: b.language === "hi" ? "हिन्दी" : b.language === "sa" ? "संस्कृत" : "मराठी",
            year: yearDeva,
            yearEn: yearAscii,
            yearHi: yearDeva,
            callNumber: b.isbn || b.callNumber || "891.463",
            shelf: b.shelf_number ? `कप्पा क्र. ${b.shelf_number}` : b.shelf || "मुख्य वाचन कक्ष",
            publisher: b.publisher || b.category || "साहित्य निकेतन ग्रंथालय",
            description: b.description || `${resolvedTitleEn} — ${resolvedAuthorEn}`,
            descriptionMarathi: b.descriptionMarathi || b.description || `${rawTitleMr} — ${rawAuthorMr}`,
            isRecent: isRecentBook,
            isRare: isRareBook,
          };
        });

        // Show live DB books with real covers first, ranked by Marathi popularity.
        mapped.sort((a, b) => {
          const coverDiff = Number(isRealCover(b.coverImage)) - Number(isRealCover(a.coverImage));
          if (coverDiff !== 0) return coverDiff;
          return popularityRank(a.titleMarathi || a.title) - popularityRank(b.titleMarathi || b.title);
        });

        setBooksList(mapped);
      } catch {
        /* keep popular curated Marathi fallback */
      }
    }
    fetchDynamicBooks();
  }, []);

  const tabs = [
    { id: "popular" as const, label: language === "mr" ? "लोकप्रिय" : language === "hi" ? "लोकप्रिय" : "Popular" },
    { id: "new" as const, label: language === "mr" ? "नवीन" : language === "hi" ? "नई" : "New" },
    { id: "rare" as const, label: language === "mr" ? "दुर्मीळ" : language === "hi" ? "दुर्लभ" : "Rare" },
  ];

  const q = query.trim().toLowerCase();
  const yearNumber = (book: HeritageBook) => {
    const raw = toAsciiDigits(`${book.yearEn || book.year || ""}`).replace(/[^0-9]/g, "");
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : 0;
  };

  const searchable = booksList.filter((book) => {
    if (!q) return true;
    const hay = `${getBookTitle(book, language)} ${getBookTitle(book, "mr")} ${book.title} ${getBookAuthor(book, language)} ${book.author} ${getBookYear(book, language)} ${book.publisher}`.toLowerCase();
    return hay.includes(q);
  });

  const filtered = [...searchable];
  if (!q) {
    if (activeTab === "new") {
      filtered.sort((a, b) => yearNumber(b) - yearNumber(a));
    } else if (activeTab === "rare") {
      filtered.sort((a, b) => {
        const ay = yearNumber(a) || 9999;
        const by = yearNumber(b) || 9999;
        return ay - by;
      });
    }
  }
  const displayedBooks = filtered.slice(0, 8);
  const catalogueUrl = q ? `/catalogue?q=${encodeURIComponent(query.trim())}` : "/catalogue";
  const totalBooksLabel =
    language === "en"
      ? `${filtered.length} titles`
      : language === "hi"
        ? `${toDevanagariDigits(filtered.length)} पुस्तकें`
        : `${toDevanagariDigits(filtered.length)} ग्रंथ`;

  const ui = {
    title: language === "en" ? "Books" : language === "hi" ? "पुस्तकें" : "ग्रंथ",
    searchPh:
      language === "en"
        ? "Search your favourite book..."
        : language === "hi"
          ? "अपनी पसंद की पुस्तक खोजें..."
          : "आपले आवडते पुस्तक शोधा...",
    by: language === "en" ? "By " : "लेखक: ",
    readNow: language === "en" ? "Read Now" : language === "hi" ? "अभी पढ़ें" : "आता वाचा",
    emptyTitle: language === "en" ? "No books match your search" : language === "hi" ? "कोई पुस्तक नहीं मिली" : "कोणताही ग्रंथ सापडला नाही",
    emptyHint:
      language === "en"
        ? "Try another title or browse the full catalogue."
        : language === "hi"
          ? "दूसरा शीर्षक आज़माएँ या पूरी सूची देखें।"
          : "दुसरे नाव शोधा किंवा संपूर्ण ग्रंथसूची पहा.",
    viewAll: language === "en" ? "View full catalogue" : language === "hi" ? "संपूर्ण सूची देखें" : "संपूर्ण ग्रंथसूची पहा",
  };

  return (
    <section className="relative overflow-hidden border-b border-[#E5B869]/20 bg-gradient-to-br from-[#2B0509] via-[#4A0610] to-[#6B0F1A] py-10 sm:py-14 font-marathi-body transition-colors">
      <div aria-hidden className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#E5B869]/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-[#C5A059]/10 blur-3xl" />
      <div className="section relative">
        <div className="rounded-[26px] border border-white/15 bg-[#F7F5F2] p-4 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.75)] dark:bg-[#180E11] sm:rounded-[32px] sm:p-6 lg:p-8">
          <div className="flex flex-col gap-4 pb-5 sm:gap-5 lg:flex-row lg:flex-wrap lg:items-center xl:flex-nowrap">
            <div className="flex shrink-0 items-center gap-2.5">
              <Image src="/images/logo.png" alt="" width={38} height={38} className="h-9 w-9 object-contain" />
              <h2 className="font-marathi-heading text-xl font-extrabold tracking-tight text-stone-900 dark:text-[#FAF2E8] sm:text-2xl">
                {ui.title}
              </h2>
            </div>

            <div className="flex items-center gap-5 sm:gap-7 xl:ml-3" role="tablist" aria-label={ui.title}>
              {tabs.map((tab) => {
                const active = !q && activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setQuery("");
                      setActiveTab(tab.id);
                    }}
                    className={`relative cursor-pointer pb-1 text-xs font-bold transition-colors sm:text-sm ${
                      active
                        ? "text-stone-900 dark:text-[#FAF2E8]"
                        : "text-stone-400 hover:text-stone-700 dark:text-stone-400 dark:hover:text-[#FAF2E8]"
                    }`}
                  >
                    {tab.label}
                    {active && <span className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#800020] dark:bg-[#E5B869]" />}
                  </button>
                );
              })}
            </div>

            <div className="flex w-full items-center gap-3 lg:ml-auto lg:w-64 xl:max-w-md xl:flex-1">
              <form
                className="relative min-w-0 flex-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (query.trim()) router.push(catalogueUrl);
                }}
              >
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={ui.searchPh}
                  aria-label={ui.searchPh}
                  className="w-full rounded-full border border-transparent bg-[#ECE8E1] py-2.5 pl-10 pr-4 text-xs font-medium text-stone-800 placeholder:text-stone-400 focus:border-[#800020]/40 focus:bg-white focus:outline-none dark:bg-[#24171C] dark:text-[#FAF2E8] dark:focus:border-[#E5B869]/50 sm:text-sm"
                />
              </form>
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E5B869] bg-[#FAF5EC] p-1 shadow-sm sm:h-10 sm:w-10">
                <Image src="/images/logo.png" alt="" width={30} height={30} className="h-full w-full object-contain" />
              </span>
            </div>
          </div>

          {displayedBooks.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {displayedBooks.map((book) => {
                const title = getBookTitle(book, language);
                const author = getBookAuthor(book, language);
                const year = getBookYear(book, language);
                return (
                  <article
                    key={book.id}
                    className="group flex flex-col rounded-2xl border border-[#ECE5DB] bg-white p-3.5 shadow-[0_10px_26px_-18px_rgba(58,4,11,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E5B869]/70 hover:shadow-[0_18px_34px_-18px_rgba(58,4,11,0.4)] dark:border-[#332228] dark:bg-[#211519] sm:p-4"
                  >
                    <div className="flex items-start justify-between gap-2 pb-1">
                      <h3 className="font-marathi-heading min-w-0 line-clamp-1 text-sm font-extrabold leading-snug text-stone-900 transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-base">
                        <Link href={getBookHref(book)} className="hover:underline underline-offset-2">
                          {title}
                        </Link>
                      </h3>
                      {year && year !== "—" && (
                        <span className="shrink-0 pt-0.5 text-[11px] font-semibold tabular-nums text-stone-400 dark:text-stone-500">
                          {year}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 items-center justify-center py-2.5 sm:py-3.5">
                      <Link
                        href={getBookHref(book)}
                        aria-label={title}
                        className="bg-transparent focus:outline-none"
                      >
                        <Framer3DBook
                          title={title}
                          author={author}
                          coverImage={
                            isRealCover(book.coverImage) ? book.coverImage : undefined
                          }
                          callNumber={book.callNumber}
                          category={book.categoryKey}
                          width={148}
                          height={216}
                          className="bg-transparent"
                        />
                      </Link>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1.5">
                      <span className="min-w-0 truncate text-[11px] font-medium text-stone-500 dark:text-stone-400">
                        {ui.by}{author}
                      </span>
                      <Link
                        href={getBookHref(book)}
                        className="shrink-0 text-[11.5px] font-extrabold text-[#800020] underline-offset-4 hover:underline dark:text-[#E5B869] sm:text-xs"
                      >
                        {ui.readNow}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white/60 px-4 py-12 text-center dark:border-[#3A252C] dark:bg-[#211519]/60">
              <p className="font-marathi-heading text-base font-bold text-stone-800 dark:text-[#FAF2E8]">{ui.emptyTitle}</p>
              <p className="text-xs text-stone-500 dark:text-stone-400">{ui.emptyHint}</p>
              <Link
                href={catalogueUrl}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#800020] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#66001A]"
              >
                {ui.viewAll}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/80 pt-4 text-[11px] font-medium text-stone-500 dark:border-[#332228] dark:text-stone-400 sm:text-xs">
            <span>{totalBooksLabel}</span>
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-1.5 font-bold text-[#800020] underline-offset-4 hover:underline dark:text-[#E5B869]"
            >
              {ui.viewAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
