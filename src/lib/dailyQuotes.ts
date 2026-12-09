export interface DailyQuote {
  id: string;
  hindi: string;
  tagline: string;
}

/**
 * Curated daily society & hostel Suvichar thoughts inspired by the classic
 * society blackboard tradition — warm, practical, witty, and encouraging.
 */
export const DAILY_SUVICHAR_QUOTES: DailyQuote[] = [
  {
    id: "sq-1",
    hindi: "छोटी-छोटी खुशियाँ और आपसी सहयोग ही किसी भी घर या हॉस्टल को एक परिवार बनाते हैं।",
    tagline: "एकता और मुस्कान — सुखी निवास की पहचान",
  },
  {
    id: "sq-2",
    hindi: "पानी की एक बूँद बचाना आज की छोटी आदत है, पर कल की सबसे बड़ी बचत है। नल हमेशा समय पर बंद करें।",
    tagline: "जल है तो कल है • जलगृह संदेश",
  },
  {
    id: "sq-3",
    hindi: "सफलता एक दिन में नहीं मिलती, लेकिन हर दिन की ईमानदार मेहनत एक दिन ज़रूर रंग लाती है।",
    tagline: "आज की पढ़ाई, कल की उड़ान",
  },
  {
    id: "sq-4",
    hindi: "अच्छे पड़ोसी और अच्छे रूममेट्स किस्मत से मिलते हैं — उनकी मदद और सम्मान करना न भूलें।",
    tagline: "मिलजुल कर रहें, खुश रहें",
  },
  {
    id: "sq-5",
    hindi: "साफ़ कमरा, शांत मन और समय का सही उपयोग — यही हर सफल विद्यार्थी का असली मंत्र है।",
    tagline: "स्वच्छता और अनुशासन",
  },
  {
    id: "sq-6",
    hindi: "समस्या चाहे कितनी भी बड़ी हो, शांत दिमाग़ और सही बातचीत से हर ताले की चाबी मिल जाती है।",
    tagline: "सोच सकारात्मक रखें",
  },
  {
    id: "sq-7",
    hindi: "किराया समय पर, नियम दिल से और मुस्कान चेहरे पर — यही एक समझदार निवासी की पहचान है।",
    tagline: "सोसायटी सुविचार बोर्ड",
  },
  {
    id: "sq-8",
    hindi: "गलती होने पर बहाने बनाने से बेहतर है, मुस्कराकर उसे सुधार लेना — इंसान वहीं बड़ा बनता है।",
    tagline: "सीखते रहिए, बढ़ते रहिए",
  },
  {
    id: "sq-9",
    hindi: "रात को बत्ती और पंखा बंद करके सोने से सिर्फ़ बिजली नहीं बचती, बल्कि अच्छी आदत भी बनती है।",
    tagline: "समझदारी में ही बचत है",
  },
  {
    id: "sq-10",
    hindi: "मेहनत इतनी ख़ामोशी से करो कि आपकी कामयाबी खुद-ब-खुद सबका दिल जीत ले।",
    tagline: "धैर्य और लगन",
  },
  {
    id: "sq-11",
    hindi: "मुसीबत में जो साथ खड़ा रहे वही सच्चा मित्र है, और जो बिना कहे समझ जाए वही अपना है।",
    tagline: "हॉस्टल दोस्ती ज़िंदाबाद",
  },
  {
    id: "sq-12",
    hindi: "आज का काम कल पर मत टालो, क्योंकि कल के पास भी अपने नए काम पहले से तैयार हैं।",
    tagline: "समय सबसे कीमती है",
  },
  {
    id: "sq-13",
    hindi: "मीठे बोल और थोड़ा सा धैर्य बड़े से बड़े विवाद को भी चुटकियों में सुलझा सकते हैं।",
    tagline: "मधुर वाणी, सुखद वातावरण",
  },
  {
    id: "sq-14",
    hindi: "सुबह जल्दी उठना, थोड़ा व्यायाम और मुस्कुराकर दिन की शुरुआत — पूरे दिन को खास बना देती है।",
    tagline: "शुभ प्रभात • सुविचार",
  },
];

export function getDayIndexForDate(date = new Date()): number {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  return Math.abs(dayOfYear) % DAILY_SUVICHAR_QUOTES.length;
}
