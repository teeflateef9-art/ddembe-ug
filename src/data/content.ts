import type {
  AlarmLevel,
  ConstitutionArticle,
  DirectoryHotline,
  RightsScenario,
} from '../types/app';

export const APP_MOTTO = 'Uganda yaffe';

export const BUILDER_INFO = {
  name: 'Latif',
  phoneDisplay: '0740394550',
  phoneIntl: '+256740394550',
  whatsappUrl:
    'https://wa.me/256740394550?text=Hello%20Latif%2C%20I%20am%20reaching%20out%20about%20the%20Ddembe%20(Uganda%20yaffe)%20app.',
};

export const LEGAL_DISCLAIMER = {
  heading: {
    en: 'Legal Disclaimer & Privacy Notice',
    lg: 'Okumanyisa kw’Amateeka n’Ekyama',
  },
  paragraphs: [
    {
      en: 'Public Legal Education Only: Ddembe (Uganda yaffe) is an independent civic education and personal safety tool built by Latif. It is not a law firm, government agency, police service, or substitute for formal advice from a qualified advocate.',
      lg: 'Okuyigiriza Abantu Eddembe: Ddembe (Uganda yaffe) kitabo kya kumanyisa abantu eddembe n’obukuumi ekyakolebwa Latif. Si ofiisi ya bannamateeka, gavumenti, oba poliisi era tekidda mu kifo kya munnamateeka.',
    },
    {
      en: 'Emergency Calls & SMS Limits: One-tap dialing relies on your mobile carrier. Web apps cannot transmit silent background SMS without user confirmation—SOS opens your phone’s native messaging app pre-filled with GPS coordinates when available.',
      lg: 'Essimu ne SMS ez’Amangu: Okukuba essimu kyesigama ku mukutu gwo ogw’essimu. App za browser tezisobola kuweereza SMS mu kasirise awatali kukakasa kwo—SOS eggulawo SMS yo ng’eriko we oli.',
    },
    {
      en: 'Privacy & Evidence Vault: Audio recordings stay privately on your device inside browser storage (IndexedDB). Optional Google sign-in syncs only recording metadata, SHA-256 verification hashes, contacts, and checklists to your private account.',
      lg: 'Ekyama n’Amaloboozi: Amaloboozi gasigala ku ssimu yo mu kasirise (IndexedDB). Bw’oyingira ne Google, ku cloud kugendayo metadata, SHA-256 hash, nnamba zo, n’ebiwandiiko by’okwetegeka byokka.',
    },
    {
      en: 'Verify Current Law & Hotlines: Statutes, court procedures, filing deadlines (such as EACJ 2-month rules), and hotline operating hours may change. Always confirm current requirements with a licensed lawyer or the official institution directly.',
      lg: 'Kakasa Amateeka ne Nnamba: Amateeka, ebiro by’okuloopa (nga emyezi 2 mu EACJ), n’essaawa za nnamba biyinza okukyuka. Buli kiseera kakasa ne munnamateeka oba ekitongole ekikwatibwako.',
    },
  ],
  lastVerified: {
    en: 'Uganda hotline directory cross-checked against official government & institutional portals (December 2026).',
    lg: 'Nnamba za Uganda zikebereddwa ku mikutu emitongole gya gavumenti n’ebitongole (Desemba 2026).',
  },
};

export const ALARM_LEVELS: {
  id: AlarmLevel;
  label: { en: string; lg: string };
  description: { en: string; lg: string };
}[] = [
  {
    id: 'discreet',
    label: { en: 'Discreet Check-In', lg: 'Okukebera mu kasirise' },
    description: {
      en: 'Soft low pulse for quiet attention without drawing notice.',
      lg: 'Eddoboozi eggonvu eritalabika nnyo mu bantu.',
    },
  },
  {
    id: 'caution',
    label: { en: 'Caution Alert', lg: 'Okulabula okwangu' },
    description: {
      en: 'Measured dual-tone chime for escalating stops or roadblocks.',
      lg: 'Akagoma k’okulabula bw’oba oyimiriziddwa ku kkubo.',
    },
  },
  {
    id: 'panic',
    label: { en: 'High-Alert Siren', lg: 'Alamu y’akabi ennyo' },
    description: {
      en: 'Loud alternating siren to deter threats and draw nearby help.',
      lg: 'Eddoboozi eddene ery’okuyita obuyambi mangu.',
    },
  },
  {
    id: 'distress',
    label: { en: 'SOS Distress Beacon', lg: 'Akabonero ka SOS' },
    description: {
      en: 'Repeating Morse SOS signal (... --- ...) for urgent rescue.',
      lg: 'Akabonero ka SOS ak’amangu okuyita abayambi.',
    },
  },
];

export const DEFAULT_VOICE_KEYWORDS = ['help me', 'emergency', 'sos', 'nnyamba', 'akabi', 'poliisi'];

export const RIGHTS_SCENARIOS: RightsScenario[] = [
  {
    id: 'street-stop',
    number: '01',
    title: {
      en: 'Stopped on the Street',
      lg: 'Okuyimirizibwa ku kkubo',
    },
    summary: {
      en: 'Stay calm, keep your hands visible, and politely ask whether you are free to leave or being lawfully detained.',
      lg: 'Kakkana, laganga emikono gyo, era obuuze mu buwombeefu oba osobola okugenda oba oli mu kukwatibwa mu mateeka.',
    },
    articles: ['Article 23', 'Article 24', 'Article 27'],
    sayThis: [
      {
        en: '“Officer, am I free to leave, or am I under arrest?”',
        lg: '“Muserikale, nsobola okugenda oba onkwata?”',
      },
      {
        en: '“Please show me your official identification.”',
        lg: '“Nsaba ondeetere oba ondage ekikakasa nti oli muserikale.”',
      },
      {
        en: '“I do not consent to a search of my bag or phone without a lawful reason or warrant.”',
        lg: '“Sikkirizza okwaza ensawo yange oba essimu yange awatali nsonga y’amateeka oba waranti.”',
      },
    ],
    doNotDo: [
      {
        en: 'Do not run, push, or physically resist an officer.',
        lg: 'Todduka, tosindika, era tolwana na muserikale.',
      },
      {
        en: 'Do not argue angrily or insult officers.',
        lg: 'Tokubagana mpaka mu busungu oba okuleekaana.',
      },
      {
        en: 'Do not unlock or hand over phone passwords unless legally ordered by a court.',
        lg: 'Toggyako ssimu password oba okuwaayo pasiwadi nga tewali kiragiro kya kkooti.',
      },
    ],
    checklist: [
      {
        id: 'street-1',
        text: {
          en: 'Stop safely in a well-lit public area with witnesses nearby if possible.',
          lg: 'Yimirira mu kifo ekirina ekitangaala awali abantu abalaba bwe kiba kisoboka.',
        },
      },
      {
        id: 'street-2',
        text: {
          en: 'Start discreet audio recording and send your live location to a trusted contact.',
          lg: 'Tandika okukwata amaloboozi mu kasirise era oweereze we oli eri omuntu gwe weesiga.',
        },
      },
      {
        id: 'street-3',
        text: {
          en: 'Ask politely for the officer’s name, badge number, and station.',
          lg: 'Buuza mu buwombeefu erinnya ly’omuserikale, nnamba ye, ne poliisi gy’ava.',
        },
      },
      {
        id: 'street-4',
        text: {
          en: 'Note the date, time, patrol vehicle plate, and exact street location.',
          lg: 'Jjukira oba wandiika olunaku, essaawa, nnamba y’emmotoka ya poliisi, n’ekifo.',
        },
      },
    ],
  },
  {
    id: 'traffic-stop',
    number: '02',
    title: {
      en: 'Traffic Stop & Roadblock',
      lg: 'Okuyimirizibwa mu mmotoka',
    },
    summary: {
      en: 'Pull over safely, keep engine off, show required driving documents, and refuse illegal cash bribes calmly.',
      lg: 'Sembera ku mabbali g’ekkubo, zikiza yingini, laga ebiwandiiko eby’emateeka, era ogobe enguzi mu bukkakkamu.',
    },
    articles: ['Article 23', 'Article 27', 'Article 29'],
    sayThis: [
      {
        en: '“Here is my driving permit and vehicle license. What offense am I stopped for?”',
        lg: '“Wano waliwo pamiti yange n’ebiwandiiko by’emmotoka. Musango ki ogumpimirizza?”',
      },
      {
        en: '“Please issue an official Express Penalty ticket if there is a traffic offense.”',
        lg: '“Nsaba ompe tiketi entongole ey’engassi bwe waba waliwo omusango gw’oku nguudo.”',
      },
    ],
    doNotDo: [
      {
        en: 'Do not pay cash directly to any officer on the roadside.',
        lg: 'Towa ssente mu ngalo z’omuserikale ku mabbali g’ekkubo.',
      },
      {
        en: 'Do not drive away before being formally cleared.',
        lg: 'Tovuga mmotoka okudduka nga tebannakukkiriza.',
      },
    ],
    checklist: [
      {
        id: 'traffic-1',
        text: {
          en: 'Indicate, pull cleanly off the lane, turn on hazard lights, and switch off the engine.',
          lg: 'Teekaako sitokisi, sembera ku mabbali, teekaako amataala ga hazard, era zikiza yingini.',
        },
      },
      {
        id: 'traffic-2',
        text: {
          en: 'Keep both hands on the steering wheel and turn on the cabin light at night.',
          lg: 'Teeka emikono gyombi ku siteringi era ogule ettaala y’omunda bw’eba ekiro.',
        },
      },
      {
        id: 'traffic-3',
        text: {
          en: 'Present driving permit, third-party insurance, and logbook copy calmly.',
          lg: 'Laga pamiti y’okuvuga, yinsuwa, ne kkopi y’ebiwandiiko by’emmotoka.',
        },
      },
      {
        id: 'traffic-4',
        text: {
          en: 'Record the patrol vehicle number and ticket reference if fined.',
          lg: 'Wandiika nnamba y’emmotoka ya poliisi ne nnamba ya tiketi bw’oba owaddwa engassi.',
        },
      },
    ],
  },
  {
    id: 'arrest',
    number: '03',
    title: {
      en: 'Arrest & Detention',
      lg: 'Okukwatibwa n’okusibibwa',
    },
    summary: {
      en: 'Under Article 23, you must be told why you are arrested in a language you understand and brought to court within 48 hours.',
      lg: 'Okusinziira ku Nnyingo 23, balina okukubuulira ensonga lwaki okwatibwa mu lulimi lw’otegeera era bakutwale mu kkooti mu ssaawa 48.',
    },
    articles: ['Article 23', 'Article 24', 'Article 28'],
    sayThis: [
      {
        en: '“Please tell me the exact reason for my arrest and which police station you are taking me to.”',
        lg: '“Nsaba ombuulire ensonga entuufu lwaki onkwata ne poliisi gy’ontwala.”',
      },
      {
        en: '“I wish to remain silent until my lawyer is present.”',
        lg: '“Nsaba kusirika okutuusa munnamateeka wange lw’anaatuuka.”',
      },
      {
        en: '“Under Article 23, I request permission to notify my next of kin and my lawyer.”',
        lg: '“Okusinziira ku Nnyingo 23, nsaba okuyita ab’eŋŋanda zange ne munnamateeka wange.”',
      },
    ],
    doNotDo: [
      {
        en: 'Do not sign any blank paper or written statement you have not read and understood.',
        lg: 'Tossa mukono ku lupapula lwereere oba sitetimenti gy’otasomye na kutegeera.',
      },
      {
        en: 'Do not agree to bribes or informal “settlements” for release.',
        lg: 'Tokkiriza kowaayo enguzi okuyimbulwa.',
      },
    ],
    checklist: [
      {
        id: 'arrest-1',
        text: {
          en: 'Trigger the SOS panic alert so family receives your last GPS location immediately.',
          lg: 'Nyiga bbaatani ya SOS ab’omu maka bo bafune we oli mangu.',
        },
      },
      {
        id: 'arrest-2',
        text: {
          en: 'Listen carefully for the exact charge and station name and repeat it aloud for witnesses.',
          lg: 'Wuliriza omusango n’erinnya lya poliisi era obiddemu mu ddoboozi eriwulikika.',
        },
      },
      {
        id: 'arrest-3',
        text: {
          en: 'Ask to inform your next of kin, your lawyer, and request medical care if injured.',
          lg: 'Saba okutegeeza ab’eŋŋanda, munnamateeka, n’okufuna obujjanjabi bw’oba ofunye ebiwundu.',
        },
      },
      {
        id: 'arrest-4',
        text: {
          en: 'Track the 48-hour constitutional limit from the exact minute of arrest.',
          lg: 'Bala essaawa 48 ez’omu Ssemateeka okuva ddala ku dakiika gye wakwatibwako.',
        },
      },
      {
        id: 'arrest-5',
        text: {
          en: 'Request an official inventory receipt for every personal item taken (phone, wallet, ID).',
          lg: 'Saba lisiiti eraga ebintu byo byonna ebitwaliddwa (essimu, wallet, endagamuntu).',
        },
      },
    ],
  },
  {
    id: 'home-search',
    number: '04',
    title: {
      en: 'Home or Premises Search',
      lg: 'Okwazibwa kw’amaka',
    },
    summary: {
      en: 'Article 27 protects your home and privacy. Demand a valid signed search warrant and independent local witnesses.',
      lg: 'Ennyingo 27 ekuuma amaka go n’ekyama kyo. Saba waranti y’okwaza eteereddwako omukono n’abajulizi ab’omu kitundu.',
    },
    articles: ['Article 27', 'Article 23'],
    sayThis: [
      {
        en: '“May I inspect and photograph your search warrant and ID before you enter?”',
        lg: '“Nsobola okulaba n’okukuba ekifaananyi waranti yammwe n’endagamuntu nga temunnayingira?”',
      },
      {
        en: '“Please wait for our LC chairperson or a neighbor witness before searching.”',
        lg: '“Nsaba mulindeko Ssentebe wa LC oba muliraanwa okubeerawo ng’omujulizi.”',
      },
    ],
    doNotDo: [
      {
        en: 'Do not leave officers unattended in different rooms simultaneously.',
        lg: 'Toleka baserikale bokka mu bisenge eby’enjawulo omulundi gumu.',
      },
      {
        en: 'Do not sign a seizure list that omits items or lists items that were not yours.',
        lg: 'Tossa mukono ku lukalala lw’ebintu ebitwaliddwa bwe luba luliko ensobi.',
      },
    ],
    checklist: [
      {
        id: 'home-1',
        text: {
          en: 'Verify the warrant states your correct name, address, date, and magistrate signature.',
          lg: 'Kakasa nti waranti eriko erinnya lyo, endagiriro, olunaku, n’omukono gw’omulamuzi.',
        },
      },
      {
        id: 'home-2',
        text: {
          en: 'Call at least one neighbor or local council leader (LC1) to witness the entire search.',
          lg: 'Yita muliraanwa oba omukulembeze wa LC1 okubeerawo ng’omujulizi.',
        },
      },
      {
        id: 'home-3',
        text: {
          en: 'Request that officers be searched lightly before entering to prevent planted items.',
          lg: 'Saba abaserikale balage nti tewali kintu kye bayingiza nakyo okwewala okuteekawo ebitali byo.',
        },
      },
      {
        id: 'home-4',
        text: {
          en: 'Demand a signed receipt listing every single item removed from your premises.',
          lg: 'Saba lisiiti eriko omukono eraga buli kintu kyonna ekitwaliddwa mu maka go.',
        },
      },
    ],
  },
  {
    id: 'police-station',
    number: '05',
    title: {
      en: 'At the Police Station',
      lg: 'Eddembe lyo ku poliisi',
    },
    summary: {
      en: 'Police bond is FREE under Uganda law. Any confession obtained under torture is strictly inadmissible in court.',
      lg: 'Bond ya poliisi ya BWEEREERE mu mateeka ga Uganda. Sitetimenti yonna eyiggibwa mu kutulugunyizibwa tekkirizibwa mu kkooti.',
    },
    articles: ['Article 23', 'Article 24', 'Torture Act 2012'],
    sayThis: [
      {
        en: '“I would like to apply for police bond. I understand police bond is free.”',
        lg: '“Njagala okusaba bond ya poliisi. Mmanyi nti bond ya poliisi ya bweereere.”',
      },
      {
        en: '“Please provide an interpreter in Luganda so I understand every word.”',
        lg: '“Nsaba mumpe omutaputa mu Luganda nsobole okutegeera buli kigambo.”',
      },
    ],
    doNotDo: [
      {
        en: 'Never pay anyone cash for a “police bond fee.” Ask for the Officer in Charge (OC).',
        lg: 'Tosasula muntu yenna ssente za “bond ya poliisi.” Saba okulaba akulira poliisi (OC).',
      },
    ],
    checklist: [
      {
        id: 'station-1',
        text: {
          en: 'Ensure your entry is logged in the Station Diary (SD) and get the reference number.',
          lg: 'Kakasa nti oyingiziddwa mu kitabo kya poliisi (SD Reference) era ofune nnamba.',
        },
      },
      {
        id: 'station-2',
        text: {
          en: 'Quick-dial Uganda Law Society Legal Aid (0800 355 355), FHRI (0800 100 016), or LASPNET (0800 100 155).',
          lg: 'Kuba ku ssimu ya bweereere eya ULS (0800 355 355), FHRI (0800 100 016), oba LASPNET (0800 100 155).',
        },
      },
      {
        id: 'station-3',
        text: {
          en: 'Insist on writing your statement in the presence of your lawyer or trusted person.',
          lg: 'Saba okuwandiika sitetimenti yo nga munnamateeka wo oba omuntu gwe weesiga aliwo.',
        },
      },
      {
        id: 'station-4',
        text: {
          en: 'If held beyond 48 hours without court charge, ask your family to contact UHRC (0800 100 766).',
          lg: 'Bwe bakuuma okusukka essaawa 48, ab’omu maka bo bakubire UHRC ku 0800 100 766.',
        },
      },
    ],
  },
  {
    id: 'assembly',
    number: '06',
    title: {
      en: 'Peaceful Assembly & Movement',
      lg: 'Okukungaana mu mirembe',
    },
    summary: {
      en: 'In 2020 the Constitutional Court struck down POMA Section 8: citizens do not need police permission to hold peaceful gatherings.',
      lg: 'Mu 2020 Kkooti ya Ssemateeka yasazaamu Section 8 ya POMA: abantu tebeetaaga lukusa lwa poliisi okukungaana mu mirembe.',
    },
    articles: ['Article 29', 'POMA Ruling 2020', 'Article 50'],
    sayThis: [
      {
        en: '“We are gathering peacefully and unarmed under Article 29 of the Constitution.”',
        lg: '“Tukungaanye mu mirembe awatali byakulwanyisa okusinziira ku Nnyingo 29 eya Ssemateeka.”',
      },
    ],
    doNotDo: [
      {
        en: 'Do not carry weapons or throw objects that escalate force.',
        lg: 'Totwala byakulwanyisa oba okusuula ebintu ebiyinza okuleeta obuvuyo.',
      },
    ],
    checklist: [
      {
        id: 'assembly-1',
        text: {
          en: 'Carry ID, water, emergency contact written on paper, and keep your phone charged.',
          lg: 'Twala endagamuntu, amazzi, nnamba z’ab’amangu ku lupapula, n’essimu ng’ejjudde.',
        },
      },
      {
        id: 'assembly-2',
        text: {
          en: 'Pair with a trusted buddy and share regular check-in timestamps with family.',
          lg: 'Tambula n’omuntu gwe weesiga era muweereze amawulire buli kaseera.',
        },
      },
      {
        id: 'assembly-3',
        text: {
          en: 'Use discreet audio recording and document any unlawful force safely from a distance.',
          lg: 'Kwata amaloboozi mu kasirise era okwate obujulizi bw’okukozesa amaanyi agatali ga mateeka.',
        },
      },
    ],
  },
  {
    id: 'filing-complaint',
    number: '07',
    title: {
      en: 'Holding Officials Accountable',
      lg: 'Okuloopa n’okufuna obwenkanya',
    },
    summary: {
      en: 'Escalate rights violations lawfully from evidence collection to Ugandan courts (personal officer liability), EACJ, ACHPR, and UN mechanisms.',
      lg: 'Lopa okutyoboola eddembe mu mateeka okuva ku bujulizi, kkooti za Uganda, okutuuka ku EACJ, ACHPR, ne UN.',
    },
    articles: ['Enforcement Act 2019', 'EACJ Art. 30', 'ACHPR'],
    sayThis: [
      {
        en: '“Under Section 10 of the Human Rights (Enforcement) Act, public officers are personally liable for violations.”',
        lg: '“Okusinziira ku Section 10 eya Human Rights (Enforcement) Act, abaserikale bawabibwa ssekinnoomu.”',
      },
    ],
    doNotDo: [
      {
        en: 'Do not discard torn clothes, medical prescriptions, or original recordings before seeing a lawyer.',
        lg: 'Tosuula bbaluwa za ddwaaliro oba amaloboozi agasooka nga tonnalaba munnamateeka.',
      },
    ],
    checklist: [
      {
        id: 'complaint-1',
        text: {
          en: 'Preserve audio evidence (with SHA-256 hash), medical records, photos, and witness contacts immediately.',
          lg: 'Kuuma amaloboozi, ebbaluwa z’eddwaaliro, ebifaananyi, n’amannya g’abajulizi amangu.',
        },
      },
      {
        id: 'complaint-2',
        text: {
          en: 'If tortured or injured, seek independent medical care and call ACTV (0800 202 791) and UHRC (0800 100 766).',
          lg: 'Bw’oba otulugunyiziddwa, funa obujjanjabi era okubire ACTV (0800 202 791) ne UHRC (0800 100 766).',
        },
      },
      {
        id: 'complaint-3',
        text: {
          en: 'Consult ULS Legal Aid (0800 355 355), FHRI (0800 100 016), or LASPNET (0800 100 155) to file in Magistrate or High Court under the 2019 Act.',
          lg: 'Kwatagana ne ULS (0800 355 355), FHRI (0800 100 016), oba LASPNET (0800 100 155) okuwaaba mu kkooti.',
        },
      },
      {
        id: 'complaint-4',
        text: {
          en: 'If domestic remedies fail or are blocked, work with a lawyer to refer the matter to the East African Court of Justice (Arusha) or ACHPR (Banjul).',
          lg: 'Bwe kiba tekiwedde mu Uganda, munnamateeka asobola okutwala ensonga mu EACJ (Arusha) oba ACHPR (Banjul).',
        },
      },
    ],
  },
];

export const CONSTITUTION_ARTICLES: ConstitutionArticle[] = [
  // Core Constitutional Liberty & Citizen Power
  {
    id: 'art-1',
    articleNumber: 'Article 1',
    category: 'civic-power',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Sovereignty of the People',
      lg: 'Amaanyi gonna ga Bannayuganda',
    },
    summary: {
      en: 'All power belongs to the people of Uganda, who exercise authority in accordance with the Constitution.',
      lg: 'Amaanyi gonna ga bantu ba Uganda era bagakozesa nga bagoberera Ssemateeka.',
    },
    keyProvision: {
      en: 'Article 1(1)–(3): All power belongs to the people who shall exercise their sovereignty in accordance with this Constitution. All authority in the State emanates from the people of Uganda.',
      lg: 'Ennyingo 1(1)–(3): Amaanyi gonna ga bantu era buli buyinza mu ggwanga buva mu bantu ba Uganda.',
    },
    practicalTip: {
      en: 'Public officials and security personnel are servants of the people exercising delegated authority strictly within the law.',
      lg: 'Abakulu ba gavumenti n’abaserikale baweereza abantu okusinziira ku mateeka.',
    },
  },
  {
    id: 'art-2',
    articleNumber: 'Article 2',
    category: 'civic-power',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Supremacy of the Constitution',
      lg: 'Ssemateeka ye asinga amateeka gonna',
    },
    summary: {
      en: 'The Constitution is the supreme law of Uganda. Any law or custom inconsistent with it is void.',
      lg: 'Ssemateeka ye asinga. Etteeka oba ekiragiro kyonna ekimukontana nakyo tekyakola.',
    },
    keyProvision: {
      en: 'Article 2(1)–(2): This Constitution is the supreme law of Uganda and shall have binding force on all authorities and persons throughout Uganda. Any other law inconsistent with it shall, to the extent of the inconsistency, be void.',
      lg: 'Ennyingo 2(1)–(2): Ssemateeka y’alamula buli muntu n’ekitongole. Ekiragiro kyonna ekimukontana nakyo kifuuka bwereere.',
    },
    practicalTip: {
      en: 'No internal directive, verbal order, or bylaw can lawfully override a constitutional right.',
      lg: 'Tewali kiragiro kya munda oba kigambo kya mukulu kiyinza kusazaamu ddembe lya Ssemateeka.',
    },
  },
  {
    id: 'art-3',
    articleNumber: 'Article 3',
    category: 'civic-power',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Defense of the Constitution',
      lg: 'Okukuuma Ssemateeka',
    },
    summary: {
      en: 'Every citizen has the duty to defend the Constitution through lawful, peaceful means and resist unconstitutional overthrow.',
      lg: 'Buli munnansi alina obuvunaanyizibwa okukuuma Ssemateeka mu mateeka n’emirembe.',
    },
    keyProvision: {
      en: 'Article 3(4): All citizens of Uganda shall have the right and duty at all times to defend this Constitution, and in particular, to resist any person or group seeking to overthrow the established constitutional order.',
      lg: 'Ennyingo 3(4): Buli Munnayuganda alina eddembe n’obuvunaanyizibwa okukuuma Ssemateeka buli kiseera.',
    },
    practicalTip: {
      en: 'Defending the Constitution lawfully includes civic education, peaceful assembly, documenting abuses, and filing court petitions.',
      lg: 'Okukuuma Ssemateeka mu mateeka kuzingiramu okuyigiriza abantu, okukungaana mu mirembe, n’okugenda mu kkooti.',
    },
  },
  {
    id: 'art-21',
    articleNumber: 'Article 21',
    category: 'civic-power',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Equality & Freedom from Discrimination',
      lg: 'Okwenkanankana n’obutakola busosoze',
    },
    summary: {
      en: 'All persons are equal before and under the law regardless of sex, tribe, political opinion, religion, or social standing.',
      lg: 'Abantu bonna benkanankana mu maaso g’amateeka awatali busosoze bwa ggwanga, diini, oba ebyobufuzi.',
    },
    keyProvision: {
      en: 'Article 21(1)–(2): All persons are equal before and under the law in all spheres of political, economic, social and cultural life. A person shall not be discriminated against on the ground of sex, race, colour, ethnic origin, tribe, birth, creed or religion, social or economic standing, political opinion or disability.',
      lg: 'Ennyingo 21(1)–(2): Tewali muntu asosolwa olw’eggwanga, obusibe, eddiini, obulemu, oba endowooza ye ey’ebyobufuzi.',
    },
    practicalTip: {
      en: 'The law must be applied identically whether you support the ruling party, opposition, or no party.',
      lg: 'Amateeka galina okukola kyenkanyi ku buli muntu awatali kusosola.',
    },
  },
  {
    id: 'art-23',
    articleNumber: 'Article 23',
    category: 'liberty',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Protection of Personal Liberty',
      lg: 'Okukuuma eddembe ly’omuntu ssekinnoomu',
    },
    summary: {
      en: 'Guarantees the 48-hour rule, notification of arrest reason in a language understood, lawyer access, next of kin, and medical care.',
      lg: 'Ekakasa etteeka ly’essaawa 48, okutegeezebwa ensonga mu lulimi lw’otegeera, munnamateeka, n’obujjanjabi.',
    },
    keyProvision: {
      en: 'Article 23(3)–(5): Anyone arrested must be informed immediately, in a language they understand, of the reasons for arrest and their right to a lawyer. They must be brought to court within 48 hours, and next of kin, lawyer, and medical treatment must be granted.',
      lg: 'Ennyingo 23(3)–(5): Buli akwatibwa alina okutegeezebwa amangu mu lulimi lw’ategeera ensonga lwaki akwatiddwa. Alina okutwalibwa mu kkooti mu ssaawa 48 era akkirizibwe okuyita ab’eŋŋanda, munnamateeka, n’obujjanjabi.',
    },
    practicalTip: {
      en: 'Write down or tell a witness the exact minute of arrest. Holding anyone beyond 48 hours without court production violates Article 23(4).',
      lg: 'Wandiika eddakiika entuufu gye wakwatibwako. Okusibwa okusukka essaawa 48 kumenya Ennyingo 23(4).',
    },
  },
  {
    id: 'art-24',
    articleNumber: 'Article 24',
    category: 'dignity',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Human Dignity & No Torture',
      lg: 'Ekitiibwa ky’omuntu n’okuziyiza okutulugunyizibwa',
    },
    summary: {
      en: 'Absolute prohibition against torture or cruel, inhuman, or degrading treatment or punishment.',
      lg: 'Tewali muntu yenna alina kutulugunyizibwa oba okukwatibwa mu ngeri etali ya buntu.',
    },
    keyProvision: {
      en: 'Article 24 (Read with Article 44): Freedom from torture and cruel, inhuman or degrading treatment is absolute and non-derogable — it can never be suspended, even during an emergency.',
      lg: 'Ennyingo 24 (awamu n’Ennyingo 44): Eddembe obutatulugunyizibwa lya nkalakkalira — teriyinza kuggyibwawo ne mu biseera eby’akabi.',
    },
    practicalTip: {
      en: 'Preserve medical notes, injury photos, witness contacts, and audio recordings, then report to UHRC (0800 100 766) or ACTV (0800 202 791).',
      lg: 'Kuuma ebbaluwa z’eddwaaliro, ebifaananyi, n’amaloboozi, olwo oloopere UHRC (0800 100 766) oba ACTV (0800 202 791).',
    },
  },
  {
    id: 'art-26',
    articleNumber: 'Article 26',
    category: 'privacy',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Protection from Deprivation of Property',
      lg: 'Okukuuma ebyobugagga by’omuntu',
    },
    summary: {
      en: 'No person may be compulsorily deprived of land or property without prompt, fair, and adequate prior compensation.',
      lg: 'Tewali muntu ayinza kuggyibwako ettaka oba ebintu bye awatali kuliyirirwa okw’obwenkanya okusooka.',
    },
    keyProvision: {
      en: 'Article 26(2): No person shall be compulsorily deprived of property except in strict public interest with prompt payment of fair and adequate compensation prior to taking possession, plus a right of access to court.',
      lg: 'Ennyingo 26(2): Okutwala ebintu oba ettaka kukolebwa nga waliwo ensonga y’eggwanga n’okuliyirira okw’amangu okw’obwenkanya.',
    },
    practicalTip: {
      en: 'Never surrender land titles or property without verified legal process and court oversight.',
      lg: 'Towaayo ekyapa oba ebintu byo awatali mitendera gy’amateeka.',
    },
  },
  {
    id: 'art-27',
    articleNumber: 'Article 27',
    category: 'privacy',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Right to Privacy of Person & Home',
      lg: 'Eddembe ly’ekyama mu muntu n’amaka',
    },
    summary: {
      en: 'Protects every person against unlawful search of their person, home, correspondence, communication, or property.',
      lg: 'Ekuuma buli muntu okuva ku kwazibwa okumenya amateeka okw’omubiri gwe, amaka ge, n’empuliziganya ye.',
    },
    keyProvision: {
      en: 'Article 27(1)–(2): No person shall be subjected to unlawful search of the person, home or other property, or unlawful entry into premises. Privacy of correspondence and communication is protected.',
      lg: 'Ennyingo 27(1)–(2): Tewali muntu alina kwazibwa mu bukyamu oba okuyingira mu maka ge awatali lukusa lw’amateeka.',
    },
    practicalTip: {
      en: 'Ask to inspect a magistrate-signed search warrant and require independent local witnesses (LC1 or neighbor).',
      lg: 'Saba okulaba waranti eteereddwako omukono gw’omulamuzi n’abajulizi ab’omu kitundu.',
    },
  },
  {
    id: 'art-28',
    articleNumber: 'Article 28',
    category: 'fair-hearing',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Right to a Fair Hearing',
      lg: 'Eddembe ly’okufuna omusango ogw’obwenkanya',
    },
    summary: {
      en: 'Guarantees presumption of innocence, adequate defense time, an interpreter, and legal representation.',
      lg: 'Ekakasa okutwalibwa ng’atalina musango okutuusa ng’okakasiddwa, omutaputa, ne munnamateeka.',
    },
    keyProvision: {
      en: 'Article 28(3): Every person charged with a criminal offense shall be presumed innocent until proved or pleaded guilty, informed of the charge in detail, and given a free interpreter if needed.',
      lg: 'Ennyingo 28(3): Buli avunaanibwa alowoozebwa nti talina musango okutuusa ng’akakasiddwa, era aweebwe omutaputa ku bweereere.',
    },
    practicalTip: {
      en: 'You have the constitutional right to remain silent and apply for bail.',
      lg: 'Olina eddembe okusirika n’okusaba okweyimirirwa (bail).',
    },
  },
  {
    id: 'art-29',
    articleNumber: 'Article 29',
    category: 'freedoms',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Freedom of Speech, Assembly & Movement',
      lg: 'Eddembe ly’okwogera, okukungaana n’okutambula',
    },
    summary: {
      en: 'Protects freedom of conscience, expression, press, peaceful assembly, association, and movement throughout Uganda.',
      lg: 'Ekuuma eddembe ly’okwogera, eby’amawulire, okukungaana mu mirembe, okwegatta, n’okutambula.',
    },
    keyProvision: {
      en: 'Article 29(1): Every person shall have the right to freedom of speech and expression, to assemble and demonstrate together with others peacefully and unarmed, and to move freely throughout Uganda.',
      lg: 'Ennyingo 29(1): Buli muntu alina eddembe okwogera, okukungaana mu mirembe nga talina byakulwanyisa, n’okutambula mu Uganda.',
    },
    practicalTip: {
      en: 'Keep gatherings strictly unarmed and peaceful so your constitutional protection remains indisputable.',
      lg: 'Kuuma okukungaana nga kwa mirembe era nga temulina byakulwanyisa.',
    },
  },
  {
    id: 'art-38',
    articleNumber: 'Article 38',
    category: 'civic-power',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Civic Rights & Public Participation',
      lg: 'Eddembe ly’okwetaba mu by’eggwanga',
    },
    summary: {
      en: 'Every Ugandan citizen has the right to participate in government affairs and lawful civic activities.',
      lg: 'Buli Munnayuganda alina eddembe okwetaba mu nsonga za gavumenti n’emirimu gy’obulungi bw’eggwanga.',
    },
    keyProvision: {
      en: 'Article 38(1)–(2): Every Uganda citizen has the right to participate in the affairs of government, individually or through his or her representatives, and to participate in peaceful activities to influence the policies of government.',
      lg: 'Ennyingo 38(1)–(2): Buli munnansi asobola okwetaba mu nsonga z’eggwanga ne mu bikolwa eby’emirembe okukyusa enkola ya gavumenti.',
    },
    practicalTip: {
      en: 'Petitions, town halls, lawful voter monitoring, and peaceful advocacy are constitutionally protected civic duties.',
      lg: 'Okuteeka emikono ku biwandiiko, enkiiko z’abantu, n’okwerolera okulonda byonna bikuuma mu Ssemateeka.',
    },
  },
  {
    id: 'art-41',
    articleNumber: 'Article 41 & ATIA',
    category: 'civic-power',
    source: 'Constitution & Access to Information Act, 2005',
    title: {
      en: 'Right of Access to Information',
      lg: 'Eddembe ly’okufuna amawulire ga gavumenti',
    },
    summary: {
      en: 'Grants every citizen the right to inspect public records held by the State, with public-interest override for corruption or abuse.',
      lg: 'Ewa buli munnansi eddembe okusaba ebiwandiiko bya gavumenti, omuli n’okubikkula obuli bw’enguzi.',
    },
    keyProvision: {
      en: 'Article 41 & Access to Information Act 2005: Citizens can formally request records from designated Information Officers. Even exempt documents must be disclosed if public interest (such as exposing corruption or illegal acts) outweighs harm. Refusals can be appealed to a Chief Magistrate.',
      lg: 'Ennyingo 41 ne Access to Information Act 2005: Osobola okusaba ebiwandiiko mu buwandiike. Bwe bakugaana awatali nsonga, osobola okuloopa eri Omulamuzi Omukulu (Chief Magistrate).',
    },
    practicalTip: {
      en: 'Always submit information requests in writing and keep a stamped copy to start the statutory clock.',
      lg: 'Okusaba ebiwandiiko kuteke mu buwandiike era otere kkopi eteereddwako sitampu.',
    },
  },
  {
    id: 'art-42',
    articleNumber: 'Article 42',
    category: 'fair-hearing',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Fair Administrative Treatment',
      lg: 'Okuyisibwa mu bwenkanya mu ofiisi za gavumenti',
    },
    summary: {
      en: 'Any person appearing before an administrative official or body has the right to be treated justly and fairly.',
      lg: 'Buli muntu agenda mu maaso g’omukulu wa gavumenti oba ofiisi y’obukulembeze alina okuyisibwa mu bwenkanya.',
    },
    keyProvision: {
      en: 'Article 42: Any person appearing before any administrative official or body has a right to be treated justly and fairly and shall have a right to apply to a court of law in respect of any administrative decision taken against him or her.',
      lg: 'Ennyingo 42: Olina eddembe okuyisibwa mu bwenkanya mu ofiisi zonna za gavumenti n’okuddukira mu kkooti bw’okosebwa.',
    },
    practicalTip: {
      en: 'Arbitrary license cancellations, unfair fines, or biased hearings can be challenged in court via judicial review.',
      lg: 'Ebirowoozo oba engassi ezitaweebwa mu bwenkanya bisobola okusazibwamu kkooti.',
    },
  },
  {
    id: 'art-44',
    articleNumber: 'Article 44',
    category: 'dignity',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Non-Derogable Human Rights',
      lg: 'Eddembe eritayinza kuggyibwawo',
    },
    summary: {
      en: 'Four core rights that can never be suspended or limited under any circumstance or emergency.',
      lg: 'Eddembe nnya erikulu eritayinza kuggyibwawo oba okuyimirizibwa mu mbeera yonna.',
    },
    keyProvision: {
      en: 'Article 44: No derogation is permitted from: (a) freedom from torture and cruel/inhuman treatment; (b) freedom from slavery; (c) right to fair hearing; and (d) right to an order of habeas corpus.',
      lg: 'Ennyingo 44: Tewali kukendeza ku: (a) obutatulugunyizibwa; (b) obutabeera muddu; (c) omusango ogw’obwenkanya; (d) ekiragiro kya habeas corpus.',
    },
    practicalTip: {
      en: 'Habeas corpus enables family or lawyers to ask the High Court to order authorities to produce a detained person immediately.',
      lg: 'Habeas corpus esobozesa ab’omu maka okulagira kkooti ereete omuntu asibiddwa amangu.',
    },
  },
  {
    id: 'art-50',
    articleNumber: 'Article 50',
    category: 'enforcement',
    source: '1995 Constitution of Uganda',
    title: {
      en: 'Enforcement of Rights & Redress',
      lg: 'Okuteeka mu nkola eddembe n’okuliyirirwa',
    },
    summary: {
      en: 'Anyone — or any person/group acting on their behalf — may apply to a court for redress when rights are violated.',
      lg: 'Omuntu yenna oba ekibiina kiyinza okugenda mu kkooti okufuna obwenkanya n’okuliyirirwa.',
    },
    keyProvision: {
      en: 'Article 50(1)–(2): Any person or organisation may bring an action against the violation of another person’s or group’s human rights, including seeking compensation.',
      lg: 'Ennyingo 50(1)–(2): Omuntu oba ekitongole kisobola okuloopa okutyoboola eddembe ly’omuntu omulala n’okusaba okuliyirirwa.',
    },
    practicalTip: {
      en: 'Timestamped audio logs, medical records, and witness names make Article 50 court filings far stronger.',
      lg: 'Amaloboozi, ebbaluwa z’eddwaaliro, n’abajulizi banyweza omusango gw’Ennyingo 50.',
    },
  },

  // Landmark Ugandan Statutes & Court Rulings
  {
    id: 'enforcement-act-2019',
    articleNumber: 'HRE Act 2019',
    category: 'enforcement',
    source: 'Human Rights (Enforcement) Act, 2019',
    title: {
      en: 'Personal Liability of Public Officers',
      lg: 'Omuvunaanyizibwa w’omuserikale ssekinnoomu',
    },
    summary: {
      en: 'Section 10 pierces state immunity: officers who violate human rights are personally liable to pay part of the compensation.',
      lg: 'Section 10 ekakasa nti abaserikale abatyoboola eddembe basasula ssekinnoomu ku nsimbi z’okuliyirira.',
    },
    keyProvision: {
      en: 'Human Rights (Enforcement) Act, 2019: Under Section 10, a public officer who violates rights is personally liable alongside the State and must personally pay a portion of court-ordered compensation. Under Section 8, subordinate courts must stay a trial immediately to first determine a raised human rights violation. Non-derogable Article 44 claims have no time limit.',
      lg: 'Human Rights (Enforcement) Act, 2019: Section 10 ewa omuserikale obuvunaanyizibwa ssekinnoomu okusasula okuliyirira. Section 8 eragira kkooti okuyimiriza omusango okusooka okulamula ensonga y’eddembe ly’obuntu.',
    },
    practicalTip: {
      en: 'Recording an officer’s name, badge, rank, and vehicle number matters because Section 10 allows courts to hold that individual financially accountable.',
      lg: 'Okukuuma erinnya ly’omuserikale ne nnamba ye kyamuwendo kuba Section 10 emukwata ssekinnoomu.',
    },
  },
  {
    id: 'torture-act-2012',
    articleNumber: 'Torture Act 2012',
    category: 'dignity',
    source: 'Prevention and Prohibition of Torture Act, 2012',
    title: {
      en: 'Torture Criminalized · No Superior Orders',
      lg: 'Okutulugunya musango · “Kibadde kiragiro” tekkirizibwa',
    },
    summary: {
      en: 'Makes torture a standalone crime (up to life imprisonment for aggravated torture), bans coerced confessions, and grants no amnesty.',
      lg: 'Efuna okutulugunya okuba omusango ogw’ekibonerezo ky’obulamu, egaana sitetimenti eziggibwa mu kibonerezo, era teri kusonyiyibwa.',
    },
    keyProvision: {
      en: 'Prevention and Prohibition of Torture Act, 2012: (1) Any confession or evidence obtained by torture is strictly inadmissible in court. (2) “Following superior orders” is NOT a defense. (3) Commanders can be held criminally liable for failing to prevent torture. (4) No amnesty applies to torture.',
      lg: 'Prevention and Prohibition of Torture Act, 2012: (1) Sitetimenti eyiggibwa mu kutulugunyizibwa tekkirizibwa mu kkooti. (2) “Nnali ngoberera ekiragiro ky’omukulu” tekiri kya kwerwanako. (3) Tewali kusonyiyibwa.',
    },
    practicalTip: {
      en: 'If forced to sign a statement after mistreatment, tell your lawyer and the magistrate at the very first court appearance.',
      lg: 'Bw’okakibwa okussa omukono ku sitetimenti oluvannyuma lw’okukubibwa, buulira omulamuzi amangu nga otuuse mu kkooti.',
    },
  },
  {
    id: 'poma-2020',
    articleNumber: 'POMA Ruling 2020',
    category: 'freedoms',
    source: 'Constitutional Petition No. 56 of 2013 (2020)',
    title: {
      en: 'No Police Permission Needed for Peaceful Assembly',
      lg: 'Teweetaaga lukusa lwa poliisi okukungaana mu mirembe',
    },
    summary: {
      en: 'By 4–1 majority (building on Muwanga Kivumbi v. AG), the Constitutional Court nullified Section 8 of POMA.',
      lg: 'Mu 2020 Kkooti ya Ssemateeka yasazaamu Section 8 eya POMA (nga esinziira ku musango gwa Muwanga Kivumbi).',
    },
    keyProvision: {
      en: 'Human Rights Network Uganda & 6 Ors v. Attorney General (2020): The Constitutional Court struck down Section 8 of the Public Order Management Act (2013) for violating Article 92 and freedom of assembly. Citizens do NOT need police permission to gather peacefully; police duty is to supervise, keep order, and handle individual wrongdoers — not ban peaceful gatherings.',
      lg: 'Kkooti ya Ssemateeka (2020) yasazaamu Section 8 ya POMA: abantu tebeetaaga lukusa lwa poliisi okukungaana mu mirembe. Omulimu gwa poliisi kukuuma mirembe n’okukwata ssekinnoomu abatabangula.',
    },
    practicalTip: {
      en: 'Keep copies of notifications sent to police for public safety coordination, and ensure assemblies stay peaceful and unarmed.',
      lg: 'Kuuma kkopi y’okumanyisa poliisi ku lwe mirembe, era mukuume okukungaana nga kwa mirembe.',
    },
  },
  {
    id: 'police-act',
    articleNumber: 'Police Act & CPC',
    category: 'police-act',
    source: 'Police Act (Cap 324) & CPC Act (Cap 122)',
    title: {
      en: 'Free Police Bond & Search Protections',
      lg: 'Bond ya poliisi ya bweereere n’okwaza abakyala',
    },
    summary: {
      en: 'Clarifies statutory rules on free police bond, officer identification, female-officer searches, and property receipts.',
      lg: 'Ennyonnyola amateeka ku bond ya poliisi ey’obweereere, okweraga kw’abaserikale, n’okwaza abakyala.',
    },
    keyProvision: {
      en: 'Police Act (Cap 324) & Criminal Procedure Code Act (Cap 122): Police bond is completely free of charge. Women may only be searched by female officers. Excessive force is unlawful, and officers must clearly identify themselves.',
      lg: 'Bond ya poliisi ya bweereere. Abakyala balina okwazibwa abaserikale abakyala bokka. Amaanyi agasukkiridde gamenya mateeka.',
    },
    practicalTip: {
      en: 'Report illegal demands for bond money to the Officer in Charge, Police PSU, or ULS Legal Aid (0800 355 355).',
      lg: 'Loopera abasaba ssente za bond eri akulira poliisi oba ULS Legal Aid (0800 355 355).',
    },
  },

  // Regional, International & Democratic Dialogue Mechanisms
  {
    id: 'eacj-arusha',
    articleNumber: 'EACJ · Art. 30',
    category: 'international',
    source: 'East African Community Treaty',
    title: {
      en: 'East African Court of Justice (Arusha)',
      lg: 'Kkooti y’Amasekkati g’Afirika (EACJ, Arusha)',
    },
    summary: {
      en: 'Allows Ugandan citizens and organizations to challenge government laws or actions violating rule of law and good governance.',
      lg: 'Esobozesa Bannayuganda n’ebitongole okuwaaba amateeka oba ebikolwa bya gavumenti ebimenya enfuga y’amateeka.',
    },
    keyProvision: {
      en: 'Under Article 30 of the EAC Treaty, individuals and legal entities resident in Uganda can refer matters directly to the First Instance Division of the EACJ (Arusha, Tanzania) challenging the legality of any Act, regulation, directive, or state action that breaches EAC rule-of-law principles.',
      lg: 'Okusinziira ku Nnyingo 30 ey’endagaano ya EAC, omuntu oba ekitongole kisobola okutwala omusango mu EACJ (Arusha) okuwakanya etteeka oba ekikolwa ekimenya enfuga y’amateeka.',
    },
    practicalTip: {
      en: 'Strict time limits apply under Article 30(2) (typically 2 months from the challenged act or decision). Consult a public-interest lawyer promptly.',
      lg: 'Waliwo ekiseera ekigere (emyezi 2 okuva ku kikolwa). Kwatagana ne munnamateeka amangu.',
    },
  },
  {
    id: 'achpr-banjul',
    articleNumber: 'ACHPR · Banjul',
    category: 'international',
    source: 'African Charter on Human and Peoples’ Rights',
    title: {
      en: 'African Commission on Human & Peoples’ Rights',
      lg: 'Akakiiko k’Afirika ak’Eddembe ly’Obuntu (ACHPR)',
    },
    summary: {
      en: 'Individuals, groups, and NGOs can submit complaints against Uganda in Banjul, Gambia for Banjul Charter violations.',
      lg: 'Abantu, ebibiina, n’ebitongole bisobola okuloopa okutyoboola eddembe eri ACHPR e Banjul, Gambia.',
    },
    keyProvision: {
      en: 'Uganda is a State Party to the African Charter (Banjul Charter). Victims and NGOs can file communications with the ACHPR after exhausting domestic remedies (or showing they are unduly prolonged). Note: Uganda has NOT made the Article 34(6) declaration for direct individual access to the African Court (AfCHPR).',
      lg: 'Uganda yassa omukono ku Banjul Charter. Abantu n’ebitongole basobola okuwaaba ku ACHPR oluvannyuma lw’okugezaako kkooti za Uganda. Naye Uganda tennakkiriza Nnyingo 34(6) ey’okugenda butereevu mu Kkooti ya Afirika.',
    },
    practicalTip: {
      en: 'Document every domestic court step, delay, or blocked remedy — these records are essential for ACHPR admissibility.',
      lg: 'Kuuma obujulizi bwonna obw’emisango mu Uganda okusobola okukkirizibwa ku ACHPR.',
    },
  },
  {
    id: 'icc-rome-statute',
    articleNumber: 'ICC · Rome Statute',
    category: 'international',
    source: 'Rome Statute & Uganda ICC Act, 2010',
    title: {
      en: 'International Criminal Court & Complementarity',
      lg: 'Kkooti y’Ensi Yonna ey’Emisango (ICC, The Hague)',
    },
    summary: {
      en: 'Uganda ratified the Rome Statute in 2002 (domesticated via ICC Act 2010). Covers genocide, crimes against humanity, and war crimes.',
      lg: 'Uganda yassa omukono ku Rome Statute mu 2002 (ICC Act 2010). Ekwata ku misango eminene egy’ensi yonna.',
    },
    keyProvision: {
      en: 'Under the principle of complementarity, the ICC (The Hague) is a court of last resort that intervenes only when national courts are unable or unwilling to genuinely investigate or prosecute genocide, crimes against humanity, or war crimes. Domestically, Uganda hears these cases in the High Court’s International Crimes Division (ICD).',
      lg: 'ICC eyingirawo ng’akaseera akasembayo singa kkooti z’eggwanga tezisobola oba tezaagala kunoonyereza ku misango egigwa mu kkowe lya genocide, crimes against humanity, oba war crimes. Mu Uganda, Kkooti Enkulu (ICD) y’egikola.',
    },
    practicalTip: {
      en: 'Ordinary police misconduct is handled through Ugandan courts (Enforcement Act 2019), UHRC, or regional bodies — not ICC, which applies strictly to core international crimes.',
      lg: 'Ensobi za poliisi ezabulijjo zitwalibwa mu kkooti za Uganda ne UHRC — si ICC.',
    },
  },
  {
    id: 'un-treaties-upr',
    articleNumber: 'UN · ICCPR / CAT',
    category: 'international',
    source: 'UN Human Rights Treaties & UPR',
    title: {
      en: 'UN Human Rights Mechanisms & Reporting',
      lg: 'Enkola za UN ez’Eddembe ly’Obuntu',
    },
    summary: {
      en: 'Uganda ratified CAT (1987) and acceded to ICCPR (1995). Explains Optional Protocol limits, UPR shadow reports, and UN Special Procedures.',
      lg: 'Uganda yassa omukono ku CAT (1987) ne ICCPR (1995). Ennyonnyola enkola ya UPR ne UN Special Procedures.',
    },
    keyProvision: {
      en: 'Uganda is bound by the ICCPR and UN Convention Against Torture (CAT). Individual UN treaty-body complaints require ratification of specific Optional Protocols — because gaps remain in Uganda’s Optional Protocol ratifications, civil society frequently uses UN Universal Periodic Review (UPR) shadow reports and Special Procedures urgent appeals to document rights trends globally.',
      lg: 'Uganda erina okugoberera ICCPR ne CAT. Olw’okuba Uganda tennakola ratifications zonna ku Optional Protocols ez’empaaba z’omuntu ssekinnoomu, ebibiina by’abantu bikozesa alipoota za UPR ne UN Special Procedures.',
    },
    practicalTip: {
      en: 'Reputable Ugandan rights groups (such as FHRI and Chapter Four Uganda) regularly compile verified evidence for UN UPR cycles.',
      lg: 'Ebitongole nga FHRI ne Chapter Four Uganda biweereza alipoota ezikakasiddwa mu UN UPR.',
    },
  },
  {
    id: 'ipod-dialogue',
    articleNumber: 'IPOD · Dialogue',
    category: 'dialogue',
    source: 'Inter-Party Organisation for Dialogue (est. 2009)',
    title: {
      en: 'IPOD — Peaceful Multiparty Dialogue',
      lg: 'IPOD — Okuteesa mu Mirembe wakati w’Ebibiina',
    },
    summary: {
      en: 'Uganda’s national inter-party dialogue platform established in 2009 with neutral secretariat support from NIMD.',
      lg: 'Omukutu gw’okuteesa wakati w’ebibiina by’ebyobufuzi mu Uganda ogwatandikibwawo mu 2009 awamu ne NIMD.',
    },
    keyProvision: {
      en: 'IPOD brings together political parties represented in Parliament to de-escalate political tension and build consensus on constitutional and electoral reforms. Structure: (1) Summit (party leaders/presidents), (2) Council (Secretary Generals), and (3) Secretariat hosted and supported by the Netherlands Institute for Multiparty Democracy (NIMD) as neutral convener.',
      lg: 'IPOD egatta ebibiina ebiri mu Palamenti okuteesa mu mirembe n’okukola ennongoosereza mu mateeka g’okulonda. Erimu Summit (abakulembeze), Council (Bassecretary General), ne Secretariat ekwasibwawo NIMD.',
    },
    practicalTip: {
      en: 'Peaceful civic stability grows when citizens hold all political leaders accountable to dialogue, youth/women inclusion, and democratic reforms.',
      lg: 'Emirembe gy’eggwanga ginywera ng’abantu basaba abakulembeze bonna okuteesa n’okuwa abavubuka n’abakyala omukisa.',
    },
  },
];

export const UGANDA_HOTLINES: DirectoryHotline[] = [
  {
    id: 'upf-999',
    name: { en: 'Police Emergency Line', lg: 'Essimu y’Amangu eya Poliisi' },
    organization: { en: 'Uganda Police Force', lg: 'Poliisi ya Uganda' },
    phone: '999',
    secondaryPhone: '112',
    category: 'emergency',
    tollFree: true,
    notes: {
      en: '24/7 national emergency response. 112 works even without SIM credit.',
      lg: 'Essimu y’obuyambi essaawa 24. 112 ekola ne bw’otoba na airtime.',
    },
  },
  {
    id: 'uls-legal',
    name: { en: 'Legal Aid Toll-Free Hotline', lg: 'Obuyambi bw’Amateeka (Bweereere)' },
    organization: { en: 'Uganda Law Society (ULS)', lg: 'Ekibiina kya Bannamateeka ba Uganda' },
    phone: '0800 355 355',
    secondaryPhone: '0414 342 424',
    ussd: '*384*2561#',
    website: 'https://uls.or.ug',
    category: 'legal-aid',
    tollFree: true,
    notes: {
      en: 'Pro bono lawyers, legal advice, and detention support. Dial USSD *384*2561# without internet.',
      lg: 'Bannamateeka ba bweereere n’okubudaabudibwa. Kuba *384*2561# awatali yintaneeti.',
    },
  },
  {
    id: 'uhrc',
    name: { en: 'Human Rights Hotline', lg: 'Eddembe ly’Obuntu (Bweereere)' },
    organization: { en: 'Uganda Human Rights Commission', lg: 'Akakiiko k’Eddembe ly’Obuntu' },
    phone: '0800 100 766',
    secondaryPhone: '0417 735 300',
    email: 'uhrc@uhrc.ug',
    category: 'human-rights',
    tollFree: true,
    notes: {
      en: 'Report unlawful detention over 48 hours, torture, or rights violations.',
      lg: 'Loopa okusibibwa okusukka essaawa 48, okutulugunyizibwa, oba okutyoboola eddembe.',
    },
  },
  {
    id: 'fhri-legal',
    name: { en: 'FHRI Legal Aid Clinic', lg: 'FHRI — Obuyambi bw’Amateeka' },
    organization: { en: 'Foundation for Human Rights Initiative', lg: 'Foundation for Human Rights Initiative' },
    phone: '0800 100 016',
    secondaryPhone: '+256 752 791 963',
    email: 'info@fhri.or.ug',
    website: 'https://fhri.or.ug',
    address: 'Human Rights House, Plot 1853, Nsambya, Kampala',
    category: 'legal-aid',
    tollFree: true,
    notes: {
      en: 'Pro bono legal aid clinic, human rights education, and UPR reporting.',
      lg: 'Okuyigiriza abantu eddembe, obuyambi bw’amateeka bweereere, ne alipoota za UN.',
    },
  },
  {
    id: 'laspnet-legal',
    name: { en: 'LASPNET Legal Call Centre', lg: 'LASPNET — Okunoonya Munnamateeka' },
    organization: { en: 'Legal Aid Service Providers Network', lg: 'Legal Aid Service Providers Network' },
    phone: '0800 100 155',
    secondaryPhone: '+256 393 513733',
    email: 'secretariat@laspnet.org',
    website: 'https://www.laspnet.org',
    address: 'Busega, Kampala',
    category: 'legal-aid',
    tollFree: true,
    notes: {
      en: 'National umbrella network connecting citizens to free legal aid providers across Uganda.',
      lg: 'Ekikwatagana n’ebitongole ebiwa obuyambi bw’amateeka mu Uganda yonna.',
    },
  },
  {
    id: 'actv-torture',
    name: { en: 'ACTV Survivor Support Hotline', lg: 'ACTV — Obuyambi eri Abatulugunyizibwa' },
    organization: { en: 'African Centre for Treatment & Rehabilitation of Torture Victims', lg: 'ACTV Uganda' },
    phone: '0800 202 791',
    secondaryPhone: '+256 323 301260',
    email: 'actv@actvuganda.org',
    website: 'https://actvuganda.org',
    address: 'Kanyanya, Off Gayaza Road, Kampala',
    category: 'human-rights',
    tollFree: true,
    notes: {
      en: 'Holistic medical treatment, psychological rehabilitation, and legal redress for torture survivors.',
      lg: 'Obujjanjabi, okubudaabudibwa, n’okuyambibwa mu mateeka eri abatulugunyizibwa.',
    },
  },
  {
    id: 'chapter-four',
    name: { en: 'Chapter Four Uganda (Litigation)', lg: 'Chapter Four Uganda' },
    organization: { en: 'Chapter Four Uganda', lg: 'Chapter Four Uganda' },
    phone: '0800 355 355',
    website: 'https://chapterfouruganda.org',
    address: 'Kampala, Uganda (contact via official portal; toll-free routes to ULS)',
    category: 'human-rights',
    tollFree: true,
    notes: {
      en: 'Civil liberties advocacy, civic space defense, and strategic public-interest litigation.',
      lg: 'Ekuuma eddembe ly’abantu n’okutwala emisango egigasa eggwanga mu kkooti.',
    },
  },
  {
    id: 'upf-national',
    name: { en: 'National Emergency Call Centre', lg: 'Ekifo ky’Essimu ez’Amangu' },
    organization: { en: 'Uganda Police Force', lg: 'Poliisi ya Uganda' },
    phone: '0800 199 399',
    secondaryPhone: '0800 199 990',
    category: 'emergency',
    tollFree: true,
    notes: {
      en: 'Police headquarters toll-free dispatch and incident reporting.',
      lg: 'Essimu ya bweereere ey’ekitebe kya poliisi.',
    },
  },
  {
    id: 'upf-traffic',
    name: { en: 'Traffic Police Toll-Free', lg: 'Poliisi y’oku Nguudo' },
    organization: { en: 'Directorate of Traffic & Road Safety', lg: 'Ekitongole ky’Emmotoka n’Enguudo' },
    phone: '0800 199 099',
    category: 'emergency',
    tollFree: true,
    notes: {
      en: 'Report roadside accidents, traffic emergencies, or unlawful conduct.',
      lg: 'Loopa obubenje bw’oku nguudo oba ebikolwa ebimenya amateeka.',
    },
  },
  {
    id: 'upf-fire',
    name: { en: 'Fire & Rescue Services', lg: 'Okuwonya n’Okuzikiza Omuliro' },
    organization: { en: 'Uganda Police Fire Brigade', lg: 'Ekitongole ky’Omuliro n’Okutaasa' },
    phone: '0800 121 222',
    category: 'rescue',
    tollFree: true,
    notes: {
      en: 'Rapid rescue for fires, floods, severe storms, and structural emergencies.',
      lg: 'Obuyambi obw’amangu ku muliro, amataba, n’ebizibu by’obutonde.',
    },
  },
  {
    id: 'upf-tourism',
    name: { en: 'Tourism Police Hotline', lg: 'Poliisi y’Abalambuzi' },
    organization: { en: 'Uganda Police Force', lg: 'Poliisi ya Uganda' },
    phone: '0800 300 117',
    category: 'emergency',
    tollFree: true,
    notes: {
      en: 'Assistance for visitors, travelers, and remote park corridors.',
      lg: 'Obuyambi eri abagenyi n’abatambuze.',
    },
  },
  {
    id: 'upf-psu',
    name: { en: 'Police Professional Standards Unit (PSU)', lg: 'PSU — Okuloopa Abaserikale' },
    organization: { en: 'Uganda Police Force — Internal Oversight', lg: 'Poliisi ya Uganda (PSU)' },
    phone: '0800 300 119',
    secondaryPhone: '0800 199 199',
    address: 'Plot 1303, Serumaga Road, Bukoto, Kampala',
    category: 'oversight',
    tollFree: true,
    notes: {
      en: 'Report police misconduct, extortion, illegal bond fees, or abuse of authority.',
      lg: 'Loopa obukyamu bw’abaserikale, enguzi, okusaba ssente za bond, oba okweyisa obubi.',
    },
  },
  {
    id: 'igg-hotline',
    name: { en: 'Inspectorate of Government (IGG)', lg: 'IGG — Okulwanyisa Enguzi' },
    organization: { en: 'Office of the Ombudsman / IGG', lg: 'Offiisi ya IGG (Uganda)' },
    phone: '0800 111 777',
    secondaryPhone: '0800 111 666',
    website: 'https://www.igg.go.ug',
    category: 'oversight',
    tollFree: true,
    notes: {
      en: 'Report corruption, bribery, maladministration, and abuse of public office.',
      lg: 'Loopa obuli bw’enguzi, okukozesa ofiisi obubi, n’obwenkanya obutaliyo mu gavumenti.',
    },
  },
  {
    id: 'sauti-116',
    name: { en: 'Sauti 116 (Child & GBV Helpline)', lg: 'Sauti 116 (Abaana ne GBV)' },
    organization: { en: 'Ministry of Gender, Labour & Social Development', lg: 'Minisitule y’Ekikula ky’Abantu' },
    phone: '116',
    email: 'sautichl@mglsd.go.ug',
    website: 'https://mglsd.go.ug',
    category: 'gbv-child',
    tollFree: true,
    notes: {
      en: '24/7 confidential toll-free helpline for child protection and gender-based violence across all networks.',
      lg: 'Essimu ya bweereere essaawa 24 ey’okukuuma abaana n’okulwanyisa obutabanguko mu maka.',
    },
  },
  {
    id: 'fida-uganda',
    name: { en: 'FIDA Uganda Legal Aid', lg: 'FIDA Uganda — Obuyambi bw’Amateeka' },
    organization: { en: 'Uganda Association of Women Lawyers', lg: 'Ekibiina kya Bannamateeka Abakyala' },
    phone: '0800 111 511',
    email: 'help@fidauganda.or.ug',
    website: 'https://fidauganda.or.ug',
    address: 'Plot 9, Ntinda Avenue, Kampala',
    category: 'gbv-child',
    tollFree: true,
    notes: {
      en: '24/7 toll-free legal aid, counseling, and rights advocacy for women, children, and youth.',
      lg: 'Obuyambi bw’amateeka obw’obweereere essaawa 24 eri abakyala, abaana, n’abavubuka.',
    },
  },
  {
    id: 'jcu-legal',
    name: { en: 'Justice Centres Uganda (JCU)', lg: 'Justice Centres Uganda (JCU)' },
    organization: { en: 'Judiciary / Justice Centres Uganda', lg: 'Ekitongole kya Justice Centres Uganda' },
    phone: '0800 100 212',
    secondaryPhone: '0414 256 626',
    website: 'https://justicecentres.go.ug',
    category: 'legal-aid',
    tollFree: true,
    notes: {
      en: 'Free legal advice, mediation, and court representation for vulnerable and marginalized Ugandans.',
      lg: 'Amagezi g’amateeka, okutabaganya, n’okukiikirirwa mu kkooti ku bweereere.',
    },
  },
  {
    id: 'rlp-legal',
    name: { en: 'Refugee Law Project (RLP)', lg: 'Refugee Law Project (RLP)' },
    organization: { en: 'Makerere University School of Law — RLP', lg: 'Makerere School of Law — RLP' },
    phone: '0800 353 353',
    secondaryPhone: '0800 100 555',
    website: 'https://www.refugeelawproject.org',
    address: 'Block 1, Plot 1146 Albert Cook Road, Rubaga, Kampala',
    category: 'legal-aid',
    tollFree: true,
    notes: {
      en: 'Free legal aid, protection, and psychosocial support for refugees, asylum seekers, and migrants.',
      lg: 'Obuyambi bw’amateeka n’okubudaabudibwa eri ababundabunda n’abanoonya obubudamo.',
    },
  },
  {
    id: 'redcross-ug',
    name: { en: 'Uganda Red Cross Emergency', lg: 'Uganda Red Cross (Obuyambi)' },
    organization: { en: 'Uganda Red Cross Society', lg: 'Uganda Red Cross Society' },
    phone: '0800 211 088',
    website: 'https://www.redcrossug.org',
    category: 'rescue',
    tollFree: true,
    notes: {
      en: 'Disaster relief, floods, first aid, blood/ambulance coordination, and community rescue.',
      lg: 'Obuyambi mu mataba, ebizibu by’obutonde, obujjanjabi obusooka, n’okutaasa abantu.',
    },
  },
  {
    id: 'moh-ems',
    name: { en: 'Health Emergency & Ambulance (EMS)', lg: 'Ambyulensi n’Obulwadde (MoH)' },
    organization: { en: 'Ministry of Health Uganda', lg: 'Minisitule y’Ebyobulamu' },
    phone: '912',
    secondaryPhone: '0800 100 066',
    website: 'https://www.health.go.ug',
    category: 'health',
    tollFree: true,
    notes: {
      en: 'National Emergency Medical Services ambulance dispatch (912) and Ministry of Health alert line.',
      lg: 'Okuyita ambyulensi (912) n’okuloopa ebizibu by’ebyobulamu ku bweereere.',
    },
  },
];

export const UI_COPY = {
  appTagline: {
    en: 'Uganda yaffe · Know Your Rights & Public Safety',
    lg: 'Uganda yaffe · Manya Eddembe Lyo n’Obukuumi Bwo',
  },
  nav: {
    home: { en: 'Home', lg: 'Awaka' },
    rights: { en: 'Rights', lg: 'Eddembe' },
    law: { en: 'Law', lg: 'Amateeka' },
    record: { en: 'Record', lg: 'Kwata' },
    contacts: { en: 'Contacts', lg: 'Nnamba' },
    settings: { en: 'Settings', lg: 'Enteekateeka' },
  },
  sos: {
    holdHint: { en: 'Tap for instant SOS alert', lg: 'Nyiga okukuba SOS mangu' },
    buttonLabel: { en: 'SOS Alert', lg: 'SOS Amangu' },
    activeTitle: { en: 'Emergency Alert Ready', lg: 'Alamu ya SOS Etandikiddwa' },
    stopAlarm: { en: 'Stop Alarm', lg: 'Zikiza Alamu' },
    sendSms: { en: 'Send Silent SMS', lg: 'Weereza SMS' },
    shareWhatsApp: { en: 'Alert on WhatsApp', lg: 'Weereza ku WhatsApp' },
    copyAlert: { en: 'Copy SOS Text', lg: 'Koppa Obubaka' },
    callLegalAid: { en: 'Call Legal Aid', lg: 'Kuba Legal Aid' },
  },
};
