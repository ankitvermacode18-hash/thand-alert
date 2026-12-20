/**
 * Curated offline safety library used when Amazon Bedrock is not configured
 * or unavailable. Content is intentionally conservative and based only on
 * established cold-weather safety guidance.
 */

const DISCLAIMER_HI = 'यह सामान्य सुरक्षा जानकारी है, चिकित्सकीय परामर्श नहीं।';
const DISCLAIMER_EN = 'This is general safety guidance, not medical advice.';
const EMERGENCY_HI = 'आपातकाल में 112 (राष्ट्रीय आपातकालीन सेवा) या 108 (एम्बुलेंस) पर कॉल करें।';
const EMERGENCY_EN = 'In an emergency call 112 (national emergency helpline) or 108 (ambulance).';

export const TOPIC_LABELS = {
  general: { hi: 'शीतलहर सुरक्षा', en: 'Cold-wave safety' },
  elderly: { hi: 'बुज़ुर्गों की देखभाल', en: 'Elderly care' },
  night: { hi: 'रात की सावधानियाँ', en: 'Night-time precautions' },
  children: { hi: 'बच्चों और परिवार की सुरक्षा', en: 'Children & family safety' },
};

const LIBRARY = {
  hi: {
    general: {
      title: 'शीतलहर सुरक्षा चेतावनी',
      tips: [
        'कई परतों में गर्म कपड़े पहनें और सिर, कान, हाथ तथा पैर ढककर रखें।',
        'रात में खुले आसमान या ठंडी जगह पर सोने से बचें; नज़दीकी नाइट शेल्टर या गर्म कमरे में शरण लें।',
        'बंद कमरे में कोयला, लकड़ी या अंगीठी न जलाएँ — इससे कार्बन मोनोऑक्साइड जैसी ज़हरीली गैस बन सकती है।',
        'शराब न पिएँ; ठंड में यह शरीर की गर्मी और तेज़ी से निकालती है।',
        'बुज़ुर्गों, बच्चों और बीमार लोगों को दिन में कम से कम दो बार देखें।',
        'गुनगुना पानी पिएँ, गर्म भोजन करें और मोबाइल चार्ज रखें।',
        'यदि किसी को लगातार कँपकँपी, बोलने में कठिनाई, अत्यधिक उनींदापन या बेहोशी हो, तो तुरंत मदद बुलाएँ।',
      ],
      footer: `${EMERGENCY_HI} ${DISCLAIMER_HI}`,
    },
    elderly: {
      title: 'बुज़ुर्गों को ठंड से बचाएँ',
      tips: [
        'बुज़ुर्गों से रोज़ मिलें या फ़ोन पर हालचाल लें; अकेले रहने वाले पड़ोसियों का विशेष ध्यान रखें।',
        'उन्हें कई परतों में गर्म कपड़े, मोज़े, टोपी और दस्ताने पहनाएँ; रात में अतिरिक्त कंबल दें।',
        'कमरा गर्म रखें पर हल्की हवादारी बनी रहे; बंद कमरे में अंगीठी या कोयला न जलाएँ।',
        'ठंडे पानी से न नहलाएँ; गुनगुने पानी का उपयोग करें और नहाने के बाद तुरंत गर्म कपड़े पहनाएँ।',
        'दवाइयाँ समय पर दें और गर्म भोजन व गर्म पेय दें।',
        'भ्रम, धीमी बोली, लगातार कँपकँपी या असामान्य सुस्ती दिखे तो तुरंत चिकित्सा सहायता लें।',
      ],
      footer: `${EMERGENCY_HI} ${DISCLAIMER_HI}`,
    },
    night: {
      title: 'रात की ठंड में सावधानियाँ',
      tips: [
        'रात में बाहर या खुले में सोने से बचें; नज़दीकी नाइट शेल्टर की जानकारी पहले से लें।',
        'अकेले अंधेरे या सुनसान रास्तों से बचें; रात में यात्रा करते समय किसी भरोसेमंद व्यक्ति को अपनी लोकेशन भेजें।',
        'सिर, कान, गर्दन, हाथ और पैर अच्छी तरह ढकें; गीले कपड़े तुरंत बदलें।',
        'मोबाइल और टॉर्च चार्ज रखें; ज़रूरी दवाइयाँ और थोड़ा गर्म पानी साथ रखें।',
        'ठंड लगने पर शराब के बजाय गुनगुना पानी या गर्म पेय लें।',
        'सुनसान जगह पर कोई व्यक्ति बेहोश या अत्यधिक ठंडा दिखे तो सुरक्षित तरीके से उसे गर्म स्थान पर ले जाएँ और 112 पर कॉल करें।',
      ],
      footer: `${EMERGENCY_HI} ${DISCLAIMER_HI}`,
    },
    children: {
      title: 'बच्चों और परिवार को ठंड से बचाएँ',
      tips: [
        'बच्चों को शाम के बाद लंबे समय तक बाहर न रखें; बाहर जाते समय टोपी, मोज़े और गर्म जैकेट पहनाएँ।',
        'शिशुओं और छोटे बच्चों को कई परतों में गर्म कपड़े पहनाएँ और रात में पर्याप्त कंबल दें।',
        'कमरे को गर्म रखें और बच्चों को खाना पकाने के धुएँ तथा अंगीठी के धुएँ से दूर रखें।',
        'बच्चों को खुले आग या बिजली के हीटर के पास अकेला न छोड़ें।',
        'गर्म पानी और पौष्टिक भोजन दें; बुखार, खाँसी या साँस लेने में तकलीफ़ हो तो चिकित्सक से मिलें।',
        'बच्चों को सिखाएँ कि बहुत ठंड लगने पर तुरंत घर के अंदर जाएँ और बड़ों को बताएँ।',
      ],
      footer: `${EMERGENCY_HI} ${DISCLAIMER_HI}`,
    },
  },
  en: {
    general: {
      title: 'Cold-wave safety alert',
      tips: [
        'Wear several warm layers and cover your head, ears, hands and feet.',
        'Avoid sleeping in the open or in cold spaces at night; use a nearby night shelter or a warm indoor room.',
        'Never burn coal, wood or an angithi in a closed room — it can produce deadly carbon monoxide gas.',
        'Avoid alcohol in the cold; it makes your body lose heat faster.',
        'Check on elderly people, children and anyone who is ill at least twice a day.',
        'Drink warm water, eat hot meals and keep your phone charged.',
        'If someone has persistent shivering, difficulty speaking, extreme drowsiness or unconsciousness, get help immediately.',
      ],
      footer: `${EMERGENCY_EN} ${DISCLAIMER_EN}`,
    },
    elderly: {
      title: 'Protecting elderly people from the cold',
      tips: [
        'Visit or call elderly relatives and neighbours daily; pay extra attention to anyone living alone.',
        'Help them wear several warm layers, socks, a cap and gloves; give extra blankets at night.',
        'Keep their room warm but slightly ventilated; never use a coal fire or angithi in a closed room.',
        'Avoid cold baths; use lukewarm water and dress them warmly straight after.',
        'Ensure medicines are taken on time and that they get hot meals and warm drinks.',
        'If you notice confusion, slow speech, constant shivering or unusual drowsiness, seek medical help immediately.',
      ],
      footer: `${EMERGENCY_EN} ${DISCLAIMER_EN}`,
    },
    night: {
      title: 'Staying safe on cold nights',
      tips: [
        'Avoid staying or sleeping outside at night; find a nearby night shelter in advance.',
        'Avoid isolated routes alone after dark; share your live location with someone you trust when travelling.',
        'Cover your head, ears, neck, hands and feet well, and change out of wet clothes immediately.',
        'Keep your phone and a torch charged, and carry essential medicines and some warm water.',
        'If you feel cold, choose warm water or a hot drink instead of alcohol.',
        'If you find someone unconscious or extremely cold in a lonely place, move them to a warm space if it is safe and call 112.',
      ],
      footer: `${EMERGENCY_EN} ${DISCLAIMER_EN}`,
    },
    children: {
      title: 'Protecting children and families from the cold',
      tips: [
        'Keep children indoors after dark; when they go out, dress them in a cap, socks and a warm jacket.',
        'Dress infants and young children in multiple warm layers and give enough blankets at night.',
        'Keep rooms warm and keep children away from cooking smoke and angithi fumes.',
        'Never leave children alone near open flames or electric heaters.',
        'Give warm water and nutritious food; see a doctor if a child has fever, cough or breathing trouble.',
        'Teach children to go indoors and tell an adult as soon as they feel very cold.',
      ],
      footer: `${EMERGENCY_EN} ${DISCLAIMER_EN}`,
    },
  },
};

export function getOfflineAlert(language = 'hi', topic = 'general') {
  const lang = LIBRARY[language] ? language : 'hi';
  const content = LIBRARY[lang][topic] || LIBRARY[lang].general;
  const text = [content.title, '', ...content.tips.map((t, i) => `${i + 1}. ${t}`), '', content.footer].join('\n');
  return {
    title: content.title,
    text,
    source: 'offline',
    sourceLabel: 'Offline safety library (curated, not AI-generated)',
    language: lang,
    topic,
    generatedAt: new Date().toISOString(),
  };
}

export const SAFETY_NOTICE = {
  hi: 'यह सामान्य सुरक्षा जानकारी है, चिकित्सकीय परामर्श नहीं। आपातकाल में 112 या 108 पर कॉल करें।',
  en: 'This is general safety guidance, not medical advice. In an emergency call 112 or 108.',
};
