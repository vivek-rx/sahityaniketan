import type { BookVolume } from "@/lib/book-api";
import { authorEnFor } from "@/lib/book-titles";

/**
 * Author profiles for the Spotify-style "Authors" view of the catalogue
 * (`/catalogue?filter=authors`).
 *
 * The `books` table only stores an author name string. This file is the
 * editorial layer on top: portraits (freely licensed, see
 * `public/images/authors/CREDITS.md`), biographies in Marathi / Hindi /
 * English, life dates, genres and a sensible display order.
 *
 * Authors added later through the admin CMS are never hidden: any name that
 * does not match a profile here gets a generated collection (monogram
 * avatar + books grouped under the author's own name).
 */

export type LocalizedText = { mr: string; hi: string; en: string };

export interface AuthorProfile {
  slug: string;
  /** Every spelling the catalogue (or an admin typist) may have stored. */
  aliases: string[];
  name: LocalizedText;
  /** Square, circle-ready portrait in /public/images/authors. */
  photo?: string;
  /** Short attribution shown in the About card. */
  photoCredit?: string;
  bio: LocalizedText;
  period?: LocalizedText;
  genres?: LocalizedText;
  /** Two anchor colours for the artist-style hero gradient. */
  accent: [string, string];
  /** Browse order (lower first). Authors without a profile sort last. */
  rank: number;
}

/* ------------------------------------------------------------------ */
/*  Curated profiles                                                   */
/* ------------------------------------------------------------------ */

export const AUTHOR_PROFILES: AuthorProfile[] = [
  {
    slug: "shivaji-sawant",
    aliases: ["शिवाजी सावंत", "Shivaji Sawant"],
    name: { mr: "शिवाजी सावंत", hi: "शिवाजी सावंत", en: "Shivaji Sawant" },
    photo: "/images/authors/shivaji-sawant.webp",
    photoCredit: "Wikimedia Commons · CC0",
    period: { mr: "१९४०–२००२", hi: "१९४०–२००२", en: "1940–2002" },
    genres: {
      mr: "ऐतिहासिक कादंबरी, पौराणिक",
      hi: "ऐतिहासिक उपन्यास, पौराणिक",
      en: "Historical fiction, Mythology",
    },
    bio: {
      mr: "मराठीतील अग्रगण्य कादंबरीकार शिवाजी सावंत यांना ‘मृत्युंजयकार’ म्हणून ओळखले जाते. ‘मृत्युंजय’, ‘छावा’ व ‘युगंधर’ या महाकादंबऱ्यांनी त्यांना महाराष्ट्रात आणि देशभर कीर्ती मिळवून दिली. मूर्तिदेवी पुरस्काराचे पहिले मराठी साहित्यिक होण्याचा मान त्यांना लाभला.",
      hi: "मराठी के प्रमुख उपन्यासकार शिवाजी सावंत ‘मृत्युंजयकार’ के नाम से प्रसिद्ध हैं। ‘मृत्युंजय’, ‘छावा’ और ‘युगंधर’ जैसी महाकाव्यात्मक कृतियों ने उन्हें देशभर ख्याति दिली। मूर्तिदेवी पुरस्कार पाने वाले वे पहले मराठी साहित्यकार थे।",
      en: "Shivaji Sawant (1940–2002) is known as ‘Mrityunjaykar’ for his epic Marathi novels Mrityunjay, Chhava and Yugandhar. He was the first Marathi writer to receive the Moortidevi Award (1994).",
    },
    accent: ["#4A0A16", "#8A1A2A"],
    rank: 1,
  },
  {
    slug: "v-s-khandekar",
    aliases: [
      "वि. स. खांडेकर",
      "विष्णू सखाराम खांडेकर",
      "V. S. Khandekar",
      "Vishnu Sakharam Khandekar",
    ],
    name: { mr: "वि. स. खांडेकर", hi: "वि. स. खांडेकर", en: "V. S. Khandekar" },
    photo: "/images/authors/khandekar.webp",
    photoCredit: "India Post stamp · GODL-India",
    period: { mr: "१८८९–१९७६", hi: "१८८९–१९७६", en: "1889–1976" },
    genres: {
      mr: "कादंबरी, कथासाहित्य",
      hi: "उपन्यास, कहानी",
      en: "Novels, Short stories",
    },
    bio: {
      mr: "मराठी साहित्यातील श्रेष्ठ कादंबरीकार वि. स. खांडेकर यांना ज्ञानपीठ पुरस्कार मिळणारे पहिले मराठी साहित्यिक होण्याचा मान आहे. ‘ययाति’ ही त्यांची कादंबरी मराठी साहित्यातील मैलाचा दगड मानली जाते; त्यांच्या ग्रंथांनी मानवी मनाचे सूक्ष्म चित्रण केले आहे.",
      hi: "मराठी साहित्य के श्रेष्ठ उपन्यासकार वि. स. खांडेकर ज्ञानपीठ पुरस्कार पाने वाले पहले मराठी साहित्यकार हैं। उनका उपन्यास ‘ययाति’ मराठी साहित्य का मील का पत्थर माना जाता है, जिसमें मानवीय मन का सूक्ष्म चित्रण है।",
      en: "V. S. Khandekar (1889–1976) was the first Marathi author to receive the Jnanpith Award. His novel Yayati is a landmark of Marathi fiction, celebrated for its deep psychological insight.",
    },
    accent: ["#241A3C", "#5A2A6E"],
    rank: 2,
  },
  {
    slug: "p-l-deshpande",
    aliases: [
      "पु. ल. देशपांडे",
      "पुरुषोत्तम लक्ष्मण देशपांडे",
      "P. L. Deshpande",
      "Pu La Deshpande",
      "Purushottam Laxman Deshpande",
    ],
    name: { mr: "पु. ल. देशपांडे", hi: "पु. ल. देशपांडे", en: "P. L. Deshpande" },
    photo: "/images/authors/p-l-deshpande.webp",
    photoCredit: "Wikimedia Commons · CC BY-SA 4.0",
    period: { mr: "१९१९–२०००", hi: "१९१९–२०००", en: "1919–2000" },
    genres: {
      mr: "विनोदी साहित्य, नाटक, कथासाहित्य",
      hi: "हास्य साहित्य, नाटक, कहानी",
      en: "Humour, Drama, Essays",
    },
    bio: {
      mr: "लेखक, विनोदकार, नाटककार, अभिनेता व संगीतकार अशा अनेक रूपांनी ‘महाराष्ट्राचे लाडके व्यक्तिमत्त्व’ ठरलेल्या पु. ल. देशपांडे यांनी ‘बटाट्याची चाळ’, ‘व्यक्ती आणि वल्ली’ व ‘तुझे आहे तुजपाशी’ यांसारख्या अजरामर कृती दिल्या. त्यांचे विनोदी लेखन व माणुसकीचा ओलावा आजही वाचकांच्या मनात घर करून आहे.",
      hi: "लेखक, हास्यकार, नाटककार, अभिनेता और संगीतकार के रूप में ‘महाराष्ट्र के लाडले व्यक्तित्व’ पु. ल. देशपांडे ने ‘बटाट्याची चाळ’, ‘व्यक्ती आणि वल्ली’ और ‘तुझे आहे तुजपाशी’ जैसी अमर कृतियाँ दीं। उनका विनोद और मानवीय ऊष्मा आज भी पाठकों के मन में बसी है।",
      en: "P. L. Deshpande (1919–2000) was Maharashtra’s beloved writer, humorist, playwright, actor and composer. His timeless works include Batatyachi Chaal, Vyakti ani Valli and Tujhe Aahe Tujpashi.",
    },
    accent: ["#5A2A08", "#A65A1A"],
    rank: 3,
  },
  {
    slug: "ranjit-desai",
    aliases: ["रणजित देसाई", "रंजित देसाई", "Ranjit Desai"],
    name: { mr: "रणजित देसाई", hi: "रणजित देसाई", en: "Ranjit Desai" },
    period: { mr: "१९२८–१९९२", hi: "१९२८–१९९२", en: "1928–1992" },
    genres: {
      mr: "ऐतिहासिक कादंबरी",
      hi: "ऐतिहासिक उपन्यास",
      en: "Historical fiction",
    },
    bio: {
      mr: "ऐतिहासिक कादंबरीचे शिल्पकार रणजित देसाई यांच्या ‘स्वामी’ व ‘श्रीमान योगी’ या कादंबऱ्यांनी वाचकांना इतिहासाच्या जवळ नेले. ‘स्वामी’साठी त्यांना साहित्य अकादमी पुरस्कार मिळाला, तसेच पद्मश्रीने त्यांना गौरविण्यात आले.",
      hi: "ऐतिहासिक उपन्यासों के शिल्पकार रणजित देसाई ने ‘स्वामी’ और ‘श्रीमान योगी’ के माध्यम से पाठकों को इतिहास के निकट लाया। ‘स्वामी’ के लिए उन्हें साहित्य अकादमी पुरस्कार मिला तथा पद्मश्री से सम्मानित किया गया।",
      en: "Ranjit Desai (1928–1992) was a master of the Marathi historical novel. Swami and Shriman Yogi brought the Peshwa era vividly to life; he received the Sahitya Akademi Award and the Padma Shri.",
    },
    accent: ["#2B2114", "#6B4A1F"],
    rank: 4,
  },
  {
    slug: "kusumagraj",
    aliases: [
      "कुसुमाग्रज",
      "वि. वा. शिरवाडकर (कुसुमाग्रज)",
      "वि. वा. शिरवाडकर",
      "विष्णू वामन शिरवाडकर",
      "Kusumagraj",
      "V. V. Shirwadkar",
    ],
    name: { mr: "कुसुमाग्रज", hi: "कुसुमाग्रज", en: "Kusumagraj" },
    photo: "/images/authors/kusumagraj.webp",
    photoCredit: "India Post stamp · GODL-India",
    period: { mr: "१९१२–१९९९", hi: "१९१२–१९९९", en: "1912–1999" },
    genres: {
      mr: "कविता, नाटक, कादंबरी",
      hi: "कविता, नाटक, उपन्यास",
      en: "Poetry, Drama, Fiction",
    },
    bio: {
      mr: "कवी, नाटककार व कादंबरीकार कुसुमाग्रज म्हणजेच विष्णू वामन शिरवाडकर यांच्या ‘विशाखा’ व ‘नटसम्राट’ या कृत्या मराठी साहित्यात अजरामर आहेत. १९८७ मध्ये ज्ञानपीठ पुरस्काराने सन्मानित कुसुमाग्रजांनी आपल्या लेखनातून स्वातंत्र्य, न्याय व वंचितांच्या उन्नतीचा आवाज उठवला.",
      hi: "कवि, नाटककार और उपन्यासकार कुसुमाग्रज अर्थात विष्णु वामन शिरवाडकर की ‘विशाखा’ और ‘नटसम्राट’ मराठी साहित्य में अमर हैं। १९८७ में ज्ञानपीठ पुरस्कार से सम्मानित कुसुमाग्रज ने अपनी रचनाओं में स्वतंत्रता, न्याय और वंचितों के उत्थान की आवाज उठाई।",
      en: "Kusumagraj (V. V. Shirwadkar, 1912–1999) was a poet, playwright and novelist whose Vishakha and Natsamrat remain cornerstones of Marathi literature. A 1987 Jnanpith laureate, he wrote powerfully of freedom, justice and the dignity of the deprived.",
    },
    accent: ["#14342B", "#2E6B54"],
    rank: 5,
  },
  {
    slug: "sane-guruji",
    aliases: [
      "साने गुरुजी (पांडुरंग सदाशिव साने)",
      "साने गुरुजी",
      "पांडुरंग सदाशिव साने",
      "Sane Guruji",
      "Pandurang Sadashiv Sane",
    ],
    name: { mr: "साने गुरुजी", hi: "साने गुरुजी", en: "Sane Guruji" },
    photo: "/images/authors/sane-guruji.webp",
    photoCredit: "India Post stamp · GODL-India",
    period: { mr: "१८९९–१९५०", hi: "१८९९–१९५०", en: "1899–1950" },
    genres: {
      mr: "बालसाहित्य, आत्मकथा, समाज",
      hi: "बाल साहित्य, आत्मकथा, समाज",
      en: "Children’s literature, Memoir",
    },
    bio: {
      mr: "लेखक, शिक्षक, समाजसुधारक व स्वातंत्र्यसैनिक साने गुरुजी यांचे ‘श्यामची आई’ हे आत्मचरित्रात्मक कादंबरीवजा पुस्तक मराठी घराघरांत वाचले गेले. बालसाहित्याच्या माध्यमातून नैतिक मूल्ये रुजवणाऱ्या साने गुरुजींनी पंढरपूरच्या प्रवेश चळवळीत सत्याग्रह केला.",
      hi: "लेखक, शिक्षक, समाजसुधारक और स्वतंत्रता सेनानी साने गुरुजी की ‘श्यामची आई’ मराठी घर-घर में पढ़ी गई। बालसाहित्य के माध्यम से नैतिक मूल्य रोपने वाले साने गुरुजी ने पंढरपुर आंदोलन में सत्याग्रह किया।",
      en: "Writer, teacher, social reformer and freedom fighter Sane Guruji (1899–1950) is best loved for Shyamchi Aai, read in Marathi homes for generations. He championed children’s literature and led the satyagraha for temple entry at Pandharpur.",
    },
    accent: ["#1F3A5A", "#3E6A9A"],
    rank: 6,
  },
  {
    slug: "annabhau-sathe",
    aliases: [
      "अण्णाभाऊ साठे",
      "तुकाराम भाऊराव साठे",
      "Annabhau Sathe",
      "Anna Bhau Sathe",
    ],
    name: { mr: "अण्णाभाऊ साठे", hi: "अण्णाभाऊ साठे", en: "Annabhau Sathe" },
    photo: "/images/authors/annabhau-sathe.webp",
    photoCredit: "India Post stamp · GODL-India",
    period: { mr: "१९२०–१९६९", hi: "१९२०–१९६९", en: "1920–1969" },
    genres: {
      mr: "लोकसाहित्य, कादंबरी, लावणी",
      hi: "लोक साहित्य, उपन्यास, लावणी",
      en: "Folk literature, Fiction",
    },
    bio: {
      mr: "लोकशाहीर अण्णाभाऊ साठे हे कष्टकरी जनतेच्या जीवनातून साहित्य निर्माण करणारे लेखक व समाजसुधारक होते. ‘फकिरा’ ही त्यांची प्रसिद्ध कादंबरी, तसेच ‘माझी मैना’, ‘स्तालिनग्राड’ व त्यांच्या लावण्या-गवळणी दलित व लोकसाहित्याचा अविभाज्य भाग आहेत.",
      hi: "लोकशाहीर अण्णाभाऊ साठे श्रमिक जनजीवन से साहित्य रचने वाले लेखक और समाजसुधारक थे। ‘फकिरा’ उनका प्रसिद्ध उपन्यास है, और ‘माझी मैना’, ‘स्तालिनग्राड’ तथा उनकी लावणियाँ दलित और लोक साहित्य का अभिन्न अंग हैं।",
      en: "Lokshahir Annabhau Sathe (1920–1969) drew his literature from the lives of working people. His novel Fakira and his lavanis and ballads are inseparable from Dalit and folk literature; he was a leading voice of the Samyukta Maharashtra movement.",
    },
    accent: ["#5A1210", "#A02A1A"],
    rank: 7,
  },
  {
    slug: "bhalchandra-nemade",
    aliases: ["भालचंद्र नेमाडे", "Bhalchandra Nemade"],
    name: { mr: "भालचंद्र नेमाडे", hi: "भालचंद्र नेमाडे", en: "Bhalchandra Nemade" },
    photo: "/images/authors/nemade.webp",
    photoCredit: "Library of Congress · Public domain",
    period: { mr: "इ.स. १९३८", hi: "इ.स. १९३८", en: "b. 1938" },
    genres: {
      mr: "कादंबरी, समीक्षा",
      hi: "उपन्यास, समीक्षा",
      en: "Fiction, Criticism",
    },
    bio: {
      mr: "ज्ञानपीठ पुरस्कारप्राप्त लेखक भालचंद्र नेमाडे यांच्या ‘कोसला’ या पहिल्या कादंबरीने मराठी कादंबरीला नवा वळण दिला. ‘हिंदू’ या भव्य कादंबरीसाठी त्यांना ज्ञानपीठ मिळाला; देशीवादाचे प्रबळ समर्थक व समीक्षक म्हणूनही ते ओळखले जातात.",
      hi: "ज्ञानपीठ पुरस्कार विजेता लेखक भालचंद्र नेमाडे के पहले उपन्यास ‘कोसला’ ने मराठी उपन्यास को नई दिशा दी। ‘हिंदू’ महाकाव्य के लिए उन्हें ज्ञानपीठ मिला; देशीवाद के प्रबल समर्थक और समीक्षक के रूप में भी वे जाने जाते हैं।",
      en: "Jnanpith laureate Bhalchandra Nemade (b. 1938) reshaped the Marathi novel with his debut Kosala. His magnum opus Hindu won the Jnanpith Award; he is also widely read as a critic and champion of Deshivad (nativism).",
    },
    accent: ["#3A2024", "#6E3540"],
    rank: 8,
  },
  {
    slug: "vishwas-patil",
    aliases: ["विश्वास पाटील", "Vishwas Patil"],
    name: { mr: "विश्वास पाटील", hi: "विश्वास पाटील", en: "Vishwas Patil" },
    period: { mr: "इ.स. १९५९", hi: "इ.स. १९५९", en: "b. 1959" },
    genres: {
      mr: "ऐतिहासिक कादंबरी, सामाजिक",
      hi: "ऐतिहासिक उपन्यास, सामाजिक",
      en: "Historical fiction, Social",
    },
    bio: {
      mr: "ऐतिहासिक व सामाजिक भान असलेल्या कादंबऱ्यांसाठी प्रसिद्ध लेखक विश्वास पाटील यांच्या ‘पानिपत’, ‘झाडाझडती’, ‘महानायक’ व ‘चंद्रमुखी’ या कादंबऱ्या वाचकप्रिय ठरल्या. साहित्य अकादमी पुरस्कारप्राप्त पाटील यांनी प्रशासकीय सेवेतही योगदान दिले आहे.",
      hi: "ऐतिहासिक और सामाजिक दृष्टि वाले उपन्यासों के लिए प्रसिद्ध लेखक विश्वास पाटील की ‘पानीपत’, ‘झाड़ाझड़ती’, ‘महानायक’ और ‘चंद्रमुखी’ जैसी कृतियाँ पाठकों में लोकप्रिय हैं। साहित्य अकादमी पुरस्कार से सम्मानित पाटील ने प्रशासनिक सेवा में भी योगदान दिया है।",
      en: "Vishwas Patil (b. 1959) is a Sahitya Akademi Award-winning Marathi novelist and civil servant known for Panipat, Zadazadati, Mahanayak and Chandramukhi, which blend history with a strong sense of social justice.",
    },
    accent: ["#3A1A10", "#8A3B1E"],
    rank: 9,
  },
  {
    slug: "adyakavi-mukundaraj",
    aliases: ["आद्यकवि मुकुंदराज", "मुकुंदराज", "Adyakavi Mukundraj", "Mukundraj"],
    name: { mr: "आद्यकवि मुकुंदराज", hi: "आद्यकवि मुकुंदराज", en: "Adyakavi Mukundraj" },
    period: { mr: "इ.स. १२वे शतक", hi: "१२वीं शताब्दी", en: "12th century CE" },
    genres: {
      mr: "संतसाहित्य, तत्त्वज्ञान",
      hi: "संत साहित्य, दर्शन",
      en: "Sant literature, Philosophy",
    },
    bio: {
      mr: "मराठी साहित्याचे आद्यकवी मानले जाणारे मुकुंदराज यांनी इ.स. ११८८ मध्ये अंबाजोगाईत ‘विवेकसिंधु’ हा तत्त्वज्ञानपर ग्रंथ रचला. मराठीत ज्ञान व तत्त्वज्ञान मांडणाऱ्या या ग्रंथामुळे ते मराठी भाषेचे आद्य प्रणेते मानले जातात.",
      hi: "मराठी साहित्य के आदिकवि माने जाने वाले मुकुंदराज ने ११८८ ई. में अंबाजोगाई में ‘विवेकसिंधु’ नामक तत्त्वज्ञानपरक ग्रंथ रचा। मराठी में ज्ञान और दर्शन प्रस्तुत करने वाले इस ग्रंथ के कारण उन्हें मराठी भाषा का आदि प्रणेता माना जाता है।",
      en: "Adyakavi Mukundraj is revered as the first poet of Marathi literature. His philosophical work Vivekasindhu (1188 CE), composed at Ambajogai, is regarded as the foundation of Marathi poetic thought.",
    },
    accent: ["#3B1D12", "#7A3B1E"],
    rank: 10,
  },
  {
    slug: "sant-dasopant",
    aliases: ["संत दासोपंत", "दासोपंत", "Sant Dasopant", "Dasopant"],
    name: { mr: "संत दासोपंत", hi: "संत दासोपंत", en: "Sant Dasopant" },
    period: { mr: "१५५१–१६१५", hi: "१५५१–१६१५", en: "1551–1615" },
    genres: {
      mr: "संतसाहित्य, भक्ती",
      hi: "संत साहित्य, भक्ति",
      en: "Sant literature, Devotion",
    },
    bio: {
      mr: "अंबाजोगाईचे थोर संत-कवी दासोपंत यांनी ‘गीतार्णव’ व सव्वा लाख ओव्या असलेली ‘पसोडी’ ही भक्तीपर रचना केली. दत्तसंप्रदायाचे अनुयायी असलेल्या दासोपंतांची वाणी मराठी संतसाहित्यात आगळी आहे.",
      hi: "अंबाजोगाई के महान संत-कवि दासोपंत ने ‘गीतार्णव’ तथा सवा लाख ओव्यों वाली ‘पसोडी’ रचना की। दत्त संप्रदाय के अनुयायी दासोपंत की वाणी मराठी संत साहित्य में विशेष स्थान रखती है।",
      en: "Sant Dasopant (1551–1615) was a saint-poet of Ambajogai and a follower of the Datta tradition. He composed Geetarnav and the Pasodi, a devotional work of 1.25 lakh ovis, which remains a distinctive voice in Marathi sant literature.",
    },
    accent: ["#3E2A12", "#8A5A1E"],
    rank: 11,
  },
  {
    slug: "mahakavi-kalidasa",
    aliases: ["महाकवि कालिदास", "कालिदास", "Mahakavi Kalidasa", "Kalidasa"],
    name: { mr: "महाकवी कालिदास", hi: "महाकवि कालिदास", en: "Mahakavi Kalidasa" },
    photo: "/images/authors/kalidasa.webp",
    photoCredit: "Painting by W. D. Almond · Public domain",
    period: {
      mr: "इ.स. ४थे–५वे शतक",
      hi: "इ.स. ४थी–५वीं शताब्दी",
      en: "c. 4th–5th century CE",
    },
    genres: {
      mr: "संस्कृत नाटक, महाकाव्य, गीतकाव्य",
      hi: "संस्कृत नाटक, महाकाव्य, गीतकाव्य",
      en: "Sanskrit drama, Epic, Lyric poetry",
    },
    bio: {
      mr: "संस्कृत साहित्यातील महाकवी कालिदास हे ‘अभिज्ञानशाकुन्तलम्’, ‘मेघदूत’, ‘रघुवंश’ व ‘कुमारसंभव’ या कालातीत कृतींचे रचनाकार आहेत. नाटक, महाकाव्य व गीतकाव्य या तिन्ही प्रकारांत त्यांनी संस्कृत साहित्याला उंची गाठली.",
      hi: "संस्कृत साहित्य के महाकवि कालिदास ‘अभिज्ञानशाकुन्तलम्’, ‘मेघदूत’, ‘रघुवंश’ और ‘कुमारसंभव’ जैसी कालजयी कृतियों के रचयिता हैं। नाटक, महाकाव्य और गीतकाव्य तीनों विधाओं में उन्होंने संस्कृत साहित्य को ऊँचाई दी।",
      en: "Classical Sanskrit poet and playwright Kalidasa (c. 4th–5th century CE) wrote Abhijnana Shakuntalam, Meghaduta, Raghuvamsha and Kumarasambhava. He is widely regarded as ancient India’s greatest poet and dramatist.",
    },
    accent: ["#1E2A44", "#3E4E7A"],
    rank: 12,
  },
  {
    slug: "munshi-premchand",
    aliases: ["मुंशी प्रेमचंद", "प्रेमचंद", "Munshi Premchand", "Premchand"],
    name: { mr: "मुंशी प्रेमचंद", hi: "मुंशी प्रेमचंद", en: "Munshi Premchand" },
    photo: "/images/authors/premchand.webp",
    photoCredit: "Wikimedia Commons · CC0",
    period: { mr: "१८८०–१९३६", hi: "१८८०–१९३६", en: "1880–1936" },
    genres: {
      mr: "कादंबरी, कथासाहित्य",
      hi: "उपन्यास, कहानी",
      en: "Novels, Short stories",
    },
    bio: {
      mr: "हिंदी-उर्दू साहित्यातील ‘उपन्यास सम्राट’ मुंशी प्रेमचंद यांचे मूळ नाव धनपत राय होते. ‘गोदान’, ‘गबन’, ‘निर्मला’ व ‘कर्मभूमी’ या कादंबऱ्यांतून त्यांनी भारतीय शेतकरी व मध्यमवर्गीय समाजाचे वास्तव चित्रण केले.",
      hi: "हिंदी-उर्दू साहित्य के ‘उपन्यास सम्राट’ मुंशी प्रेमचंद का मूल नाम धनपत राय था। ‘गोदान’, ‘गबन’, ‘निर्मला’ और ‘कर्मभूमि’ जैसे उपन्यासों में उन्होंने भारतीय किसान और मध्यवर्गीय समाज का यथार्थ चित्रण किया।",
      en: "Munshi Premchand (1880–1936), born Dhanpat Rai, was the ‘Upanyas Samrat’ of Hindi–Urdu literature. Godaan, Gaban, Nirmala and Karmabhoomi paint a vivid, humane picture of Indian village and middle-class life.",
    },
    accent: ["#3C2A12", "#8A5A1F"],
    rank: 13,
  },
  {
    slug: "daya-pawar",
    aliases: ["दया पवार", "दगडू मारुती पवार", "Daya Pawar", "Dagdu Maruti Pawar"],
    name: { mr: "दया पवार", hi: "दया पवार", en: "Daya Pawar" },
    period: { mr: "१९३५–१९९६", hi: "१९३५–१९९६", en: "1935–1996" },
    genres: {
      mr: "आत्मकथा, दलित साहित्य, कविता",
      hi: "आत्मकथा, दलित साहित्य, कविता",
      en: "Autobiography, Dalit literature, Poetry",
    },
    bio: {
      mr: "दलित साहित्याचे प्रमुख लेखक व कवी दया पवार यांचे ‘बलुतं’ हे आत्मचरित्रात्मक कादंबरीवजा पुस्तक मराठी साहित्यातील मैलाचा दगड मानले जाते. सामाजिक अन्यायाविरुद्ध लेखणी उठवणारे दया पवार दलित पँथर चळवळीतील प्रमुख आवाज होते.",
      hi: "दलित साहित्य के प्रमुख लेखक और कवि दया पवार की ‘बलुतं’ मराठी साहित्य की मील का पत्थर मानी जाती है। सामाजिक अन्याय के विरुद्ध लेखनी उठाने वाले दया पवार दलित पँथर आंदोलन के प्रमुख स्वर थे।",
      en: "Daya Pawar (1935–1996) was a major Dalit writer and poet. His autobiographical Baluta is a landmark of Marathi literature, and he was an influential voice in the Dalit Panthers movement.",
    },
    accent: ["#2E1B3A", "#5E2D6E"],
    rank: 14,
  },
  {
    slug: "laxman-gaikwad",
    aliases: ["लक्ष्मण गायकवाड", "Laxman Gaikwad"],
    name: { mr: "लक्ष्मण गायकवाड", hi: "लक्ष्मण गायकवाड", en: "Laxman Gaikwad" },
    genres: {
      mr: "आत्मकथा, दलित साहित्य",
      hi: "आत्मकथा, दलित साहित्य",
      en: "Autobiography, Dalit literature",
    },
    bio: {
      mr: "दलित साहित्याचे ज्येष्ठ लेखक लक्ष्मण गायकवाड यांचे ‘उचल्या’ हे आत्मचरित्रात्मक कादंबरीवजा पुस्तक ‘द ब्रँडेड’ या नावाने इंग्रजीतही प्रसिद्ध झाले. साहित्य अकादमी पुरस्कार व महाराष्ट्र गौरव पुरस्काराने सन्मानित गायकवाड यांनी आपल्या समाजाच्या जीवनसंघर्षाचे प्रामाणिक चित्रण केले.",
      hi: "दलित साहित्य के वरिष्ठ लेखक लक्ष्मण गायकवाड की ‘उचल्या’ आत्मकथात्मक कृति अंग्रेज़ी में ‘द ब्रँडेड’ नाम से भी प्रसिद्ध हुई। साहित्य अकादमी पुरस्कार और महाराष्ट्र गौरव पुरस्कार से सम्मानित गायकवाड ने अपने समाज के जीवन-संघर्ष का ईमानदार चित्रण किया।",
      en: "Laxman Gaikwad is a leading Marathi Dalit writer. His autobiographical novel Uchalya (translated as The Branded) won the Sahitya Akademi Award and the Maharashtra Gourav Puraskar for its honest portrayal of his community’s struggle.",
    },
    accent: ["#1D3B3A", "#2F6B66"],
    rank: 15,
  },
  {
    slug: "vyankatesh-madgulkar",
    aliases: ["व्यंकटेश माडगूळकर", "व्यंकटेश दिगंबर माडगूळकर", "Vyankatesh Madgulkar"],
    name: { mr: "व्यंकटेश माडगूळकर", hi: "व्यंकटेश माडगूळकर", en: "Vyankatesh Madgulkar" },
    period: { mr: "१९२७–२००१", hi: "१९२७–२००१", en: "1927–2001" },
    genres: {
      mr: "कथासाहित्य, कादंबरी, ग्रामीण",
      hi: "कहानी, उपन्यास, ग्रामीण",
      en: "Fiction, Rural life",
    },
    bio: {
      mr: "मराठीतील लोकप्रिय कथाकार व कादंबरीकार व्यंकटेश माडगूळकर यांनी ‘बनगरवाडी’ व ‘मांडेशी माणसे’ यांतून दक्षिण महाराष्ट्रातील मांडेशच्या ग्रामजीवनाचे जिवंत चित्रण केले. पटकथा लेखन व चित्रपटांतूनही त्यांनी योगदान दिले.",
      hi: "मराठी के लोकप्रिय कथाकार और उपन्यासकार व्यंकटेश माडगूळकर ने ‘बनगरवाडी’ और ‘मांडेशी माणसे’ में दक्षिण महाराष्ट्र के मांडेश ग्रामीण जीवन का जीवंत चित्रण किया। उन्होंने पटकथा लेखन और फिल्मों में भी योगदान दिया।",
      en: "Vyankatesh Madgulkar (1927–2001) was a beloved Marathi storyteller and novelist. Bangarwadi and Mandeshi Manse vividly capture village life in the Mandesh region of southern Maharashtra.",
    },
    accent: ["#243A20", "#4E6B3A"],
    rank: 16,
  },
  {
    slug: "bipan-chandra-grover",
    aliases: [
      "बिपीन चंद्र व ग्रोव्हर",
      "बिपीन चंद्र",
      "Bipan Chandra & Grover",
      "Bipan Chandra",
    ],
    name: {
      mr: "बिपीन चंद्र व ग्रोव्हर",
      hi: "बिपीन चंद्र और ग्रोवर",
      en: "Bipan Chandra & Grover",
    },
    photo: "/images/authors/bipan-chandra.webp",
    photoCredit: "Amarjit Chandan · CC BY-SA 4.0",
    period: { mr: "विसावे शतक", hi: "बीसवीं शताब्दी", en: "20th century" },
    genres: {
      mr: "इतिहास, स्पर्धा परीक्षा",
      hi: "इतिहास, प्रतियोगी परीक्षा",
      en: "History, Competitive exams",
    },
    bio: {
      mr: "आधुनिक भारताच्या इतिहासाचे अभ्यासक व लेखक बिपीन चंद्र यांचे ग्रंथ स्पर्धा परीक्षांचे मान्यवर संदर्भ मानले जातात. ‘आधुनिक भारताचा इतिहास’ हा ग्रंथ भारतीय राष्ट्रीय चळवळ व स्वातंत्र्यानंतरच्या भारताचा सविस्तर आढावा घेतो.",
      hi: "आधुनिक भारत के इतिहास के अध्येता और लेखक बिपीन चंद्र तथा ग्रोवर के ग्रंथ प्रतियोगी परीक्षाओं के मान्य संदर्भ हैं। ‘आधुनिक भारत का इतिहास’ भारतीय राष्ट्रीय आंदोलन और स्वतंत्र भारत का विस्तृत आढ़ाव प्रस्तुत करता है।",
      en: "Historian Bipan Chandra (1928–2014) and co-author Grover are known for their widely read histories of modern India. Their textbook on modern Indian history remains a standard reference for civil services aspirants.",
    },
    accent: ["#232B22", "#4A5A3E"],
    rank: 17,
  },
  {
    slug: "m-laxmikanth",
    aliases: ["एम. लक्ष्मीकांत", "एम. लक्ष्मीकान्त", "M. Laxmikanth", "Laxmikanth"],
    name: { mr: "एम. लक्ष्मीकांत", hi: "एम. लक्ष्मीकांत", en: "M. Laxmikanth" },
    genres: {
      mr: "राज्यघटना, राजकारण, स्पर्धा परीक्षा",
      hi: "संविधान, राजनीति, प्रतियोगी परीक्षा",
      en: "Constitution, Polity, Competitive exams",
    },
    bio: {
      mr: "‘इंडियन पॉलिटी’ या प्रसिद्ध ग्रंथाचे लेखक एम. लक्ष्मीकांत यांचे पुस्तक भारतीय राज्यघटना व राजकारणाच्या अभ्यासासाठी स्पर्धा परीक्षार्थींचा विश्वासू संदर्भ आहे. सोप्या भाषेत जटिल संकल्पना समजावून सांगणे हे त्यांच्या लेखनाचे वैशिष्ट्य आहे.",
      hi: "‘इंडियन पॉलिटी’ जैसे प्रसिद्ध ग्रंथ के लेखक एम. लक्ष्मीकांत की पुस्तकें भारतीय संविधान और राजनीति के अध्ययन के लिए प्रतियोगी परीक्षार्थियों का विश्वसनीय संदर्भ हैं। सरल भाषा में जटिल संकल्पनाएँ समझाना उनकी लेखनी की विशेषता है।",
      en: "M. Laxmikanth is the author of Indian Polity, the standard reference on the Constitution and Indian government. His clear, structured writing has guided generations of civil services aspirants.",
    },
    accent: ["#1F2F44", "#3B557A"],
    rank: 18,
  },
  {
    slug: "a-b-savadi",
    aliases: ["प्रा. ए. बी. सवदी", "ए. बी. सवदी", "A. B. Savadi", "Prof. A. B. Savadi"],
    name: { mr: "प्रा. ए. बी. सवदी", hi: "प्रा. ए. बी. सवदी", en: "Prof. A. B. Savadi" },
    genres: {
      mr: "भूगोल, स्पर्धा परीक्षा",
      hi: "भूगोल, प्रतियोगी परीक्षा",
      en: "Geography, Competitive exams",
    },
    bio: {
      mr: "महाराष्ट्राचा भूगोल व स्पर्धा परीक्षांवर लेखन करणारे प्रा. ए. बी. सवदी यांचा ‘महाराष्ट्राचा समग्र भूगोल’ हा ग्रंथ राज्याच्या भूगोलाचा सविस्तर व शास्त्रीय आढावा घेतो. MPSC व इतर स्पर्धा परीक्षांच्या तयारीसाठी हा ग्रंथ उपयुक्त संदर्भ मानला जातो.",
      hi: "महाराष्ट्र के भूगोल और प्रतियोगी परीक्षाओं पर लेखन करने वाले प्रा. ए. बी. सवदी की ‘महाराष्ट्राचा समग्र भूगोल’ पुस्तक राज्य के भूगोल का विस्तृत और वैज्ञानिक अध्ययन प्रस्तुत करती है। MPSC और अन्य परीक्षाओं की तैयारी के लिए यह उपयोगी संदर्भ मानी जाती है।",
      en: "Prof. A. B. Savadi writes on the geography of Maharashtra and competitive examinations. Maharashtra Samagra Bhoogol is a detailed reference on the state’s physical and human geography, widely used by MPSC aspirants.",
    },
    accent: ["#2A3320", "#50653A"],
    rank: 19,
  },
  {
    slug: "anantrao-bhalerao",
    aliases: ["अनंतराव भालेराव", "अनंत भालेराव", "Anantrao Bhalerao", "Anant Bhalerao"],
    name: { mr: "अनंतराव भालेराव", hi: "अनंतराव भालेराव", en: "Anantrao Bhalerao" },
    genres: {
      mr: "इतिहास, संशोधन",
      hi: "इतिहास, शोध",
      en: "History, Research",
    },
    bio: {
      mr: "मराठवाडा मुक्ती संग्रामाच्या इतिहासाचे संशोधक-लेखक अनंतराव भालेराव यांचा ‘मराठवाडा मुक्ती संग्राम इतिहास’ हा ग्रंथ हैदराबाद संस्थानाच्या जोखडातून मराठवाड्याला मुक्ती मिळवून देणाऱ्या लढ्याचा दस्तऐवजी इतिहास सादर करतो.",
      hi: "मराठवाड़ा मुक्ति संग्राम के इतिहास के शोधकर्ता-लेखक अनंतराव भालेराव की ‘मराठवाडा मुक्ती संग्राम इतिहास’ हैदराबाद संस्थान के शिकंजे से मराठवाड़ा की मुक्ति के संग्राम का प्रामाणिक इतिहास प्रस्तुत करती है।",
      en: "Historian Anantrao Bhalerao chronicled the struggle for the liberation of Marathwada. Marathwada Mukti Sangram Itihas documents the movement that freed the region from the Nizam’s rule.",
    },
    accent: ["#3A1A22", "#7A2E3E"],
    rank: 20,
  },
  {
    slug: "mukund-dev",
    aliases: ["डॉ. मुकुंद देव", "मुकुंद देव", "Dr. Mukund Dev", "Dr. Mukund Deo"],
    name: { mr: "डॉ. मुकुंद देव", hi: "डॉ. मुकुंद देव", en: "Dr. Mukund Dev" },
    genres: {
      mr: "इतिहास, संस्कृती, वारसा",
      hi: "इतिहास, संस्कृति, विरासत",
      en: "History, Culture, Heritage",
    },
    bio: {
      mr: "अंबाजोगाईच्या इतिहास, संस्कृती व परंपरेवर संशोधन करणारे लेखक डॉ. मुकुंद देव यांचा ‘अंबाजोगाई दर्शन व सांस्कृतिक वारसा’ हा ग्रंथ नगरीच्या मंदिरे, समाधी, वास्तू व सांस्कृतिक वारशाची ओळख करून देतो.",
      hi: "अंबाजोगाई के इतिहास, संस्कृति और परंपरा पर शोध करने वाले लेखक डॉ. मुकुंद देव की ‘अंबाजोगाई दर्शन व सांस्कृतिक वारसा’ नगरी के मंदिरों, समाधियों, स्थापत्य और सांस्कृतिक विरासत का परिचय कराती है।",
      en: "Dr. Mukund Dev writes on the history and cultural heritage of Ambajogai. Ambajogai Darshan & Cultural Heritage introduces the town’s temples, monuments and living traditions.",
    },
    accent: ["#3A1414", "#7A2A20"],
    rank: 21,
  },
];

/* ------------------------------------------------------------------ */
/*  Aggregation helpers                                                */
/* ------------------------------------------------------------------ */

export interface AuthorCollection {
  slug: string;
  profile: AuthorProfile | null;
  name: LocalizedText;
  photo?: string;
  photoCredit?: string;
  accent: [string, string];
  period?: LocalizedText;
  genres?: LocalizedText;
  bio?: LocalizedText;
  books: BookVolume[];
  /** Most notable works first (Spotify's "Popular"). */
  popular: BookVolume[];
  /** Works grouped by category (Spotify's "Discography"). */
  groups: { category: string; categoryEn?: string; books: BookVolume[] }[];
  languages: string[];
  avgRating: number;
  totalRatings: number;
  rank: number;
  /** True when the author exists in the catalogue but not in AUTHOR_PROFILES. */
  isFallback: boolean;
}

/** Fixed palette for authors added after this file was written. */
const FALLBACK_ACCENTS: [string, string][] = [
  ["#4A0A16", "#8A1A2A"],
  ["#1F3A5A", "#3E6A9A"],
  ["#14342B", "#2E6B54"],
  ["#5A2A08", "#A65A1A"],
  ["#241A3C", "#5A2A6E"],
  ["#3E2A12", "#8A5A1E"],
];

/** Trim, NFC-normalise and collapse whitespace for reliable alias lookup. */
export function canonAuthorKey(value: string): string {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

const PROFILE_BY_ALIAS = new Map<string, AuthorProfile>();
for (const profile of AUTHOR_PROFILES) {
  const keys = [
    profile.name.mr,
    profile.name.hi,
    profile.name.en,
    ...profile.aliases,
  ];
  for (const key of keys) {
    PROFILE_BY_ALIAS.set(canonAuthorKey(key), profile);
  }
}

export function findAuthorProfile(name?: string | null): AuthorProfile | null {
  if (!name) return null;
  return PROFILE_BY_ALIAS.get(canonAuthorKey(name)) ?? null;
}

export function findAuthorBySlug(slug: string): AuthorProfile | null {
  return AUTHOR_PROFILES.find((p) => p.slug === slug) ?? null;
}

/** Small stable string hash (djb2) for fallback slugs and accents. */
function hashString(value: string): number {
  let hash = 5381;
  for (let i = 0; i < value.length; i++) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function fallbackAuthorSlug(name: string): string {
  return `author-${hashString(canonAuthorKey(name)).toString(36)}`;
}

function isDevanagari(value: string): boolean {
  return /[\u0900-\u097F]/.test(value);
}

function localizedNameFor(raw: string, book?: BookVolume): LocalizedText {
  const name = canonAuthorKey(raw);
  const en =
    book?.authorEn?.trim() ||
    authorEnFor(name) ||
    (isDevanagari(name) ? name : name);
  return { mr: name, hi: name, en };
}

function bookPopularity(a: BookVolume, b: BookVolume): number {
  const ratingDiff = (b.rating || 0) - (a.rating || 0);
  if (ratingDiff !== 0) return ratingDiff;
  const countDiff = (b.ratingsCount || 0) - (a.ratingsCount || 0);
  if (countDiff !== 0) return countDiff;
  return (Number(a.year) || 9999) - (Number(b.year) || 9999);
}

/**
 * Group catalogue volumes into author collections.
 * - Aliases of the same person ("कुसुमाग्रज" / "वि. वा. शिरवाडकर (कुसुमाग्रज)") merge.
 * - Unknown authors become fallback collections instead of disappearing.
 */
export function buildAuthorCollections(
  books: BookVolume[],
  extraProfiles: AuthorProfile[] = []
): AuthorCollection[] {
  // Merge curated profiles with admin-added profiles from the CMS.
  let lookupProfile = findAuthorProfile;
  if (extraProfiles.length > 0) {
    const map = new Map<string, AuthorProfile>(PROFILE_BY_ALIAS);
    for (const profile of extraProfiles) {
      const keys = [
        profile.slug,
        profile.name?.mr,
        profile.name?.hi,
        profile.name?.en,
        ...(profile.aliases ?? []),
      ].filter(Boolean) as string[];
      for (const key of keys) map.set(canonAuthorKey(key), profile);
    }
    lookupProfile = (name?: string | null) =>
      name ? map.get(canonAuthorKey(name)) ?? null : null;
  }

  const buckets = new Map<
    string,
    {
      slug: string;
      profile: AuthorProfile | null;
      name: LocalizedText;
      books: Map<string, BookVolume>;
    }
  >();

  for (const book of books) {
    const raw =
      book.authorMarathi?.trim() ||
      book.author?.trim() ||
      book.authors?.[0]?.trim() ||
      "अज्ञात लेखक";
    const profile = lookupProfile(raw) ?? lookupProfile(book.author);
    const slug = profile?.slug ?? fallbackAuthorSlug(raw);
    let bucket = buckets.get(slug);
    if (!bucket) {
      bucket = {
        slug,
        profile,
        name: profile?.name ?? localizedNameFor(raw, book),
        books: new Map(),
      };
      buckets.set(slug, bucket);
    }
    if (book.id) bucket.books.set(book.id, book);
  }

  const collections: AuthorCollection[] = [];
  for (const bucket of buckets.values()) {
    const list = [...bucket.books.values()];
    const sorted = [...list].sort(bookPopularity);

    const languageSet = new Set(list.map((b) => b.language).filter(Boolean));
    const languages = ["mr", "hi", "sa", "en", "other"].filter((code) =>
      languageSet.has(code as BookVolume["language"])
    );

    const rated = list.filter((b) => (b.rating || 0) > 0);
    const avgRating = rated.length
      ? rated.reduce((sum, b) => sum + (b.rating || 0), 0) / rated.length
      : 0;
    const totalRatings = list.reduce((sum, b) => sum + (b.ratingsCount || 0), 0);

    // Group by category, preserving the order categories first appeared in
    // the popularity-sorted list so the strongest category leads.
    const groupMap = new Map<
      string,
      { category: string; categoryEn?: string; books: BookVolume[] }
    >();
    for (const book of sorted) {
      const category = (book.category || "ग्रंथ संग्रह").trim();
      let group = groupMap.get(category);
      if (!group) {
        group = { category, categoryEn: book.categoryEn, books: [] };
        groupMap.set(category, group);
      }
      if (!group.categoryEn && book.categoryEn) group.categoryEn = book.categoryEn;
      group.books.push(book);
    }

    const profile = bucket.profile;
    const accent =
      profile?.accent ??
      FALLBACK_ACCENTS[hashString(bucket.slug) % FALLBACK_ACCENTS.length];

    collections.push({
      slug: bucket.slug,
      profile,
      name: bucket.name,
      photo: profile?.photo,
      photoCredit: profile?.photoCredit,
      accent,
      period: profile?.period,
      genres: profile?.genres,
      bio: profile?.bio,
      books: sorted,
      popular: sorted.slice(0, 5),
      groups: [...groupMap.values()],
      languages,
      avgRating,
      totalRatings,
      rank: profile?.rank ?? 999,
      isFallback: !profile,
    });
  }

  // Include admin-added author profiles even before any book is linked to them.
  for (const profile of extraProfiles) {
    if (collections.some((c) => c.slug === profile.slug)) continue;
    const accent =
      profile.accent ?? FALLBACK_ACCENTS[hashString(profile.slug) % FALLBACK_ACCENTS.length];
    collections.push({
      slug: profile.slug,
      profile,
      name: profile.name,
      photo: profile.photo,
      photoCredit: profile.photoCredit,
      accent,
      period: profile.period,
      genres: profile.genres,
      bio: profile.bio,
      books: [],
      popular: [],
      groups: [],
      languages: [],
      avgRating: 0,
      totalRatings: 0,
      rank: profile.rank ?? 500,
      isFallback: false,
    });
  }

  collections.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    if (b.books.length !== a.books.length) return b.books.length - a.books.length;
    return a.name.en.localeCompare(b.name.en);
  });

  return collections;
}

/** First grapheme of a name, used for monogram avatars. */
export function authorInitial(name: string): string {
  const cleaned = name
    .replace(/(श्री\.?|सौ\.?|डॉ\.?|प्रा\.?|प्रो\.?|ॲड\.?|संत|आद्यकवि|महाकवी|Shri|Smt|Mrs|Dr|Prof|Adv|Saint)\s*/gi, "")
    .trim();
  const trimmed = canonAuthorKey(cleaned || name);
  if (!trimmed) return "ल";
  const words = trimmed.split(/\s+/).filter(Boolean);
  // Skip single-letter initials like "M." / "A." / "एम." / "ए."
  const meaningful = words.find((w) => Array.from(w.replace(/\./g, "")).length > 2) || words[0];
  const chars = Array.from(meaningful);
  return chars[0] ?? "ल";
}
