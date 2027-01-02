"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { EditableImage, EditableText } from "@/components/cms/editable";
import { useLanguage } from "@/context/language-context";

type L3 = [string, string, string];

interface HeritageChapter {
  id: string;
  eyebrow: L3;
  title: L3;
  body: L3[];
  image?: string;
  imageAlt?: L3;
  imageCaption?: L3;
  imageAspect?: string;
}

const CHAPTERS: HeritageChapter[] = [
  {
    id: "amrapura",
    eyebrow: [
      "ऐतिहासिक पार्श्वभूमी",
      "ऐतिहासिक पृष्ठभूमि",
      "Historical Background",
    ],
    title: [
      "आम्रपूर ते अंबाजोगाई: हजार वर्षांचा सांस्कृतिक प्रवास",
      "आम्रपुर से अंबाजोगाई: सहस्र वर्षीय सांस्कृतिक यात्रा",
      "From Amrapura to Ambajogai: A Thousand-Year Legacy",
    ],
    body: [
      [
        "बीड जिल्ह्यातील अंबाजोगाई हे केवळ एक शहर नसून मराठवाड्याच्या साहित्य, शिल्पकला आणि आध्यात्मिक परंपरेचे प्राचीन केंद्र आहे. मध्ययुगीन संस्कृत शिलालेखांमध्ये या नगरीचा उल्लेख ‘आम्रपूर’, ‘अंबा’ किंवा ‘आंबे’ असा आढळतो.",
        "बीड जिले में स्थित अंबाजोगाई केवल एक नगर नहीं, बल्कि मराठवाड़ा की साहित्यिक, स्थापत्य और आध्यात्मिक परंपरा का प्राचीन केंद्र है। मध्ययुगीन संस्कृत शिलालेखों में इसका उल्लेख ‘आम्रपुर’, ‘अंबा’ अथवा ‘आंबे’ के रूप में मिलता है।",
        "Set on the Balaghat plateau in Maharashtra’s Beed district, Ambajogai is one of Marathwada’s oldest centres of literature, stone architecture, and sacred tradition. Medieval Sanskrit inscriptions refer to the town as Amrapura, Amba, or Ambe — describing a fortified, garden-lined settlement that prospered from the tenth century onward.",
      ],
      [
        "योगेश्वरी व सकलेश्वर मंदिरातील शिलालेखांवरून या नगरीचे वैभव, तटबंदी, खंदक, उपवने आणि देवगिरीच्या यादव काळातील समृद्ध कलापरंपरा यांचे सविस्तर दर्शन घडते.",
        "योगेश्वरी एवं सकलेश्वर मंदिरों के शिलालेखों से इस नगर के वैभव, प्राचीरों, उद्यानों तथा देवगिरि के यादव काल की समृद्ध कला परंपरा का परिचय मिलता है।",
        "Local epigraphs at the Yogeshwari and Sakaleshwara temples evoke a thriving medieval city adorned with ramparts, moats, orchards, and sculpted stone shrines flourishing under the Yadavas of Devagiri.",
      ],
    ],
    image: "/images/ambajogai/ambajogai-temple-tank.webp",
    imageAlt: [
      "अंबाजोगाईतील प्राचीन मंदिर अवशेष आणि पाण्याचे कुंड",
      "अंबाजोगाई के प्राचीन मंदिर अवशेष और जलाशय",
      "Ancient stone temple ruins beside the water tank in Ambajogai",
    ],
    imageCaption: [
      "अंबाजोगाई परिसरातील प्राचीन दगडी मंदिर अवशेष आणि कुंड",
      "अंबाजोगाई क्षेत्र में स्थित प्राचीन पाषाण मंदिर अवशेष एवं कुंड",
      "Ancient stone temple ruins and water tank in Ambajogai",
    ],
    imageAspect: "aspect-[3/2]",
  },
  {
    id: "yogeshwari",
    eyebrow: [
      "श्रद्धा व कुलदैवत परंपरा",
      "श्रद्धा एवं कुलदेवी परंपरा",
      "Sacred Heritage",
    ],
    title: [
      "श्री योगेश्वरी देवी — चित्पावन ब्राह्मणांचे कुलदैवत",
      "श्री योगेश्वरी देवी — चित्पावन ब्राह्मणों की कुलदेवी",
      "Yogeshwari Temple — Kuladevi of the Chitpavan Brahmins",
    ],
    body: [
      [
        "अंबाजोगाईची अधिष्ठात्री श्री योगेश्वरी (जोगेश्वरी) देवी ही महाराष्ट्रातील साडेतीन शक्तिपीठांपैकी एक मानली जाते. विशेष म्हणजे, मुख्यतः कोकण किनारपट्टीशी निगडित असलेला चित्पावन (कोकणस्थ) ब्राह्मण समाज परंपरेने अंबाजोगाईच्या योगेश्वरी देवीला आपले कुलदैवत मानतो.",
        "अंबाजोगाई की अधिष्ठात्री श्री योगेश्वरी (जोगेश्वरी) देवी को महाराष्ट्र के साढ़े तीन शक्तिपीठों की परंपरा में विशेष सम्मान प्राप्त है। विशेष रूप से, मुख्यतः कोंकण क्षेत्र से संबंधित चित्पावन (कोकणस्थ) ब्राह्मण समाज परंपरा से अंबाजोगाई की योगेश्वरी देवी को अपनी कुलदेवी मानता है।",
        "Ambajogai is revered across Maharashtra for the ancient temple of Goddess Yogeshwari (Jogeshwari), honoured within the sacred Shakti tradition. Remarkably, although the Chitpavan (Konkanastha) Brahmin community historically hails from coastal Konkan, generations of families revere Ambajogai’s Yogeshwari Devi as their Kuladevi — a living cultural bridge between the coast and the Deccan plateau.",
      ],
      [
        "नवरात्र आणि मार्गशीर्ष पौर्णिमेच्या काळात देशभरातून असंख्य भाविक, अभ्यासक आणि वारसा प्रेमी येथे दर्शनासाठी व ऐतिहासिक वास्तू पाहण्यासाठी येतात.",
        "नवरात्रि एवं मार्गशीर्ष पूर्णिमा के अवसर पर देशभर से श्रद्धालु, शोधार्थी और धरोहर प्रेमी यहाँ दर्शन और ऐतिहासिक अध्ययन के लिए आते हैं।",
        "During Navratri and Margashirsha Purnima, pilgrims, families, and heritage travellers gather in Ambajogai to honour this centuries-old bond.",
      ],
    ],
  },
  {
    id: "shivleni",
    eyebrow: [
      "शैलगृह स्थापत्य",
      "शैलकृत स्थापत्य",
      "Rock-Cut Architecture",
    ],
    title: [
      "शिवलेणी लेणी (जोगी सभा मंडप व हत्तीखाना)",
      "शिवलेणी गुफाएं (जोगी सभा मंडप एवं हाथीखाना)",
      "Shivleni Caves — Jogi Sabha Mandapa & Hattikhana",
    ],
    body: [
      [
        "जयंती नदीच्या तीरावरील शिवलेणी ही एक भव्य कातळकोरीव लेणी रचना आहे. खुले प्रांगण, मधोमध असलेला नंदी मंडप आणि कोरीव हत्तींच्या शिल्पांमुळे तिला ‘हत्तीखाना’ असेही ओळखले जाते.",
        "जयंती नदी के तट पर स्थित शिवलेणी एक भव्य शैलकृत गुफा परिसर है। खुले प्रांगण, मध्य में स्थित नंदी मंडप और चट्टान से तराशे गए हाथियों के शिल्पों के कारण इसे ‘हाथीखाना’ भी कहा जाता है।",
        "Carved directly into dark Deccan basalt near the Jayanti river, the Shivleni complex — traditionally known as Jogi Sabha Mandapa and Hattikhana — features an open sunken courtyard, a freestanding central Nandi pavilion, and monumental rock-cut elephant sculptures.",
      ],
    ],
    image: "/images/ambajogai/shivleni-caves.webp",
    imageAlt: [
      "शिवलेणी लेणीतील कातळकोरीव हत्ती शिल्प, अंबाजोगाई",
      "शिवलेणी गुफा में शैलकृत हाथी शिल्प, अंबाजोगाई",
      "Rock-cut elephant sculpture at Shivleni Caves, Ambajogai",
    ],
    imageCaption: [
      "शिवलेणी (हत्तीखाना) येथील कातळकोरीव हत्ती शिल्प · छायाचित्र: विकिमीडिया कॉमन्स (CC BY-SA 4.0)",
      "शिवलेणी (हाथीखाना) स्थित शैलकृत हाथी शिल्प · चित्र: विकिमीडिया कॉमन्स (CC BY-SA 4.0)",
      "Rock-cut elephant sculpture inside Shivleni (Hattikhana) · Photo: Wikimedia Commons (CC BY-SA 4.0)",
    ],
    imageAspect: "aspect-[3/2]",
  },
  {
    id: "shivleni-courtyard",
    eyebrow: [
      "खुले प्रांगण व नंदी मंडप",
      "खुला प्रांगण एवं नंदी मंडप",
      "Central Courtyard",
    ],
    title: [
      "जोगी सभा मंडपाची शांत कातळ रचना",
      "जोगी सभा मंडप की शांत शैल संरचना",
      "Inside the Sunken Rock-Cut Courtyard",
    ],
    body: [
      [
        "वरपासून खालपर्यंत संपूर्ण दगड तासून उभारलेला हा मंडप मराठवाड्यातील शिल्पकलेचे दुर्मीळ उदाहरण आहे. आजूबाजूच्या शांत प्रांगणात शेकडो वर्षांपूर्वीच्या कारागिरीची अचूकता स्पष्टपणे जाणवते.",
        "ऊपर से नीचे तक एक ही चट्टान को तराशकर बनाया गया यह मंडप मराठवाड़ा की शिल्पकला का दुर्लभ उदाहरण है। प्रांगण में खड़े होकर सदियों पुरानी कारीगरी की सूक्ष्मता का अनुभव होता है।",
        "Hewn top-down from a single stretch of volcanic rock, the flat-roofed central pavilion stands quietly within the open court — offering a rare glimpse into medieval Deccan stone engineering.",
      ],
    ],
    image: "/images/ambajogai/shivleni-wide.webp",
    imageAlt: [
      "शिवलेणी लेणीचे खुले प्रांगण आणि मध्यवर्ती मंडप, अंबाजोगाई",
      "शिवलेणी गुफा का खुला प्रांगण और केंद्रीय मंडप, अंबाजोगाई",
      "Open rock-cut courtyard and central mandapa at Shivleni Caves",
    ],
    imageCaption: [
      "शिवलेणी (हत्तीखाना) लेणीचे खुले प्रांगण, कोरीव हत्ती आणि मध्यवर्ती नंदी मंडप",
      "शिवलेणी (हाथीखाना) गुफा का खुला प्रांगण, शैलकृत हाथी एवं केंद्रीय नंदी मंडप",
      "Open rock-cut courtyard, sculpted elephants, and central Nandi mandapa at Shivleni (Hattikhana)",
    ],
    imageAspect: "aspect-[3/2]",
  },
  {
    id: "temples",
    eyebrow: [
      "मध्ययुगीन मंदिर स्थापत्य",
      "मध्ययुगीन मंदिर स्थापत्य",
      "Medieval Temples",
    ],
    title: [
      "सकलेश्वर, बारखांबी आणि कोरीव शिल्पसमृद्धी",
      "सकलेश्वर, बारखांबी एवं शिल्प समृद्धि",
      "Sakaleshwara, Barakhambi & Stone Sculptures",
    ],
    body: [
      [
        "अंबाजोगाई व परिसरात सकलेश्वर, बारखांबी, केदारेश्वर, अमरेश्वर आणि माणिकेश्वर यांसारखी अनेक मध्ययुगीन मंदिरे आहेत. खांबांवरील, भिंतींवरील आणि देवकोष्टांतील शिल्पकला त्या काळातील समृद्ध सांस्कृतिक जीवनाची साक्ष देते.",
        "अंबाजोगाई और आसपास सकलेश्वर, बारखांबी, केदारेश्वर, अमरेश्वर और माणिकेश्वर जैसे अनेक मध्ययुगीन मंदिर स्थित हैं। स्तंभों और दीवारों पर उकेरी गई मूर्तियाँ उस युग के समृद्ध सांस्कृतिक जीवन की साक्षी हैं।",
        "Beyond Yogeshwari, Ambajogai preserves a dense cluster of medieval stone shrines — including Sakaleshwara, Barakhambi, Kedareshwara, Ambareshwara, and Manikyeshwara — adorned with expressive figures, lotus ceilings, and carved pillars.",
      ],
      [
        "याच परिसरात प्राचीन जैन लेणीही असून तेथे ध्यानमुद्रेतील पार्श्वनाथांच्या शांत व देखण्या मूर्ती पाहायला मिळतात.",
        "इसी क्षेत्र में प्राचीन जैन गुफाएँ भी हैं, जहाँ ध्यानमुद्रा में पार्श्वनाथ की शांत एवं आकर्षक प्रतिमाएँ विराजमान हैं।",
        "Nearby rock-cut Jain caves add another layer to the town’s plural history, housing serene shrines of Parshvanatha seated in dhyana-mudra.",
      ],
    ],
    image: "/images/ambajogai/barakhambi-temple.webp",
    imageAlt: [
      "बारखांबी मंदिरातील प्राचीन कोरीव शिल्प, अंबाजोगाई",
      "बारखांबी मंदिर की प्राचीन पाषाण मूर्ति, अंबाजोगाई",
      "Carved stone sculpture at Barakhambi Temple, Ambajogai",
    ],
    imageCaption: [
      "बारखांबी मंदिरातील प्राचीन दगडी शिल्प · छायाचित्र: विकिमीडिया कॉमन्स (CC BY-SA 4.0)",
      "बारखांबी मंदिर की प्राचीन पाषाण प्रतिमा · चित्र: विकिमीडिया कॉमन्स (CC BY-SA 4.0)",
      "Ancient stone relief at Barakhambi Temple · Photo: Wikimedia Commons (CC BY-SA 4.0)",
    ],
    imageAspect: "aspect-[4/5]",
  },
  {
    id: "buruj",
    eyebrow: [
      "टेहळणी बुरुज व स्वातंत्र्यलढा",
      "निगरानी बुर्ज एवं मुक्ति संग्राम",
      "Fortification & Liberation History",
    ],
    title: [
      "अंबाजोगाईचा ऐतिहासिक बुरुज (खोल्याचा बुरुज)",
      "अंबाजोगाई का ऐतिहासिक बुर्ज (खोलेश्वर प्रांगण)",
      "The Historic Ambajogai Buruj (Watchtower)",
    ],
    body: [
      [
        "खोल्याचा (खोलेश्वर) मंदिरासमोर उभा असलेला सुमारे ३५ फूट उंचीचा हा गोलाकार दगडी बुरुज १३ व्या शतकात देवगिरीच्या सिंघण राजाच्या काळात टेहळणीसाठी उभारण्यात आला. बुरुजाच्या आत वर जाण्यासाठी दगडी जिना आहे.",
        "खोलेश्वर मंदिर के सामने खड़ा लगभग ३५ फुट ऊँचा यह गोलाकार पाषाण बुर्ज १३वीं शताब्दी में देवगिरि के राजा सिंघण के शासनकाल में निगरानी के लिए बनवाया गया था। इसके भीतर ऊपर जाने के लिए सीढ़ियाँ बनी हैं।",
        "Standing opposite the Kholeshwar Temple, this circular stone watchtower rises roughly 35 feet high and contains an internal staircase. Built during the 13th-century reign of King Singhana of Devagiri, it served as a strategic lookout point over the surrounding plateau.",
      ],
      [
        "निजामशाहीच्या काळात (जेव्हा शहर ‘मोमीनाबाद’ म्हणून ओळखले जात असे) या बुरुजावर रेडिओ ट्रान्समीटर बसवण्यात आला होता. हैदराबाद मुक्ती संग्रामातील स्वातंत्र्यसैनिकांनी तो ताब्यात घेण्यासाठी धाडसी प्रयत्न केला; त्या कारवाईत तो रेडिओ केंद्र कायमचे बंद पडले. काळाच्या ओघात बुरुजाचा पाया झिजल्यामुळे त्यावर चढणे सध्या असुरक्षित आहे.",
        "निज़ाम शासन के दौरान (जब यह नगर ‘मोमीनाबाद’ नाम से जाना जाता था) इस बुर्ज पर एक रेडियो ट्रांसमीटर लगाया गया था। हैदराबाद मुक्ति संग्राम के सेनानियों ने इस पर अधिकार करने का साहसी प्रयास किया, जिसके परिणामस्वरूप वह ट्रांसमीटर स्थायी रूप से बंद हो गया। समय के साथ आधार कमजोर होने से इस पर चढ़ना वर्तमान में असुरक्षित है।",
        "During Nizam rule — when Ambajogai was known as Mominabad — the bastion housed a radio transmitter. Freedom fighters of the Hyderabad liberation struggle launched a daring attempt to seize it; although they did not capture the tower, the action permanently put the transmitter out of operation. Because its masonry base has weathered over centuries, climbing the bastion today is unsafe.",
      ],
    ],
  },
  {
    id: "literary",
    eyebrow: [
      "मराठी साहित्याची जन्मभूमी",
      "मराठी साहित्य की जन्मभूमि",
      "Literary Cradle",
    ],
    title: [
      "आद्यकवी मुकुंदराज समाधी व संत दासोपंत",
      "आद्यकवि मुकुंदराज समाधि एवं संत दासोपंत",
      "Adyakavi Mukundraj & Sant Dasopant",
    ],
    body: [
      [
        "अंबाजोगाईला मराठी भाषेच्या आद्यपरंपरेचा गौरव लाभला आहे. ‘विवेकसिंधू’ या मराठीतील आद्य तत्त्वज्ञान ग्रंथाचे रचनाकार आद्यकवी मुकुंदराज यांची समाधी याच नगरीत आहे. तसेच संत दासोपंतांची विपुल हस्तलिखिते व ‘पासोडी’ या ग्रंथपरंपरेमुळे अंबाजोगाईचे नाव भारतीय साहित्य इतिहासात अजरामर झाले आहे.",
        "अंबाजोगाई को मराठी भाषा की आद्य परंपरा का गौरव प्राप्त है। ‘विवेकसिंधु’ के रचयिता आद्यकवि मुकुंदराज की समाधि यहीं स्थित है। साथ ही संत दासोपंत की विशाल साहित्य संपदा एवं ‘पासोडी’ परंपरा ने इस नगर को भारतीय साहित्य इतिहास में अमर स्थान दिया है।",
        "Ambajogai holds a foundational place in Marathi literature as the resting place of Adyakavi Mukundraj, author of Vivekasindhu — widely regarded as the earliest extant literary work in Marathi. Alongside the extraordinary manuscript legacy of Sant Dasopant and his famed Pasodi tradition, this heritage directly inspired the founding of Sahitya Niketan Library in 1945.",
      ],
    ],
  },
];

export default function AmbajogaiSmrutiPage() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const idx = isEn ? 2 : isHi ? 1 : 0;
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] transition-colors dark:bg-[#120B0D] dark:text-[#FAF2E8]"
      >
        {/* Editorial Article Header */}
        <header className="border-b border-[#E5DAC6] bg-gradient-to-b from-[#F4ECE0] to-[#FAF6EE] dark:border-[#2C1E23] dark:from-[#1A1014] dark:to-[#120B0D]">
          <div className="section max-w-4xl py-14 text-center sm:py-20">
            <EditableText
              id="ambajogai.eyebrow"
              value={
                isEn
                  ? "Ambajogai Heritage Guide • Beed, Maharashtra"
                  : isHi
                    ? "अंबाजोगाई धरोहर परिचय • बीड, महाराष्ट्र"
                    : "अंबाजोगाई वारसा परिचय • बीड, महाराष्ट्र"
              }
              as="p"
              rich={false}
              className={`mx-auto max-w-none text-center text-xs font-semibold text-[#800020] dark:text-[#E5B869] sm:text-sm ${
                isEn ? "uppercase tracking-wider" : "tracking-normal"
              }`}
            />

            <EditableText
              id="ambajogai.title"
              value={
                isEn
                  ? "Ambajogai — Sacred City of Yogeshwari, Stone Shrines & Marathi Letters"
                  : isHi
                    ? "अंबाजोगाई — योगेश्वरी देवी, शैलगृह स्थापत्य एवं मराठी साहित्य की पावन नगरी"
                    : "अंबाजोगाई — योगेश्वरी देवी, कातळकोरीव लेणी आणि मराठी साहित्याची पावन भूमी"
              }
              as="h1"
              rich={false}
              className={`${headingFont} mx-auto mt-3 text-3xl font-bold leading-[1.28] text-[#1E1915] dark:text-[#FAF2E8] sm:text-5xl`}
              style={{ textWrap: "balance" }}
            />

            <EditableText
              id="ambajogai.subtitle"
              value={
                isEn
                  ? "An illustrated trilingual guide to Ambajogai’s temples, epigraphs, caves, and literary saints — editable directly by the Sahitya Niketan archive team."
                  : isHi
                    ? "अंबाजोगाई के प्राचीन मंदिरों, शिलालेखों, गुफाओं और संत साहित्यकारों का त्रिभाषी सचित्र परिचय।"
                    : "अंबाजोगाईतील प्राचीन मंदिरे, शिलालेख, लेणी आणि साहित्यसंत परंपरेचा सचित्र व त्रिभाषी परिचय."
              }
              as="p"
              className="mx-auto mt-5 max-w-2xl text-center text-sm leading-[1.8] text-[#5C4E42] dark:text-[#C4B4A6] sm:text-[17px]"
            />

            {/* Quick Section Anchors */}
            <nav
              aria-label={isEn ? "Article sections" : "विभाग सूची"}
              className="mt-8 flex flex-wrap items-center justify-center gap-2"
            >
              {CHAPTERS.map((ch) => (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  className="rounded-full border border-[#E2D6C1] bg-[#FFFCF6] px-3.5 py-1.5 text-xs font-medium text-[#5C4E42] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1C1216] dark:text-[#C4B4A6] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
                >
                  {ch.eyebrow[idx]}
                </a>
              ))}
            </nav>
          </div>
        </header>

        {/* Long-Read Illustrated Heritage Chapters */}
        <article className="section max-w-4xl space-y-16 py-14 sm:space-y-24 sm:py-20">
          {CHAPTERS.map((ch) => (
            <section
              key={ch.id}
              id={ch.id}
              className="scroll-mt-24 space-y-5"
            >
              <EditableText
                id={`ambajogai.${ch.id}.eyebrow`}
                value={ch.eyebrow[idx]}
                as="p"
                rich={false}
                className={`text-xs font-semibold text-[#800020] dark:text-[#E5B869] ${
                  isEn ? "uppercase tracking-wider" : "tracking-normal"
                }`}
              />

              <EditableText
                id={`ambajogai.${ch.id}.title`}
                value={ch.title[idx]}
                as="h2"
                rich={false}
                className={`${headingFont} text-2xl font-bold leading-[1.32] text-[#1E1915] dark:text-[#FAF2E8] sm:text-4xl`}
                style={{ textWrap: "balance" }}
              />

              <div className="space-y-4">
                {ch.body.map((para, pIdx) => (
                  <EditableText
                    key={pIdx}
                    id={`ambajogai.${ch.id}.p${pIdx + 1}`}
                    value={para[idx]}
                    as="p"
                    className="max-w-3xl text-[15.5px] leading-[1.9] text-[#3B3027] dark:text-[#E2D6C8] sm:text-[17.5px]"
                  />
                ))}
              </div>

              {ch.image && (
                <figure className="pt-3">
                  <div
                    className={`relative mx-auto w-full overflow-hidden rounded-2xl border border-[#E5DAC6] bg-[#EAE0CE] dark:border-[#332228] dark:bg-[#1C1216] ${
                      ch.imageAspect === "aspect-[4/5]" ? "max-w-lg aspect-[4/5]" : "aspect-[3/2]"
                    }`}
                  >
                    <EditableImage
                      id={`ambajogai.${ch.id}.image`}
                      src={ch.image}
                      alt={ch.imageAlt ? ch.imageAlt[idx] : ch.title[idx]}
                      sizes="(max-width: 768px) 100vw, 768px"
                      className="object-cover"
                    />
                  </div>
                  {ch.imageCaption && (
                    <EditableText
                      id={`ambajogai.${ch.id}.caption`}
                      value={ch.imageCaption[idx]}
                      as="figcaption"
                      className="mx-auto mt-3 max-w-2xl text-center text-xs leading-relaxed text-[#6B5D51] dark:text-[#B8A699]"
                    />
                  )}
                </figure>
              )}

              <div className="pt-4">
                <div className="h-px w-20 bg-[#D9CCB5] dark:bg-[#332228]" />
              </div>
            </section>
          ))}

          {/* Honest Attribution & Further Reading Note */}
          <aside className="rounded-2xl border border-[#E5DAC6] bg-[#FFFCF6] p-6 dark:border-[#332228] dark:bg-[#1A1215] sm:p-8">
            <p
              className={`text-xs font-semibold text-[#8C6508] dark:text-[#E5B869] ${
                isEn ? "uppercase tracking-wider" : "tracking-normal"
              }`}
            >
              {isEn
                ? "Further Reading & Attribution"
                : isHi
                  ? "अधिक अध्ययन एवं स्रोत"
                  : "अधिक वाचन व संदर्भ स्रोत"}
            </p>
            <p className="mt-2.5 text-sm leading-[1.8] text-[#4A4139] dark:text-[#D5C2B4]">
              {isEn
                ? "For detailed architectural photographs, inscription translations, and field documentation of Ambajogai’s temples and bastion, explore these dedicated heritage resources."
                : isHi
                  ? "अंबाजोगाई के मंदिरों, शिलालेखों और ऐतिहासिक बुर्ज के विस्तृत छायाचित्रों एवं क्षेत्रीय अध्ययन के लिए इन समर्पित धरोहर स्रोतों को देखें।"
                  : "अंबाजोगाईतील मंदिरे, शिलालेख आणि ऐतिहासिक बुरुजाच्या सविस्तर क्षेत्रसंशोधनासाठी व अतिरिक्त छायाचित्रांसाठी खालील संदर्भ स्रोत वाचा."}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="https://puratattva.in/ambajogai-kuladevi-of-chitpavan-brahmins/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#800020]/30 bg-white px-5 py-2 text-xs font-bold text-[#800020] transition-colors hover:border-[#800020] hover:bg-[#FAF3E6] dark:border-[#E5B869]/35 dark:bg-[#120B0D] dark:text-[#E5B869] sm:text-sm"
              >
                <span>
                  {isEn
                    ? "Read on Puratattva.in"
                    : isHi
                      ? "Puratattva.in पर पढ़ें"
                      : "Puratattva.in वर वाचा"}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <a
                href="https://durgbharari.in/ambajogai/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#800020]/30 bg-white px-5 py-2 text-xs font-bold text-[#800020] transition-colors hover:border-[#800020] hover:bg-[#FAF3E6] dark:border-[#E5B869]/35 dark:bg-[#120B0D] dark:text-[#E5B869] sm:text-sm"
              >
                <span>
                  {isEn
                    ? "Read on Durgbharari.in"
                    : isHi
                      ? "Durgbharari.in पर पढ़ें"
                      : "Durgbharari.in वर वाचा"}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <Link
                href="/history"
                className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-5 py-2 text-xs font-bold text-[#FFF9F0] transition-colors hover:bg-[#66001A] sm:text-sm"
              >
                <span>
                  {isEn
                    ? "Sahitya Niketan History"
                    : isHi
                      ? "साहित्य निकेतन का इतिहास"
                      : "साहित्य निकेतनचा इतिहास"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </article>
      </main>
      <Footer />
    </>
  );
}
