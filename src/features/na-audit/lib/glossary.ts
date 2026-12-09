/* Layman's glossary + Taglish summary templates.
   Target readers: students and researchers — not auditors/CPAs/lawyers.
   COA wording stays untouched in the original-text sections; these helpers
   only ADD plain-language explanations beside it. */

export interface GlossaryTerm {
  term: string;
  /** Plain-English one-liner. */
  short: string;
  /** Conversational Tagalog explanation. */
  tagalog: string;
}

export const GLOSSARY: GlossaryTerm[] = [
  {
    term: "assets",
    short: "Everything the office owns or is owed.",
    tagalog:
      "Parang listahan ng kayamanan ng opisina: pera sa banko, lupa, gusali, sasakyan, equipment, at mga utang sa kanya ng iba.",
  },
  {
    term: "liabilities",
    short: "Everything the office owes to others.",
    tagalog: "Mga utang ng opisina — perang kailangan bayaran o obligasyong kailangang tuparin.",
  },
  {
    term: "equity",
    short: "What remains of the assets after debts are paid; the government's ownership stake.",
    tagalog:
      "Parang 'net worth' ng LGU: kung ibebenta lahat ng assets at binayaran lahat ng utang, ito ang matitira. Ang laki nito, sa madaling salita, ay ang yaman ng LGU ayon sa libro.",
  },
  {
    term: "revenue",
    short: "Income received by the office.",
    tagalog:
      "Perang pumasok sa opisina — taxes, fees, at ayuda mula sa national government (tulad ng IRA/NTA).",
  },
  {
    term: "expenses",
    short: "Money spent by the office.",
    tagalog: "Perang ginastos ng opisina — sweldo, supplies, proyekto, at iba pang bayarin.",
  },
  {
    term: "surplus",
    short: "Income was higher than spending.",
    tagalog: "Parang may natira sa budget: mas malaki ang pumasok kaysa ginastos ngayong taon.",
  },
  {
    term: "deficit",
    short: "Spending was higher than income.",
    tagalog: "Parang nag-overbudget: mas malaki ang ginastos kaysa pumasok ngayong taon.",
  },
  {
    term: "cash in bank",
    short: "Money kept in bank accounts.",
    tagalog:
      "Pera ng opisina na nasa banko. Pag sinabing 'unreliable' ito, hindi sigurado ni COA kung tugma ang halaga sa banko at sa libro.",
  },
  {
    term: "receivables",
    short: "Money owed TO the office by others.",
    tagalog:
      "Perang dapat singilin ng opisina sa iba — halimbawa, hindi pa nabayarang buwis o pautang.",
  },
  {
    term: "payables",
    short: "Money the office owes to others.",
    tagalog:
      "Utang ng opisina na kailangan bayaran — sa suppliers, sa national government, o sa iba pang opisina.",
  },
  {
    term: "property, plant and equipment",
    short: "Tangible long-lived property (land, buildings, vehicles, equipment).",
    tagalog:
      "Mga pisikal na ari-arian na matagal ginagamit: lupa, gusali, sasakyan, kalsada, at equipment. Ito kadalasan ang pinakamalaking bahagi ng assets ng LGU.",
  },
  {
    term: "ppe",
    short: "Property, Plant and Equipment (see above).",
    tagalog: "Maikling tawag sa mga ari-arian gaya ng lupa, gusali, sasakyan at equipment.",
  },
  {
    term: "inventories",
    short: "Supplies and materials on hand.",
    tagalog:
      "Mga suplay na nasa bodega pa — gamot, pagkain, materyales — na hindi pa nagagamit o naipapamahagi.",
  },
  {
    term: "depreciation",
    short: "Value lost over time as assets age or wear out.",
    tagalog:
      "Parang pagtanda ng asset: kahit walang nasira, bumababa ang halaga ng gusali o sasakyan habang tumatagal. Kailangang isulat ito sa libro para hindi magmukhang mas mahalaga kaysa totoo.",
  },
  {
    term: "carrying amount",
    short: "The value recorded in the books.",
    tagalog:
      "Ang halagang nakasulat sa libro — hindi palaging katumbas ng totoong pisikal na halaga o presyo sa merkado.",
  },
  {
    term: "capitalization threshold",
    short:
      "Minimum cost for an item to be recorded as a permanent asset instead of a consumable supply.",
    tagalog:
      "May limit ang COA (₱50,000 ngayon): pag mas mura rito ang gamit, hindi dapat ilagay sa listahan ng permanenteng ari-arian; sa supplies ito dapat bilang semi-expendable (gamit na nauubos).",
  },
  {
    term: "allowance for impairment",
    short: "A reserve for amounts that may never be collected.",
    tagalog:
      "Parang 'baka hindi na ito makolekta' na reserba. Pag may utang nang matagal na hindi nababayaran, dapat magtabi ng ganito para hindi magmukhang sigurado ang pera.",
  },
  {
    term: "reconciliation",
    short: "Matching two records to find differences.",
    tagalog:
      "Pagtutugma ng dalawang listahan — halimbawa, libro ng accountant vs aktwal na bilang ng banko o ng ari-arian — para makita kung may kulang o sobra.",
  },
  {
    term: "unreconciled",
    short: "Records that do not match and the difference is unexplained.",
    tagalog:
      "Hindi pa nagtutugma ang dalawang listahan at hindi pa alam kung bakit may diperensya. Parang dalawang magkaibang kwento tungkol sa iisang pera.",
  },
  {
    term: "unreliable",
    short: "Cannot be trusted as accurate.",
    tagalog:
      "Hindi mapagkakatiwalaan ang halaga — pwedeng mali, kulang, o hindi suportado ng dokumento. Sabi ni COA, huwag munang paniwalaan nang buo.",
  },
  {
    term: "doubtful",
    short: "Uncertain whether the asset really exists or is collectible.",
    tagalog:
      "May duda kung totoo pa ba o makokolekta pa ba ang halagang iyon. Halimbawa, utang na sampung taon nang hindi nababayaran.",
  },
  {
    term: "overstated",
    short: "Recorded higher than the true amount.",
    tagalog:
      "Mas mataas ang nakalagay sa libro kaysa sa totoong halaga. Parang sinasabing may ₱100 pero ₱80 lang talaga.",
  },
  {
    term: "understated",
    short: "Recorded lower than the true amount.",
    tagalog: "Mas mababa ang nakalagay sa libro kaysa sa totoong halaga.",
  },
  {
    term: "misclassification",
    short: "An item recorded under the wrong account.",
    tagalog:
      "Nailagay sa maling kategorya sa libro. Halimbawa, ang isang gastusin na dapat 'pagkain para sa relief' ay nailagay sa 'equipment'.",
  },
  {
    term: "unliquidated",
    short: "Cash advances not yet accounted for with documents or receipts.",
    tagalog:
      "May pera nang ibinigay sa tao (abono) pero hindi pa naipapaliwanag gamit ang resibo o dokumento kung saan ito napunta. Kailangang 'i-liquidate' — ipakita ang patunay ng ginastos.",
  },
  {
    term: "cash advances",
    short: "Money given in advance to an employee for official expenses.",
    tagalog:
      "Abono mula sa opisina sa empleyado para sa trabaho — dapat may resibo pagkatapos para mapatunayan kung saan napunta ang pera.",
  },
  {
    term: "disallowance",
    short: "COA's reversal of a transaction/expense — the amount must be refunded or settled.",
    tagalog:
      "Binawi ni COA ang isang gastos: ibig sabihin, hindi nila tinanggap na valid ito, at kailangang ibalik o ayusin ang halaga. Ito ang isa sa pinakaseryosong salita sa audit report.",
  },
  {
    term: "suspension",
    short: "COA temporarily stopped a transaction/payment pending review.",
    tagalog:
      "Pinatigil muna ni COA ang isang bayad o transaksyon habang iniimbestigahan o hinihintay ang dokumento.",
  },
  {
    term: "audit observation",
    short: "A problem or issue COA noticed during the audit.",
    tagalog:
      "Ang nakita ni COA na problema o kapintasan. Hindi ito awtomatikong 'pagnanakaw' — ito ang isyung kailangang ayusin o ipaliwanag ng opisina.",
  },
  {
    term: "finding",
    short: "Short for audit finding/observation.",
    tagalog: "Maikling tawag sa observation ni COA — ang isyung nakita nila sa report.",
  },
  {
    term: "recommendation",
    short: "COA's advice/instruction on how to fix the issue.",
    tagalog:
      "Ang payo o utos ni COA kung paano aayusin ang problema. Ito ang dapat sundan ng opisina — at dito umiikot ang tanong na 'Naaksyunan na ba?'",
  },
  {
    term: "AAPSI",
    short:
      "Agency Action Plan and Status of Implementation — the agency's own report to COA on actions taken per recommendation.",
    tagalog:
      "Ito ang 'sagot' ng opisina kay COA: nakasulat dito ang plano nila para sa bawat rekomendasyon at kung ano na ang status — nagawa na ba, ginagawa pa lang, o hindi pa. Isinusumite ito ng bawat ahensya/LGU kay COA at karamihan ay pinopost ito sa kanilang website. Dito mo makikita kung naaksyunan na ba talaga.",
  },
  {
    term: "action plan",
    short: "The agency's concrete steps and schedule to fix an audit issue.",
    tagalog:
      "Ang listahan ng mga hakbang ng opisina: ano ang gagawin, sino ang responsable, at kailan matatapos. Bahagi ito ng AAPSI.",
  },
  {
    term: "audit opinion",
    short: "COA's overall judgment on the financial statements.",
    tagalog:
      "Ang pangkalahatang hatol ni COA sa financial report ng isang opisina isang taon. Basahin ang Paliwanag ng bawat opinion sa ibaba.",
  },
  {
    term: "financial statements",
    short: "Reports summarizing money, assets, debts and performance.",
    tagalog:
      "Ang opisyal na kaulatan ng pera ng opisina: ano ang pagmamay-ari, ano ang utang, magkano ang pumasok at ginastos.",
  },
  {
    term: "dormant",
    short: "Inactive for a long time.",
    tagalog:
      "Matagal nang hindi gumagalaw o hindi pa nababayaran. Halimbawa, utang na sampung taon nang hindi nasisingil.",
  },
  {
    term: "subsidiary ledger",
    short: "Detailed supporting ledger behind a summary account.",
    tagalog:
      "Ang detalyadong listahan sa likod ng isang buod na numero sa libro. Dito nakikita ang bawat detalye — kung sino ang may utang, magkano, at kailan.",
  },
  {
    term: "accrual",
    short: "Recording income/expense when earned/incurred, even before cash moves.",
    tagalog:
      "Itinatala ang halaga sa libro pag nangyari na ang transaksyon, kahit hindi pa naililipat ang cash. Halimbawa, serbisyong naibigay na pero hindi pa nababayaran.",
  },
  {
    term: "recognized",
    short: "Recorded in the books/financial statements.",
    tagalog:
      "Naisulat na sa libro o sa report. Pag sinabing 'not recognized', hindi pa ito nakasulat kahit dapat sana.",
  },
  {
    term: "inter-fund",
    short: "Transfers between different government funds.",
    tagalog:
      "Lipatan ng pera sa pagitan ng magkaibang pondo ng gobyerno (halimbawa, General Fund papuntang Trust Fund). Dapat malinaw at dokumentado ang bawat lipat.",
  },
  {
    term: "trust fund",
    short: "Money held for a specific purpose or for others.",
    tagalog:
      "Perang hawak lang ng opisina para sa partikular na layunin o para sa ibang tao/gobyerno — hindi ito sariling pera ng opisina; ingatan at gamitin lang sa pinaglaanan.",
  },
  {
    term: "ipsas",
    short: "International Public Sector Accounting Standards (used from CY 2020).",
    tagalog:
      "Ang modernong panuntunan ng accounting para sa gobyerno na ginagamit mula 2020. Parang 'bagong rulebook' kung paano isulat ang pera ng bayan.",
  },
  {
    term: "ppsas",
    short: "Philippine Public Sector Accounting Standards (CY 2015–2019).",
    tagalog: "Ang rulebook ng accounting ng gobyerno noong 2015–2019, bago ang IPSAS.",
  },
  {
    term: "ngas",
    short: "New Government Accounting System standards (CY 2002–2014).",
    tagalog: "Ang lumang rulebook ng accounting ng gobyerno noong 2002–2014.",
  },
];

export interface CategoryPlain {
  label: string;
  ano: string;
  bakit: string;
}

export const CATEGORY_PLAIN: Record<string, CategoryPlain> = {
  "PPE & Land": {
    label: "Ari-arian: lupa, gusali, kalsada, sasakyan, equipment",
    ano: "Tungkol ito sa mga pisikal na ari-arian ng opisina at kung tugma ba ang listahan sa libro sa totoong bilang at halaga.",
    bakit:
      "Kung hindi nagtutugma ang libro at ang aktwal na ari-arian, hindi malinaw kung magkano talaga ang yaman ng opisina — at kung may nawawala o nasisira nang hindi napapansin.",
  },
  "Payables & Inter-Fund": {
    label: "Utang at lipatan ng pera sa pagitan ng pondo",
    ano: "Tungkol ito sa mga utang ng opisina at sa paglipat ng pera mula sa isang pondo papunta sa isa pa.",
    bakit:
      "Dapat malinaw kung magkano ang utang at bakit lumipat ang pera; kung hindi, pwedeng magmukhang mas maliit ang utang kaysa sa totoo, o mawala ang bakas kung saan napunta ang pondo.",
  },
  "Receivables & Taxes": {
    label: "Sinisingil ng opisina: utang sa kanya ng iba at buwis",
    ano: "Tungkol ito sa perang dapat singilin ng opisina — buwis, pautang, at iba pang bayarin ng publiko o iba pang ahensya.",
    bakit:
      "Kung matagal nang hindi nasisingil at hindi inaasikaso, nawawalan ng pera ang bayan at hindi malinaw kung makokolekta pa ba ito.",
  },
  "Cash & Bank": {
    label: "Pera sa banko at cash ng opisina",
    ano: "Tungkol ito sa pagtutugma ng pera sa banko at sa libro.",
    bakit:
      "Ang cash ang pinaka-madaling mawala o magkamali ang bilang; dapat laging may malinaw na pagtutugma sa banko (bank reconciliation) para sigurado ang pera ng bayan.",
  },
  "Financial Reporting & Other": {
    label: "Kaulatan ng pera at iba pang isyu sa report",
    ano: "Malawak na kategorya para sa mga isyu sa paghahanda ng financial report na hindi kasama sa ibang kategorya.",
    bakit:
      "Ang financial report ang salamin ng pera ng opisina; kung may mali rito, hindi mapagkakatiwalaan ang buong larawan ng pananalapi nito.",
  },
  "Inventories & Supplies": {
    label: "Imbentaryo at suplay sa bodega",
    ano: "Tungkol ito sa mga suplay na nasa bodega — gamot, pagkain, materyales — at kung naitala ba nang tama ang pagtanggap at pamamahagi.",
    bakit:
      "Kung hindi tugma ang bilang sa bodega at sa libro, pwedeng may nawala, nasira, o hindi pa naipamahagi kahit matagal nang dapat ibigay sa tao.",
  },
  "Non-Submission of FS": {
    label: "Hindi nakapagsumite ng financial report",
    ano: "Hindi naipasa ng opisina ang kanyang taunang financial report kay COA.",
    bakit:
      "Kung walang report, walang makakakita kung paano ginamit ang pera ng bayan — ito mismo ay isang malaking kawalan ng transparency.",
  },
  "Advances & Liquidations": {
    label: "Abono sa empleyado na hindi pa naipapaliwanag",
    ano: "May perang ibinigay bilang abono (cash advance) pero hindi pa naisusumite ang resibo o patunay kung saan ito ginastos.",
    bakit:
      "Hanggang hindi ito naipapaliwanag ng dokumento, hindi malinaw kung nagastos ito nang tama sa trabaho o hindi.",
  },
  "Trust & Special Funds": {
    label: "Pondong hawak para sa tiyak na layunin o para sa iba",
    ano: "Perang itinalaga sa isang espesyal na gamit o hawak lang ng opisina para sa ibang tao/ahensya.",
    bakit:
      "Hindi ito sariling pera ng opisina; dapat gamitin lang sa pinaglaanan at maipakita nang malinaw ang bawat galaw nito.",
  },
  "Procurement & Projects": {
    label: "Pagbili at mga proyekto ng opisina",
    ano: "Tungkol ito sa pagbili ng gamit/serbisyo at pagpapatupad ng mga proyekto — kung sinunod ba ang tamang proseso at dokumento.",
    bakit:
      "Dito dumadaan ang malalaking halaga ng pera ng bayan; ang maling proseso ay pwedeng magresulta sa mas mahal o mas mababang kalidad na proyekto.",
  },
  "Disbursements & Docs": {
    label: "Pagbayad at mga dokumentong sumusuporta nito",
    ano: "Tungkol ito sa mga binayaran ng opisina at kung kumpleto ba ang mga dokumentong nagpapatunay na tama ang bayad.",
    bakit:
      "Walang dokumento, walang patunay. Ang kumpletong papeles ang nagpoprotekta sa opisina — at sa pera ng bayan.",
  },
};

export const CATEGORY_FALLBACK: CategoryPlain = {
  label: "Isyu sa kaulatan ng pera ng opisina",
  ano: "Isang isyung nakita ni COA sa financial report ng opisina.",
  bakit:
    "Mahalaga itong maunawaan para makita kung paano ginamit at iniulat ng opisina ang pera ng bayan.",
};

export function categoryPlain(category: string): CategoryPlain {
  return CATEGORY_PLAIN[category] ?? CATEGORY_FALLBACK;
}

export const OPINION_PLAIN: Record<string, { label: string; ibigSabihin: string }> = {
  Unmodified: {
    label: "Malinis ang opinion (Unmodified)",
    ibigSabihin:
      "Ayon kay COA, ang financial report ng opisina ay maayos at totoo sa kabuuan. Hindi ibig sabihin nito na perpekto ang lahat — may maliliit na isyu pa ring pwedeng banggitin — pero walang malaking problema sa kabuuang larawan ng pera nito.",
  },
  Qualified: {
    label: "May mga isyu (Qualified)",
    ibigSabihin:
      "Ayon kay COA, may ilang bahagi ng report na hindi tama, kulang ang dokumento, o hindi mapagkakatiwalaan — kaya hindi nila masasabing buo at totoo ang kabuuang report. Ang mga isyung ito ang nakalista bilang findings sa ibaba.",
  },
  Adverse: {
    label: "Malubha ang problema sa report (Adverse)",
    ibigSabihin:
      "Ayon kay COA, hindi totoo o lubhang mali ang kabuuan ng financial report — kaya hindi nila ito matanggap bilang tamang larawan ng pera ng opisina. Ito ang pinakamalubhang opinion maliban sa Disclaimer.",
  },
  Disclaimer: {
    label: "Hindi makapagsabi si COA (Disclaimer)",
    ibigSabihin:
      "Ayon kay COA, hindi sila makabuo ng hatol dahil kulang ang ebidensya o hindi nila ma-suri nang maayos ang report. Sa madaling salita: 'Hindi namin masasabi kung tama ito o hindi.'",
  },
  "Not Audited": {
    label: "Hindi pa na-audit (Not Audited)",
    ibigSabihin:
      "Walang published na opinion ng COA para sa taong ito — maaaring hindi pa tapos ang audit o hindi pa nailalabas ang resulta.",
  },
};

export function opinionPlain(opinion: string | null | undefined) {
  return (
    (opinion ? OPINION_PLAIN[opinion] : undefined) ?? {
      label: opinion ?? "Walang published na opinion",
      ibigSabihin:
        "Walang opinion na nailabas si COA para sa taong ito sa dataset na ito. Tingnan ang orihinal na COA report para kumpirmahin.",
    }
  );
}

/** Glossary terms appearing in a piece of COA text (longest-match first). */
export function findTermsInText(text: string): GlossaryTerm[] {
  const hay = ` ${text.toLowerCase()} `;
  return GLOSSARY.filter(
    (g) =>
      hay.includes(` ${g.term.toLowerCase()} `) ||
      hay.includes(` ${g.term.toLowerCase()},`) ||
      hay.includes(` ${g.term.toLowerCase()}.`) ||
      hay.includes(` ${g.term.toLowerCase()}s `) ||
      hay.includes(` ${g.term.toLowerCase()}(`),
  ).sort((a, b) => b.term.length - a.term.length);
}

export interface LaymanFinding {
  fy: number;
  agencyName: string;
  category: string;
  amount: number | null;
  page: number | null;
  sourceFile: string | null;
}

/** Plain-language (Taglish) explanation lines for one finding — template-based, no invented facts. */
export function laymanFindingLines(f: LaymanFinding, fmtAmount: (n: number) => string): string[] {
  const cat = categoryPlain(f.category);
  const lines: string[] = [
    `Noong CY ${f.fy}, may nakita si COA na isang isyu sa ${cat.label.toLowerCase()} ng ${f.agencyName}.`,
    cat.ano,
    cat.bakit,
  ];
  if (f.amount != null) {
    lines.push(
      `Ayon kay COA, ${fmtAmount(f.amount)} ang halagang apektado ng isyung ito${f.page ? ` (p. ${f.page}${f.sourceFile ? `, ${f.sourceFile}` : ""})` : ""}.`,
    );
  } else {
    lines.push(
      `Walang tiyak na halaga na binanggit si COA para sa isyung ito sa dataset na ito — basahin ang orihinal na report para sa detalye.`,
    );
  }
  lines.push(
    `Hanapin ang rekomendasyon ni COA sa orihinal na report (hindi kasama sa API na ito), at tingnan kung sa susunod na taon ay bumalik pa rin ang parehong isyu. Doon umiikot ang tanong: "Naaksyunan na ba?"`,
  );
  return lines;
}
