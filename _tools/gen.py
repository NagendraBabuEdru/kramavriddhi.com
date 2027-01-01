import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from parts import head, nav, footer, FOOTER, share_bar
from og import card_url, build as build_og
from seo import SEO, SEO_TE, page_title

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPDATED = "6 October 2026"
UPDATED_ISO = "2026-10-06"

# Per-guide "Last updated" dates (ISO). Guides not listed here use UPDATED_ISO.
# When you change a guide's facts, set its date here (English and Telugu pages share it).
GUIDE_UPDATED = {
    **dict.fromkeys(["aicte-pragati-scholarship", "cbse-single-girl-child-scholarship", "lakhpati-didi",
                     "ts-indira-mahila-shakti", "pm-internship-scheme", "pm-kaushal-vikas-yojana",
                     "agnipath-agniveer", "pm-vishwakarma"], "2026-10-08"),
    **dict.fromkeys(["central-sector-scholarship", "pm-viksit-bharat-rozgar-yojana", "e-shram-card",
                     "pm-shram-yogi-maandhan", "pm-svanidhi", "ap-auto-drivers-sevalo"], "2026-10-13"),
    # batch D and E (added 18 Oct 2026)
    **dict.fromkeys(["pm-ujjwala-yojana", "pm-surya-ghar", "kisan-credit-card", "ap-fee-reimbursement", "ts-fee-reimbursement", "ap-ntr-vaidya-seva", "ap-aadabidda-nidhi", "ap-nirudyoga-bhruthi"], "2026-10-18"),
    # batch A (added 15 Oct 2026) and the Rajiv Yuva Vikasam update
    **dict.fromkeys(["ts-rajiv-yuva-vikasam", "ap-nethanna-sevalo", "ap-matsyakarula-sevalo", "ts-kalyana-lakshmi-shaadi-mubarak", "pm-fasal-bima-yojana"], "2026-10-15"),
    # 14 Oct 2026 fact check
    **dict.fromkeys(["ap-thalliki-vandanam", "ts-rythu-bharosa"], "2026-10-14"),
    **dict.fromkeys(["pm-kisan", "ap-annadata-sukhibhava"], "2026-10-15"),  # re-checked 15 Oct 2026
    # 24 Oct 2026 fact check, and batch F
    **dict.fromkeys(["pm-kisan", "ap-annadata-sukhibhava", "ap-thalliki-vandanam", "ts-rythu-bharosa", "ts-rajiv-yuva-vikasam",
                     "ap-nethanna-sevalo", "pm-fasal-bima-yojana", "ap-auto-drivers-sevalo", "ap-ntr-vaidya-seva",
                     "ap-aadabidda-nidhi", "ap-nirudyoga-bhruthi",
                     "pm-vidyalaxmi", "pm-kusum", "ts-indiramma-atmiya-bharosa"], "2026-10-24"),
    # 22 Nov 2026 fact check
    **dict.fromkeys(["ap-auto-drivers-sevalo", "ts-rajiv-yuva-vikasam", "ap-thalliki-vandanam", "ts-rythu-bharosa"], "2026-11-22"),
    # 2 Nov 2026 fact check
    **dict.fromkeys(["pm-kisan", "ap-annadata-sukhibhava", "ap-thalliki-vandanam",
                     "aicte-pragati-scholarship", "central-sector-scholarship"], "2026-11-02"),
    # 30 Nov 2026 fact check
    **dict.fromkeys(["ts-rajiv-yuva-vikasam"], "2026-11-30"),
    # 7 Dec 2026 fact check
    **dict.fromkeys(["ap-deepam-2"], "2026-12-07"),
    # 16 Dec 2026: AP Rabi non-paddy crop insurance date passed
    **dict.fromkeys(["pm-fasal-bima-yojana"], "2026-12-16"),
}
GUIDE_UPDATED.update(dict.fromkeys(["ts-rythu-bharosa", "ts-rajiv-yuva-vikasam"], "2026-12-17"))
GUIDE_UPDATED.update(dict.fromkeys(["aicte-pragati-scholarship", "central-sector-scholarship"], "2026-12-17"))
GUIDE_UPDATED.update(dict.fromkeys(["ap-auto-drivers-sevalo", "ts-rythu-bharosa", "ap-thalliki-vandanam", "ts-indiramma-atmiya-bharosa", "pm-kisan"], "2026-12-28"))
GUIDE_UPDATED.update(dict.fromkeys(["aicte-pragati-scholarship", "central-sector-scholarship", "pm-fasal-bima-yojana", "sukanya-samriddhi-yojana"], "2027-01-02"))
MONTHS = {"en": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
          "te": ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"]}
# Link preview images (rendered by og.py at the end of this script)
OG_CARDS = []
def og_card(name, title, icon, tag, facts, lang="en", foot=None):
    """foot: bottom line of the card; guides use the default "Who can apply · Benefits · How to apply"."""
    card = dict(name=name, lang=lang, title=title, icon=icon, tag=tag, facts=[list(f) for f in facts])
    if foot:
        card["foot"] = foot
    OG_CARDS.append(card)
    return card_url(card)

def guide_iso(slug):
    return GUIDE_UPDATED.get(slug, UPDATED_ISO)
def nice_date(iso, lang="en"):
    y, m, d = (int(x) for x in iso.split("-"))
    return f"{d} {MONTHS[lang][m - 1]} {y}"

def write(rel, html):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)
    print("wrote", rel)

# ---------------------------------------------------------------- schemes data
SCHEMES = [
    dict(slug="pm-kisan", name="PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)", short="PM-KISAN",
         cat="farmers", cat_label="Farmers & Agriculture", icon="🌾",
         summary="₹6,000 a year for land-holding farmer families, paid in three ₹2,000 instalments straight to the bank account."),
    dict(slug="ayushman-bharat-pm-jay", name="Ayushman Bharat PM-JAY", short="Ayushman Bharat PM-JAY",
         cat="health", cat_label="Health", icon="🏥",
         summary="Free hospital treatment up to ₹5 lakh per family per year, plus cover for every citizen aged 70 and above."),
    dict(slug="sukanya-samriddhi-yojana", name="Sukanya Samriddhi Yojana (SSY)", short="Sukanya Samriddhi Yojana",
         cat="women", cat_label="Women & Girls", icon="👧",
         summary="A high-interest, tax-free savings account for a girl child under 10, for her education and marriage."),
    dict(slug="pm-awas-yojana-urban", name="PM Awas Yojana – Urban 2.0 (PMAY-U 2.0)", short="PM Awas Yojana – Urban 2.0",
         cat="housing", cat_label="Housing", icon="🏠",
         summary="Help to build, buy or rent a house in towns and cities: ₹2.5 lakh assistance or up to ₹1.8 lakh home-loan subsidy."),
    dict(slug="pm-awas-yojana-gramin", name="PM Awas Yojana – Gramin (PMAY-G)", short="PM Awas Yojana – Gramin",
         cat="housing", cat_label="Housing", icon="🏡",
         summary="₹1.2 lakh (₹1.3 lakh in hilly and North-East areas) to build a pucca house in villages, plus toilet and wage support."),
    dict(slug="pm-mudra-yojana", name="PM Mudra Yojana (PMMY)", short="PM Mudra Yojana",
         cat="business", cat_label="Business & Self-employment", icon="💼",
         summary="Collateral-free business loans up to ₹20 lakh for small shops, services, manufacturing and allied farm activities."),
    dict(slug="atal-pension-yojana", name="Atal Pension Yojana (APY)", short="Atal Pension Yojana",
         cat="pension", cat_label="Pension & Insurance", icon="👴",
         summary="A guaranteed pension of ₹1,000 to ₹5,000 a month after 60, for anyone aged 18–40 who is not an income-tax payer."),
    dict(slug="pm-jan-dhan-yojana", name="PM Jan Dhan Yojana (PMJDY)", short="PM Jan Dhan Yojana",
         cat="banking", cat_label="Banking", icon="🏦",
         summary="A zero-balance bank account with a free RuPay card, ₹2 lakh accident cover and an overdraft of up to ₹10,000."),
    dict(slug="pm-jeevan-jyoti-bima-yojana", name="PM Jeevan Jyoti Bima Yojana (PMJJBY)", short="PM Jeevan Jyoti Bima Yojana",
         cat="pension", cat_label="Pension & Insurance", icon="🛡️",
         summary="₹2 lakh life insurance for ₹436 a year, for anyone aged 18–50 with a bank or post office account."),
    dict(slug="pm-suraksha-bima-yojana", name="PM Suraksha Bima Yojana (PMSBY)", short="PM Suraksha Bima Yojana",
         cat="pension", cat_label="Pension & Insurance", icon="🩹",
         summary="Accident insurance up to ₹2 lakh for just ₹20 a year, for anyone aged 18–70 with a bank account."),
    dict(slug="ap-annadata-sukhibhava", name="Annadata Sukhibhava (Andhra Pradesh)", short="Annadata Sukhibhava",
         state="ap", cat="farmers", cat_label="Farmers & Agriculture", icon="🌾",
         summary="₹20,000 a year for AP farmer families: ₹14,000 from the state plus ₹6,000 from PM-KISAN, in three instalments."),
    dict(slug="ap-ntr-bharosa-pension", name="NTR Bharosa Pension (Andhra Pradesh)", short="NTR Bharosa Pension",
         state="ap", cat="pension", cat_label="Pension & Insurance", icon="👵",
         summary="Monthly pensions of ₹4,000 to ₹15,000 for the elderly, widows, persons with disabilities and other groups."),
    dict(slug="ap-thalliki-vandanam", name="Thalliki Vandanam (Andhra Pradesh)", short="Thalliki Vandanam",
         state="ap", cat="education", cat_label="Education & Skills", icon="📚",
         summary="₹15,000 a year for every school-going child in Classes 1–12, with ₹13,000 paid to the mother."),
    dict(slug="ts-rythu-bharosa", name="Rythu Bharosa (Telangana)", short="Rythu Bharosa",
         state="ts", cat="farmers", cat_label="Farmers & Agriculture", icon="🚜",
         summary="₹12,000 per acre every year for Telangana farmers, paid as ₹6,000 per acre each crop season."),
    dict(slug="ts-mahalakshmi", name="Mahalakshmi Scheme (Telangana)", short="Mahalakshmi",
         state="ts", cat="women", cat_label="Women & Girls", icon="🚌",
         summary="Free TGSRTC bus travel for women and girls, and ₹500 LPG cylinders for eligible families."),
    dict(slug="ts-indiramma-indlu", name="Indiramma Indlu (Telangana)", short="Indiramma Indlu",
         state="ts", cat="housing", cat_label="Housing", icon="🏘️",
         summary="Up to ₹5 lakh to build a pucca house for poor families who don't own one, paid in stages."),
    dict(slug="ap-deepam-2", name="Deepam-2 Free Gas Cylinders (Andhra Pradesh)", short="Deepam-2",
         state="ap", cat="women", cat_label="Women & Girls", icon="🔥",
         summary="Three free LPG cylinders a year for rice card families, one every four months, refunded within 48 hours."),
    dict(slug="ap-stree-shakti", name="Stree Shakti Free Bus Travel (Andhra Pradesh)", short="Stree Shakti",
         state="ap", cat="women", cat_label="Women & Girls", icon="🚍",
         summary="Free travel for women, girls and transgender persons in APSRTC ordinary and express buses across AP."),
    dict(slug="ts-gruha-jyothi", name="Gruha Jyothi Free Electricity (Telangana)", short="Gruha Jyothi",
         state="ts", cat="housing", cat_label="Housing", icon="💡",
         summary="Zero electricity bill for eligible households that use up to 200 units a month."),
    dict(slug="ts-rajiv-aarogyasri", name="Rajiv Aarogyasri (Telangana)", short="Rajiv Aarogyasri",
         state="ts", cat="health", cat_label="Health", icon="🩺",
         summary="Cashless treatment up to ₹10 lakh per family per year for 1,835 procedures, for white ration card families."),
    dict(slug="ts-cheyutha-pension", name="Cheyutha Pension (Telangana)", short="Cheyutha Pension",
         state="ts", cat="pension", cat_label="Pension & Insurance", icon="👵",
         summary="Monthly pensions for poor elderly people, widows, single women, persons with disabilities and other groups."),
    dict(slug="aicte-pragati-scholarship", name="AICTE Pragati Scholarship for Girls", short="Pragati Scholarship",
         cat="education", cat_label="Education & Skills", icon="🎓",
         summary="₹50,000 a year for girls in AICTE-approved degree and diploma courses. 2026-27 applications closed on 31 December 2026."),
    dict(slug="cbse-single-girl-child-scholarship", name="CBSE Single Girl Child Scholarship", short="CBSE Single Girl Child",
         cat="education", cat_label="Education & Skills", icon="👩‍🎓",
         summary="₹1,000 a month in Class 11–12 for an only daughter who scored 70%+ in CBSE Class 10."),
    dict(slug="lakhpati-didi", name="Lakhpati Didi (SHG women)", short="Lakhpati Didi",
         cat="women", cat_label="Women & Girls", icon="💪",
         summary="Loans, training and business help so rural self-help group women earn ₹1 lakh+ a year."),
    dict(slug="ts-indira-mahila-shakti", name="Indira Mahila Shakti (Telangana)", short="Indira Mahila Shakti",
         state="ts", cat="business", cat_label="Business & Self-employment", icon="🏪",
         summary="Interest-free loans up to ₹10 lakh for SHGs, and women-run canteens, buses, petrol bunks and solar plants."),
    dict(slug="pm-internship-scheme", name="PM Internship Scheme", short="PM Internship Scheme",
         cat="jobs", cat_label="Jobs & Internships", icon="🧑‍💼",
         summary="Paid internships in top companies for ages 18–25: at least ₹9,000 a month plus ₹6,000 one-time."),
    dict(slug="pm-kaushal-vikas-yojana", name="PM Kaushal Vikas Yojana (PMKVY)", short="PM Kaushal Vikas Yojana",
         cat="education", cat_label="Education & Skills", icon="🛠️",
         summary="Free short skill-training courses with a government certificate, for anyone aged 15 to 59."),
    dict(slug="agnipath-agniveer", name="Agnipath Scheme (Agniveer)", short="Agnipath / Agniveer",
         cat="jobs", cat_label="Jobs & Internships", icon="🎖️",
         summary="Four years in the Army, Navy or Air Force: ₹30,000–₹40,000 a month and about ₹11.71 lakh tax-free at exit."),
    dict(slug="pm-vishwakarma", name="PM Vishwakarma", short="PM Vishwakarma",
         cat="business", cat_label="Business & Self-employment", icon="🔨",
         summary="For carpenters, tailors, barbers and other artisans: paid training, ₹15,000 toolkit and loans up to ₹3 lakh at 5%."),
    dict(slug="ts-rajiv-yuva-vikasam", name="Rajiv Yuva Vikasam (Telangana)", short="Rajiv Yuva Vikasam",
         state="ts", cat="business", cat_label="Business & Self-employment", icon="🚀",
         summary="Announced ₹50,000–₹4 lakh self-employment support for SC/ST/BC/minority youth. The first phase planned for 19 Nov 2026 is not confirmed."),
    dict(slug="central-sector-scholarship", name="Central Sector Scholarship for College Students (CSSS)", short="Central Sector Scholarship",
         cat="education", cat_label="Education & Skills", icon="🎓",
         summary="₹12,000–₹20,000 a year for college students in the top 20% of their Class 12 board. 2026-27 applications closed on 31 December 2026."),
    dict(slug="pm-viksit-bharat-rozgar-yojana", name="PM Viksit Bharat Rozgar Yojana (First Job)", short="PM Viksit Bharat Rozgar Yojana",
         cat="jobs", cat_label="Jobs & Internships", icon="🧾",
         summary="Up to ₹15,000 for first-time employees who join a job with PF (EPFO) between Aug 2025 and Jul 2027."),
    dict(slug="e-shram-card", name="e-Shram Card for Unorganised Workers", short="e-Shram Card",
         cat="jobs", cat_label="Jobs & Internships", icon="👷",
         summary="Free national ID for daily-wage, gig and other unorganised workers aged 16–59, linking them to welfare schemes."),
    dict(slug="pm-shram-yogi-maandhan", name="PM Shram Yogi Maandhan (Pension for Workers)", short="PM Shram Yogi Maandhan",
         cat="pension", cat_label="Pension & Insurance", icon="🧓",
         summary="₹3,000 monthly pension at 60 for workers earning up to ₹15,000 a month. Join at 18–40; the government matches your payment."),
    dict(slug="pm-svanidhi", name="PM SVANidhi (Loans for Street Vendors)", short="PM SVANidhi",
         cat="business", cat_label="Business & Self-employment", icon="🛒",
         summary="Collateral-free loans of ₹15,000, ₹25,000 and ₹50,000 for street vendors, with a 7% interest subsidy. Open until 2030."),
    dict(slug="ap-auto-drivers-sevalo", name="Auto Drivers Sevalo (Andhra Pradesh)", short="Auto Drivers Sevalo",
         state="ap", cat="business", cat_label="Business & Self-employment", icon="🛺",
         summary="₹15,000 a year for auto, taxi and maxi-cab owner-drivers in AP. New applications closed 24 Dec 2026; e-KYC 1–5 Jan, launch planned 10 Jan 2027 (reported)."),
    dict(slug="ap-nethanna-sevalo", name="Nethanna Sevalo for Handloom Weavers (Andhra Pradesh)", short="Nethanna Sevalo",
         state="ap", cat="business", cat_label="Business & Self-employment", icon="🧵",
         summary="₹25,000 a year for BPL handloom weaver families who own a loom. 2nd phase payment date not yet announced."),
    dict(slug="ap-matsyakarula-sevalo", name="Matsyakarula Sevalo for Fishermen (Andhra Pradesh)", short="Matsyakarula Sevalo",
         state="ap", cat="farmers", cat_label="Farmers & Agriculture", icon="🐟",
         summary="₹20,000 a year for sea fishermen families during the 15 April–14 June fishing ban. 2026 paid in May."),
    dict(slug="ts-kalyana-lakshmi-shaadi-mubarak", name="Kalyana Lakshmi & Shaadi Mubarak (Telangana)", short="Kalyana Lakshmi / Shaadi Mubarak",
         state="ts", cat="women", cat_label="Women & Girls", icon="💍",
         summary="₹1,00,116 once for the marriage of a girl from a poor SC, ST, BC, EBC or minority family, paid to her mother."),
    dict(slug="pm-fasal-bima-yojana", name="PM Fasal Bima Yojana (Crop Insurance)", short="PM Fasal Bima Yojana",
         cat="farmers", cat_label="Farmers & Agriculture", icon="🌦️",
         summary="Low-cost crop insurance against drought, floods, pests and unseasonal rain. AP Rabi 2026-27: enrolment has closed (paddy on 31 Dec, other crops on 15 Dec)."),
    dict(slug="ap-fee-reimbursement", name="Fee Reimbursement & Post-Matric Scholarships (Andhra Pradesh)", short="AP Fee Reimbursement",
         state="ap", cat="education", cat_label="Education & Skills", icon="🏫",
         summary="Full tuition fee for college students from families earning up to ₹2.5 lakh, plus ₹10,000–₹20,000 a year for food and hostel to the mother."),
    dict(slug="ts-fee-reimbursement", name="Fee Reimbursement & Post-Matric Scholarships (Telangana)", short="TS Fee Reimbursement",
         state="ts", cat="education", cat_label="Education & Skills", icon="🏫",
         summary="Tuition fee and maintenance for SC, ST, BC, EBC, minority and disabled students through ePASS. From 2026-27, paid to students' accounts."),
    dict(slug="ap-ntr-vaidya-seva", name="Dr NTR Vaidya Seva Health Scheme (Andhra Pradesh)", short="NTR Vaidya Seva",
         state="ap", cat="health", cat_label="Health", icon="🏥",
         summary="Cashless treatment up to ₹25 lakh per family a year for 3,257 procedures. New universal health policy approved; start not yet confirmed."),
    dict(slug="ap-aadabidda-nidhi", name="Aadabidda Nidhi ₹1,500 for Women (Andhra Pradesh)", short="Aadabidda Nidhi",
         state="ap", cat="women", cat_label="Women & Girls", icon="👩",
         summary="₹1,500 a month promised for women aged 18+ in the 2024 Super Six. Not started as of October 2026: no order, no application."),
    dict(slug="ap-nirudyoga-bhruthi", name="Nirudyoga Bhruthi Unemployment Allowance (Andhra Pradesh)", short="Nirudyoga Bhruthi",
         state="ap", cat="jobs", cat_label="Jobs & Internships", icon="🧑‍🎓",
         summary="₹3,000 a month promised for unemployed youth in the 2024 Super Six. Not started as of October 2026: no order, no application."),
    dict(slug="pm-ujjwala-yojana", name="PM Ujjwala Yojana (Free LPG Connection)", short="PM Ujjwala Yojana",
         cat="women", cat_label="Women & Girls", icon="🔥",
         summary="Free LPG connection, first refill and stove for women from poor families. ₹300 subsidy now on 4 refills a year (from June 2026)."),
    dict(slug="pm-surya-ghar", name="PM Surya Ghar Muft Bijli Yojana (Rooftop Solar)", short="PM Surya Ghar",
         cat="housing", cat_label="Housing", icon="☀️",
         summary="Up to ₹78,000 subsidy to put solar panels on your roof and get up to 300 units of power a month. Open till March 2027."),
    dict(slug="kisan-credit-card", name="Kisan Credit Card (KCC)", short="Kisan Credit Card",
         cat="farmers", cat_label="Farmers & Agriculture", icon="💳",
         summary="Crop loans for farmers, fish farmers and livestock farmers at 7% interest, 4% if repaid on time. Up to ₹2 lakh without collateral."),
    dict(slug="pm-vidyalaxmi", name="PM Vidyalaxmi Education Loan Scheme", short="PM Vidyalaxmi",
         cat="education", cat_label="Education & Skills", icon="🎓",
         summary="Education loans with no collateral or guarantor for students in top colleges. 3% interest help if family income is up to ₹8 lakh."),
    dict(slug="pm-kusum", name="PM-KUSUM (Solar Pumps for Farmers)", short="PM-KUSUM",
         cat="farmers", cat_label="Farmers & Agriculture", icon="🌞",
         summary="Up to 30% central subsidy for solar pumps, plus the state's share. Apply only through your state agency; beware fake websites."),
    dict(slug="ts-indiramma-atmiya-bharosa", name="Indiramma Atmiya Bharosa (Telangana)", short="Indiramma Atmiya Bharosa",
         state="ts", cat="farmers", cat_label="Farmers & Agriculture", icon="🤝",
         summary="₹12,000 a year promised for landless farm labour families. Only part of the first instalment was paid in 2025; stalled since."),
]
DISPLAY = list(reversed(SCHEMES))  # newest first
CATEGORIES = [
    ("all", "All"),
    ("farmers", "Farmers & Agriculture"),
    ("health", "Health"),
    ("housing", "Housing"),
    ("business", "Business & Self-employment"),
    ("pension", "Pension & Insurance"),
    ("women", "Women & Girls"),
    ("banking", "Banking"),
    ("education", "Education & Skills"),
    ("jobs", "Jobs & Internships"),
]

STATES = {
    "central": dict(label="Central Government", short="Central", hub=None),
    "ap": dict(label="Andhra Pradesh", short="Andhra Pradesh", hub="/schemes/andhra-pradesh/"),
    "ts": dict(label="Telangana", short="Telangana", hub="/schemes/telangana/"),
}
def st(s):
    return s.get("state", "central")

def scheme_card(s):
    state_tag = "" if st(s) == "central" else f'<span class="tag state">{STATES[st(s)]["short"]}</span>'
    return f"""        <a class="card" href="/schemes/{s["slug"]}/" data-cat="{s["cat"]}" data-state="{st(s)}" data-name="{s["name"].lower()} {s["short"].lower()} {STATES[st(s)]["label"].lower()}">

          <h3>{s["name"]}</h3>
          <p>{s["summary"]}</p>
          <div class="tags">{state_tag}<span class="tag">{s["cat_label"]}</span></div>
        </a>
"""

# ---------------------------------------------------------------- schemes index
STATE_FILTERS = [("all", "All"), ("central", "Central"), ("ap", "Andhra Pradesh"), ("ts", "Telangana")]
state_chips = "\n".join(
    f'        <button class="chip" type="button" data-state-filter="{k}" aria-pressed="{"true" if k=="all" else "false"}">{v}</button>'
    for k, v in STATE_FILTERS)
chips = "\n".join(
    f'        <button class="chip" type="button" data-filter="{k}" aria-pressed="{"true" if k=="all" else "false"}">{v}</button>'
    for k, v in CATEGORIES)
write("schemes/index.html",
    head(page_title("Government Schemes 2026: Central, AP & Telangana Guides"),
         "Simple, step-by-step guides to central government schemes and Andhra Pradesh and Telangana state schemes: who can apply, benefits, documents and how to apply.",
         "/schemes/")
    + nav("schemes") + f"""
    <p class="crumbs"><a href="/">Home</a> › Schemes</p>
    <header class="page-head">
      <h1>Government schemes, explained simply</h1>
      <p>Clear guides to central schemes and Andhra Pradesh and Telangana state schemes: who can apply, what you get, which documents you need, and how to apply on the official portal.</p>
      <p class="lang-switch"><a href="/te/schemes/" lang="te">తెలుగులో పథకాలు చదవండి</a> &nbsp;·&nbsp; <a href="/updates/">Latest updates &amp; deadlines</a></p>{share_bar("/schemes/", "Government schemes explained simply: who can apply, benefits, documents and how to apply. Central, Andhra Pradesh and Telangana.")}
    </header>

    <div class="filters" role="group" aria-label="Filter by government">
{state_chips}
    </div>
    <div class="filters" role="group" aria-label="Filter by category">
{chips}
    </div>
    <input class="search" type="search" placeholder="Search schemes…" aria-label="Search schemes">
    <a class="cta" href="/schemes/for-men/"><div><strong>Schemes for boys &amp; men</strong><br><span class="muted" style="font-size:0.9rem">Scholarships, first-job reward, workers&#39; pension, vendor loans and more.</span></div></a>
    <a class="cta" href="/schemes/for-youth/"><div><strong>Opportunities for youth</strong><br><span class="muted" style="font-size:0.9rem">Paid internships, Agniveer, free skill training and business loans.</span></div></a>
    <a class="cta" href="/schemes/for-women/"><div><strong>Schemes for girls &amp; women</strong><br><span class="muted" style="font-size:0.9rem">Scholarships, business loans, SHG support and more, in one place.</span></div></a>
    <a class="cta" href="/tools/scheme-eligibility-checker/"><div><strong>Not sure which schemes are for you?</strong><br><span class="muted" style="font-size:0.9rem">Answer a few questions and see the schemes that may suit you.</span></div></a>
    <a class="cta" href="/tools/"><div><strong>Free calculators</strong><br><span class="muted" style="font-size:0.9rem">Atal Pension contribution by age · Sukanya Samriddhi maturity amount</span></div></a>

    <div class="grid" id="scheme-list">
{"".join(scheme_card(s) for s in DISPLAY)}    </div>
    <p class="empty" id="empty">No schemes match yet. New guides are added every week.</p>

    <p class="soon-list"><strong>Coming soon:</strong> National Scholarship Portal, PM-KUSUM (solar pumps), Stand-Up India (when relaunched), and more Andhra Pradesh and Telangana schemes.</p>

    <div class="note" style="margin-top:32px">Kramavriddhi is an independent information website, not a government website. We never ask for your Aadhaar, bank details or any fee. Always apply only on the official portal linked in each guide.</div>

    <script>
      (function () {{
        var catChips = document.querySelectorAll('[data-filter]');
        var stateChips = document.querySelectorAll('[data-state-filter]');
        var cards = document.querySelectorAll('#scheme-list .card');
        var search = document.querySelector('.search');
        var empty = document.getElementById('empty');
        var cat = 'all', state = 'all';
        var m = /[?&]state=(central|ap|ts)/.exec(location.search);
        if (m) state = m[1];
        function press(list, attr, val) {{
          list.forEach(function (x) {{ x.setAttribute('aria-pressed', x.getAttribute(attr) === val ? 'true' : 'false'); }});
        }}
        function apply() {{
          var q = search.value.trim().toLowerCase();
          var shown = 0;
          cards.forEach(function (c) {{
            var ok = (cat === 'all' || c.dataset.cat === cat) && (state === 'all' || c.dataset.state === state) && (!q || c.dataset.name.indexOf(q) !== -1);
            c.style.display = ok ? '' : 'none';
            if (ok) shown++;
          }});
          empty.style.display = shown ? 'none' : 'block';
        }}
        catChips.forEach(function (b) {{
          b.addEventListener('click', function () {{ cat = b.dataset.filter; press(catChips, 'data-filter', cat); apply(); }});
        }});
        stateChips.forEach(function (b) {{
          b.addEventListener('click', function () {{ state = b.dataset.stateFilter; press(stateChips, 'data-state-filter', state); apply(); }});
        }});
        search.addEventListener('input', apply);
        press(stateChips, 'data-state-filter', state);
        apply();
      }})();
    </script>
""" + FOOTER)

# ---------------------------------------------------------------- article shell
# Guides that also have a Telugu version (content in te_content.py)
from te_content import TE
SOURCES = {}

def article(s, lede, facts, body, faqs, sources, description):
    SOURCES[s["slug"]] = sources
    has_te = s["slug"] in TE
    alts = {"en": f'/schemes/{s["slug"]}/', "te": f'/te/schemes/{s["slug"]}/'} if has_te else None
    lang_switch = f'\n        <p class="lang-switch"><a href="/te/schemes/{s["slug"]}/" lang="te">తెలుగులో చదవండి</a></p>' if has_te else ""
    hub = STATES[st(s)]["hub"]
    state_crumb = f'<a href="{hub}">{STATES[st(s)]["label"]}</a> › ' if hub else ""
    facts_html = "\n".join(f'        <div class="fact"><small>{k}</small><strong>{v}</strong></div>' for k, v in facts)
    faq_html = "\n".join(f'      <details><summary>{q}</summary><p>{a}</p></details>' for q, a in faqs)
    src_html = "\n".join(f'        <li><a href="{u}" target="_blank" rel="noopener">{t}</a></li>' for t, u in sources)
    ld = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": s["name"] + " explained",
        "dateModified": guide_iso(s["slug"]),
        "author": {"@type": "Organization", "name": "Kramavriddhi"},
        "publisher": {"@type": "Organization", "name": "Kramavriddhi"},
        "mainEntityOfPage": f"https://kramavriddhi.com/schemes/{s['slug']}/",
    }
    faq_ld = {
        "@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": [{"@type": "Question", "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs],
    }
    extra = ('\n  <script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>'
             + '\n  <script type="application/ld+json">' + json.dumps(faq_ld, ensure_ascii=False) + '</script>')
    img = og_card(s["slug"], s["short"], s["icon"], f'{STATES[st(s)]["short"]} scheme', facts[:3])
    path = f'/schemes/{s["slug"]}/'
    share_text = f'{s["short"]}: {s["summary"]}'
    seo_title, description = SEO.get(s["slug"], (f'{s["name"]}: Eligibility, Benefits & How to Apply', description))
    return (head(page_title(seo_title), description,
                 path, extra, alternates=alts, image=img, og_type="article")
        + nav("schemes") + f'''
    <div class="narrow">
      <p class="crumbs"><a href="/">Home</a> › <a href="/schemes/">Schemes</a> › {state_crumb}{s["short"]}</p>
      <article>
        <header class="article-head">
        <h1>{s["name"]}</h1>
        <p class="lede">{lede}</p>
        </header>
        <div class="meta"><span>Last updated: {nice_date(guide_iso(s["slug"]))}</span><span>{STATES[st(s)]["label"]} scheme</span><span>{s["cat_label"]}</span></div>{lang_switch}

        <div class="facts">
{facts_html}
        </div>{share_bar(path, share_text)}
{body}
        <h2>Frequently asked questions</h2>
{faq_html}
{share_bar(path, share_text, big=True)}

        <h2>Sources</h2>
        <ul class="sources">
{src_html}
        </ul>
        <div class="note">This guide is for general information only. Scheme rules, amounts and dates can change. Always check the official portal before applying. Kramavriddhi is not affiliated with the Government of India.</div>
      </article>
    </div>
''' + FOOTER)

# ---------------------------------------------------------------- PM-KISAN
s = SCHEMES[0]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM-KISAN gives ₹6,000 every year to land-holding farmer families across India. The money comes in three instalments of ₹2,000, sent directly to the farmer's Aadhaar-linked bank account.",
    description="PM-KISAN explained: ₹6,000 a year for farmers. Eligibility, who is excluded, eKYC, documents, how to register and check status, latest instalment.",
    facts=[("Benefit", "₹6,000 / year"), ("Paid as", "3 × ₹2,000"), ("Who", "Land-holding farmer families"), ("Latest instalment", "24th, 30 Oct 2026")],
    body='''
        <h2>What is PM-KISAN?</h2>
        <p>Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) is a Central Government scheme that gives income support to farmers. It started in February 2019 and is fully funded by the Government of India. The money is paid through Direct Benefit Transfer (DBT), so it reaches the farmer's bank account without any middleman.</p>
        <p>For the scheme, a <strong>farmer family</strong> means husband, wife and minor children who own cultivable land as per state land records.</p>

        <h2>Latest update</h2>
        <p>The <strong>24th instalment</strong> was released on <strong>30 October 2026</strong> at Banaskantha, Gujarat. According to PIB, about <strong>₹18,690 crore</strong> reached <strong>9.34 crore farmers</strong> (₹2,000 each). The 23rd instalment came on 20 June 2026.</p>
        <div class="note"><strong>Did not get the 24th instalment?</strong> Check "Know Your Status" on pmkisan.gov.in. The usual reasons are pending eKYC, land seeding not done, or a bank account not linked to Aadhaar. <strong>25th instalment:</strong> instalments come about every four months, so it is likely in early 2027, but no date has been announced (28 December 2026). Ignore dates shared on WhatsApp until PIB or pmkisan.gov.in confirms them.</div>
        <div class="note"><strong>Checks on who qualifies:</strong> pmkisan.gov.in says payments are held back in some suspected cases until physical verification is done, for example land bought after 1 February 2019, or more than one member of a family getting the money. On 27 December 2026, news reports said the Centre will also check ration card data, and that a family may be left out if any one member pays income tax. We have not found the official order for this. Check "Know Your Status" to see if your payment is on hold.</div>
        <p>On <strong>31 July 2026</strong>, the Union Cabinet approved <strong>continuing PM-KISAN from 2026-27 to 2030-31</strong> with an outlay of ₹3.15 lakh crore, so the ₹6,000 a year support will continue.</p>

        <h2>Benefits</h2>
        <ul>
          <li>₹6,000 per year per eligible farmer family.</li>
          <li>Paid in three equal instalments of ₹2,000, roughly every four months.</li>
          <li>Sent directly to the Aadhaar-seeded bank account.</li>
        </ul>

        <h2>Who can apply?</h2>
        <p>All land-holding farmer families whose names appear in state land records, subject to the exclusions below.</p>

        <h3>Who cannot get PM-KISAN?</h3>
        <p>Families where any member falls into one of these groups are not eligible:</p>
        <ul>
          <li>Institutional land holders.</li>
          <li>People who hold or held constitutional posts.</li>
          <li>Former and present Ministers, MPs, MLAs, MLCs, Mayors of municipal corporations and Chairpersons of District Panchayats.</li>
          <li>Serving or retired officers and employees of Central or State Government, PSUs, and regular employees of local bodies (Multi Tasking Staff, Class IV and Group D employees are <em>not</em> excluded).</li>
          <li>Retired pensioners with a monthly pension of ₹10,000 or more (except Multi Tasking Staff, Class IV and Group D).</li>
          <li>Anyone who paid income tax in the last assessment year.</li>
          <li>Registered professionals practising as doctors, engineers, lawyers, chartered accountants or architects.</li>
        </ul>

        <h2>Three things you must complete</h2>
        <ol>
          <li><strong>eKYC</strong> is mandatory. You can do it by OTP on the PM-KISAN portal, by fingerprint at a Common Service Centre (CSC), or by face authentication in the official PM-KISAN mobile app.</li>
          <li><strong>Aadhaar-seeded bank account.</strong> Your bank account must be linked to Aadhaar and enabled for DBT.</li>
          <li><strong>Land seeding.</strong> Your land details must be verified and linked by the state.</li>
        </ol>
        <div class="note">If any of these is pending, your instalment can be stopped. Check your status before each instalment.</div>

        <h2>Documents needed</h2>
        <ul>
          <li>Aadhaar card</li>
          <li>Bank account details (account linked with Aadhaar)</li>
          <li>Land ownership records</li>
          <li>Mobile number (linked with Aadhaar for OTP eKYC)</li>
        </ul>

        <h2>How to apply</h2>
        <h3>Online</h3>
        <ol>
          <li>Go to the official portal <a href="https://pmkisan.gov.in" target="_blank" rel="noopener">pmkisan.gov.in</a>.</li>
          <li>Under <strong>Farmers Corner</strong>, click <strong>New Farmer Registration</strong>.</li>
          <li>Choose Rural or Urban farmer, enter your Aadhaar number and mobile number, and verify with OTP.</li>
          <li>Fill in your personal, bank and land details, and submit.</li>
          <li>Your application is verified by the state government. Once approved, you start receiving instalments.</li>
        </ol>
        <h3>Offline</h3>
        <p>Visit your nearest <strong>Common Service Centre (CSC)</strong>, or contact your local revenue officer (Patwari) or the PM-KISAN nodal officer of your state.</p>

        <h2>How to check your status</h2>
        <ol>
          <li>Open <a href="https://pmkisan.gov.in" target="_blank" rel="noopener">pmkisan.gov.in</a>.</li>
          <li>Click <strong>Know Your Status</strong>.</li>
          <li>Enter your registration number (use "Know your registration number" if you have forgotten it) and the captcha, then get your status with OTP.</li>
          <li>Check that eKYC, land seeding and Aadhaar bank seeding all show <strong>Yes</strong>.</li>
        </ol>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://pmkisan.gov.in" target="_blank" rel="noopener">pmkisan.gov.in</a><br>
          <strong>PM-KISAN helpline:</strong> 155261 / 011-24300606
        </div>
''',
    faqs=[
        ("How much money do farmers get under PM-KISAN?", "₹6,000 per year per eligible farmer family, paid in three instalments of ₹2,000 each."),
        ("Is eKYC compulsory for PM-KISAN?", "Yes. eKYC is mandatory for all registered farmers. It can be done by OTP on pmkisan.gov.in, by biometrics at a CSC, or by face authentication in the PM-KISAN app."),
        ("Can a tenant farmer get PM-KISAN?", "The scheme is for land-holding farmer families whose names are in the state land records. Tenant farmers who do not own land are generally not covered."),
        ("Can both husband and wife get PM-KISAN separately?", "No. The benefit is per farmer family (husband, wife and minor children), so only one member of the family receives it."),
        ("Has the PM-KISAN 24th instalment been released?", "Yes. It was released on 30 October 2026: about ₹18,690 crore to 9.34 crore farmers, ₹2,000 each (PIB)."),
        ("When will the PM-KISAN 25th instalment come?", "No date has been announced yet (28 December 2026). Instalments come about every four months, so it is likely in early 2027. Wait for PIB or pmkisan.gov.in."),
        ("Why did my PM-KISAN instalment stop?", "Common reasons are pending eKYC, bank account not seeded with Aadhaar, land seeding not done, or the family falling into an exclusion category. Check 'Know Your Status' on pmkisan.gov.in."),
    ],
    sources=[
        ("PM-KISAN official portal", "https://pmkisan.gov.in"),
        ("Munsif Daily: Centre tightens PM-KISAN norms, ration card data (27 Dec 2026, news report)", "https://munsifdaily.com/centre-tightens-pm-kisan-eligibility-norms-ration-card-data/"),
        ("PIB: Eligibility criteria of PM-KISAN", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2146932"),
        ("PIB: Cabinet approves continuation of PM-KISAN from 2026-27 to 2030-31", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2292437"),
        ("PIB Backgrounder: 24th instalment of PM-KISAN (30 Oct 2026)", "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2330414&reg=48&lang=2"),
    ]))

# ---------------------------------------------------------------- PM-JAY
s = SCHEMES[1]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Ayushman Bharat PM-JAY gives eligible families free, cashless hospital treatment worth up to ₹5 lakh every year at government and empanelled private hospitals anywhere in India. Since October 2024, every citizen aged 70 or above is also covered, whatever their income.",
    description="Ayushman Bharat PM-JAY explained: ₹5 lakh free treatment per family, eligibility, Ayushman Vay Vandana card for 70+, how to check eligibility and download the Ayushman card.",
    facts=[("Cover", "₹5 lakh / family / year"), ("Treatment", "Cashless, in hospital"), ("Age 70+", "Covered, any income"), ("Helpline", "14555")],
    body='''
        <h2>What is PM-JAY?</h2>
        <p>Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (AB PM-JAY) is the Government of India's health assurance scheme, run by the National Health Authority (NHA). It pays for hospital treatment of eligible families, so they do not have to spend from their own pocket.</p>

        <h2>Benefits</h2>
        <ul>
          <li>Cover of <strong>₹5 lakh per family per year</strong> for secondary and tertiary care hospitalisation.</li>
          <li><strong>Cashless and paperless</strong> treatment at public and empanelled private hospitals.</li>
          <li>Covers up to 3 days of pre-hospitalisation and 15 days of post-hospitalisation expenses, such as diagnostics and medicines.</li>
          <li>No limit on family size, age or gender.</li>
          <li>Pre-existing diseases are covered from day one.</li>
          <li>Works across India: you can get treatment in an empanelled hospital in any state.</li>
        </ul>

        <h2>Who is eligible?</h2>
        <h3>1. Families identified from SECC 2011 data</h3>
        <p>Eligibility is based on the Socio-Economic Caste Census (SECC) 2011. In rural areas, families covered include those that meet at least one of these conditions:</p>
        <ul>
          <li>Only one room with kucha walls and kucha roof.</li>
          <li>No adult member between 16 and 59 years.</li>
          <li>No adult male member between 16 and 59 years.</li>
          <li>A disabled member and no able-bodied adult member.</li>
          <li>SC/ST households.</li>
          <li>Landless households earning mainly from manual casual labour.</li>
        </ul>
        <p>Some families are included automatically, such as households without shelter, destitute families, manual scavenger families, primitive tribal groups and legally released bonded labourers. In urban areas, eligibility is based on occupation, for example rag pickers, domestic workers, street vendors, construction workers and similar categories.</p>
        <p>Many states have extended the scheme to more families using their own lists, so check your eligibility even if you are not in SECC 2011.</p>

        <h3>2. All senior citizens aged 70 and above (Ayushman Vay Vandana card)</h3>
        <p>Since 29 October 2024, every Indian citizen aged <strong>70 years or above</strong> is eligible, <strong>irrespective of income</strong>. Age is taken from the Aadhaar card.</p>
        <ul>
          <li>Seniors aged 70+ who are <strong>not</strong> in an already-covered family get ₹5 lakh per year on a family basis (shared with a spouse who is also 70+).</li>
          <li>Seniors aged 70+ whose family is <strong>already</strong> covered under PM-JAY get an <strong>additional top-up of up to ₹5 lakh per year</strong> just for themselves, which they do not share with younger family members.</li>
          <li>Seniors already using CGHS, ECHS or Ayushman CAPF can either stay with their existing scheme or choose PM-JAY.</li>
          <li>Seniors with private health insurance or ESI can also get the card.</li>
        </ul>

        <h2>How to check eligibility and get the Ayushman card</h2>
        <h3>Online (website or app)</h3>
        <ol>
          <li>Go to <a href="https://beneficiary.nha.gov.in" target="_blank" rel="noopener">beneficiary.nha.gov.in</a> or install the official <strong>Ayushman App</strong> from the Play Store / App Store.</li>
          <li>Log in with your mobile number and OTP.</li>
          <li>Search with your state, scheme (PM-JAY) and Aadhaar number or other details. For 70+, choose the senior citizen enrolment option.</li>
          <li>If your name appears, complete <strong>Aadhaar eKYC</strong>.</li>
          <li>Once approved, download your Ayushman card.</li>
        </ol>
        <h3>Offline</h3>
        <p>Visit the <strong>Ayushman Mitra</strong> help desk at any empanelled hospital, or a Common Service Centre (CSC), with your Aadhaar card and ration card.</p>

        <h2>Documents needed</h2>
        <ul>
          <li>Aadhaar card (for eKYC; age proof for 70+)</li>
          <li>Ration card or family ID, if asked</li>
          <li>Mobile number</li>
        </ul>

        <h2>How to use it at a hospital</h2>
        <ol>
          <li>Find an empanelled hospital near you on <a href="https://hospitals.pmjay.gov.in" target="_blank" rel="noopener">hospitals.pmjay.gov.in</a>.</li>
          <li>Go to the Ayushman Mitra desk and show your Ayushman card or Aadhaar.</li>
          <li>Your identity is verified and the treatment is approved under the scheme. You do not pay for covered treatment.</li>
        </ol>

        <div class="official">
          <strong>Official websites:</strong> <a href="https://nha.gov.in/PM-JAY" target="_blank" rel="noopener">nha.gov.in/PM-JAY</a> · <a href="https://beneficiary.nha.gov.in" target="_blank" rel="noopener">beneficiary.nha.gov.in</a><br>
          <strong>Toll-free helpline:</strong> 14555
        </div>
''',
    faqs=[
        ("How much cover does the Ayushman card give?", "₹5 lakh per family per year for hospitalisation at empanelled hospitals. Senior citizens aged 70+ in already-covered families get an extra top-up of up to ₹5 lakh for themselves."),
        ("Is there any income limit for the 70+ Ayushman Vay Vandana card?", "No. Every Indian citizen aged 70 or above is eligible irrespective of income. Age is verified from Aadhaar."),
        ("Does PM-JAY cover OPD or doctor consultations?", "PM-JAY is mainly for hospitalisation (secondary and tertiary care), including 3 days before and 15 days after admission. Regular OPD visits are generally not covered."),
        ("Can I use my Ayushman card in another state?", "Yes. PM-JAY is portable, so you can get treatment at empanelled hospitals across India."),
        ("Do I have to pay to get the Ayushman card?", "You can generate the card yourself free of cost on beneficiary.nha.gov.in or the Ayushman App. Beware of anyone asking for money to 'approve' your card."),
    ],
    sources=[
        ("National Health Authority: About PM-JAY", "https://nha.gov.in/PM-JAY"),
        ("PIB: Cabinet approves health cover for all citizens aged 70+ (Sept 2024)", "https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2053883"),
        ("NHA: FAQs on benefits for senior citizens (PDF)", "https://nha.gov.in/img/resources/English_FAQs_related_to_the_benefits_for_senior_citizens.pdf"),
    ]))

# ---------------------------------------------------------------- SSY
s = SCHEMES[2]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Sukanya Samriddhi Yojana is a government-backed savings account for a girl child below 10 years. It earns one of the highest interest rates among small savings schemes, and the money is tax-free, which makes it a popular way to save for a daughter's education and marriage.",
    description="Sukanya Samriddhi Yojana explained: 8.2% interest (Jan–Mar 2027), ₹250 to ₹1.5 lakh deposit, 21-year maturity, withdrawal rules, tax benefits and how to open an SSY account.",
    facts=[("Interest (Jan–Mar 2027)", "8.2% a year"), ("Deposit", "₹250 – ₹1.5 lakh / year"), ("Girl's age", "Below 10 years"), ("Matures in", "21 years")],
    body='''
        <h2>What is Sukanya Samriddhi Yojana?</h2>
        <p>Sukanya Samriddhi Yojana (SSY) is a small savings scheme of the Government of India, launched in January 2015 under the <em>Beti Bachao Beti Padhao</em> campaign. Parents or legal guardians open the account in the girl's name and deposit money every year. The government sets the interest rate every quarter.</p>

        <h2>Current interest rate</h2>
        <p>For the quarter <strong>January–March 2027</strong>, SSY earns <strong>8.2% per year</strong>, compounded yearly. The rate has stayed at 8.2% since January 2024. It is reviewed every quarter by the Ministry of Finance.</p>

        <h2>Key rules at a glance</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Rule</th><th>Details</th></tr>
          <tr><td>Who can open</td><td>Parent or legal guardian, for a girl child below 10 years of age</td></tr>
          <tr><td>Number of accounts</td><td>One account per girl; maximum two per family (more allowed in case of twins or triplets)</td></tr>
          <tr><td>Minimum deposit</td><td>₹250 per financial year</td></tr>
          <tr><td>Maximum deposit</td><td>₹1,50,000 per financial year</td></tr>
          <tr><td>Deposit period</td><td>15 years from the date of opening</td></tr>
          <tr><td>Maturity</td><td>21 years from the date of opening</td></tr>
          <tr><td>Where to open</td><td>Any post office or authorised bank</td></tr>
        </table>
        </div>

        <h2>How much can you save? (example)</h2>
        <p>If the interest rate stayed at 8.2% for the whole period, yearly deposits at the start of each year for 15 years would grow roughly like this by maturity (21 years). Try your own amount in our <a href="/tools/sukanya-samriddhi-calculator/">Sukanya Samriddhi calculator</a>.</p>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Yearly deposit</th><th>Total you deposit</th><th>Approx. maturity amount</th></tr>
          <tr><td>₹12,000 (₹1,000/month)</td><td>₹1.8 lakh</td><td>about ₹5.7 lakh</td></tr>
          <tr><td>₹60,000 (₹5,000/month)</td><td>₹9 lakh</td><td>about ₹28.7 lakh</td></tr>
          <tr><td>₹1,50,000 (maximum)</td><td>₹22.5 lakh</td><td>about ₹71.8 lakh</td></tr>
        </table>
        </div>
        <p class="muted" style="font-size:0.9rem">This is only an illustration. The real amount depends on future interest rates, which change every quarter, and on when you deposit.</p>

        <a class="cta" href="/tools/sukanya-samriddhi-calculator/"><div><strong>Sukanya Samriddhi Calculator</strong><br><span class="muted" style="font-size:0.9rem">Try your own yearly amount and see the year-by-year growth.</span></div></a>

        <h2>Withdrawal and closure</h2>
        <ul>
          <li><strong>For education:</strong> up to 50% of the balance (as at the end of the previous financial year) can be withdrawn once the girl turns 18 or passes Class 10, whichever is earlier. It can be taken in one go or yearly, for up to five years.</li>
          <li><strong>For marriage:</strong> the account can be closed early for the girl's marriage after she turns 18, with an application made within one month before or three months after the marriage.</li>
          <li><strong>Other early closure:</strong> allowed on the death of the account holder, or on compassionate grounds (such as a life-threatening illness of the girl or death of the guardian), but only after 5 years from opening.</li>
          <li><strong>Maturity:</strong> the account matures 21 years after it was opened.</li>
        </ul>

        <h2>What if you miss a deposit?</h2>
        <p>If the minimum ₹250 is not deposited in a financial year, the account goes into <strong>default</strong>. You can revive it within the 15-year deposit period by paying the minimum deposit for each missed year plus a penalty of <strong>₹50 per year</strong> of default.</p>

        <h2>Tax benefits</h2>
        <p>SSY has "exempt-exempt-exempt" status: deposits qualify for tax deduction up to ₹1.5 lakh a year under the old tax regime (the deduction commonly known as Section 80C), and both the interest and the maturity amount are tax-free. The deduction is not available under the new tax regime. Tax laws change, so check with a tax adviser for your situation.</p>

        <h2>Documents needed</h2>
        <ul>
          <li>SSY account opening form (available at the post office or bank)</li>
          <li>Birth certificate of the girl child</li>
          <li>Identity and address proof of the parent or guardian (for example Aadhaar and PAN)</li>
          <li>Passport-size photographs</li>
          <li>First deposit (minimum ₹250)</li>
        </ul>

        <h2>How to open an account</h2>
        <ol>
          <li>Visit your nearest post office or an authorised bank branch.</li>
          <li>Fill in the SSY account opening form.</li>
          <li>Submit it with the documents listed above and make the first deposit.</li>
          <li>You get a passbook. Some banks and India Post (IPPB) also let you deposit online later.</li>
        </ol>

        <div class="official">
          <strong>Official information:</strong> <a href="https://www.indiapost.gov.in" target="_blank" rel="noopener">indiapost.gov.in</a> · <a href="https://www.nsiindia.gov.in" target="_blank" rel="noopener">nsiindia.gov.in</a> (National Savings Institute)
        </div>
''',
    faqs=[
        ("What is the Sukanya Samriddhi interest rate now?", "8.2% per year for January–March 2027. The government reviews it every quarter."),
        ("What is the maximum age to open an SSY account?", "The girl must be below 10 years of age when the account is opened."),
        ("How long do I need to deposit money in SSY?", "Deposits are made for 15 years from opening. The account then keeps earning interest until it matures at 21 years."),
        ("Can I withdraw money from SSY before maturity?", "Yes, up to 50% of the balance for the girl's education after she turns 18 or passes Class 10. Early closure is also allowed for her marriage after 18 and in some special cases."),
        ("Is Sukanya Samriddhi interest taxable?", "No. The interest and maturity amount are tax-free. Deposits also get a deduction up to ₹1.5 lakh a year under the old tax regime."),
    ],
    sources=[
        ("India Post: Sukanya Samriddhi Account Scheme, 2019 (Gazette notification, PDF)", "https://www.indiapost.gov.in/documents/offerings/schemesandservices/posb/SukanyaSamriddhiAccountScheme2019English.pdf"),
        ("National Savings Institute: Sukanya Samriddhi Account Scheme, 2019", "https://www.nsiindia.gov.in/InternalPage.aspx?Id_Pk=171"),
        ("PIB: Empowering India's girls through Sukanya Samriddhi Yojana", "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2216748"),
        ("Outlook Money: small savings rates unchanged for January–March 2027 (31 Dec 2026)", "https://www.outlookmoney.com/retirement/small-savings-interest-rates-remain-unchanged-scss-and-sukanya-samriddhi-remains-at-82-per-cent"),
    ]))

# ---------------------------------------------------------------- batch 2 (added 6 Oct 2026)
BY_SLUG = {x["slug"]: x for x in SCHEMES}

# ---- PMAY-Urban 2.0
s = BY_SLUG["pm-awas-yojana-urban"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Pradhan Mantri Awas Yojana – Urban 2.0 helps poor and middle-class families in towns and cities to build, buy or rent a pucca house. Depending on your income and situation, you can get ₹2.5 lakh in assistance or a home-loan interest subsidy of up to ₹1.8 lakh.",
    description="PM Awas Yojana Urban 2.0 explained: EWS, LIG and MIG income limits, ₹2.5 lakh assistance, home-loan interest subsidy up to ₹1.8 lakh, how to apply on pmaymis.gov.in.",
    facts=[("Assistance", "₹2.5 lakh / house"), ("Loan subsidy", "Up to ₹1.8 lakh"), ("Income limit", "Up to ₹9 lakh / year"), ("Target", "1 crore families")],
    body='''
        <h2>What is PMAY-Urban 2.0?</h2>
        <p>PMAY-U 2.0 is the second phase of the Government of India's urban housing mission, approved by the Union Cabinet on 9 August 2024. It aims to help <strong>1 crore urban poor and middle-class families</strong> over five years to construct, purchase or rent a house at an affordable cost. It is run by the Ministry of Housing and Urban Affairs together with states, union territories and lending institutions.</p>

        <h2>Who is eligible?</h2>
        <p>Families from the EWS, LIG or MIG groups who <strong>do not own a pucca house anywhere in India</strong>.</p>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Group</th><th>Annual family income</th></tr>
          <tr><td>EWS (Economically Weaker Section)</td><td>Up to ₹3 lakh</td></tr>
          <tr><td>LIG (Low Income Group)</td><td>₹3 lakh to ₹6 lakh</td></tr>
          <tr><td>MIG (Middle Income Group)</td><td>₹6 lakh to ₹9 lakh</td></tr>
        </table>
        </div>
        <p>The scheme covers all statutory towns as per Census 2011 and towns notified later, including notified planning and development areas. Special focus is given to slum dwellers, SC/ST families, minorities, widows, persons with disabilities, safai karmis, street vendors under PM SVANidhi and artisans under PM Vishwakarma.</p>

        <h2>The four ways to benefit (verticals)</h2>
        <h3>1. Beneficiary-Led Construction (BLC)</h3>
        <p>For <strong>EWS</strong> families who own a vacant plot: financial help to build a new house on their own land. States/UTs may give land rights (pattas) to landless beneficiaries.</p>
        <h3>2. Affordable Housing in Partnership (AHP)</h3>
        <p>For <strong>EWS</strong> families: help to own a house in projects built by states, cities or public/private agencies. If you buy from an approved private project, you get a <strong>Redeemable Housing Voucher</strong>.</p>
        <h3>3. Affordable Rental Housing (ARH)</h3>
        <p>Rental homes for working women, industrial workers, urban migrants, the homeless, students and others who need a place to stay for a short time or cannot afford to buy.</p>
        <h3>4. Interest Subsidy Scheme (ISS)</h3>
        <p>For <strong>EWS, LIG and MIG</strong> families taking a home loan:</p>
        <ul>
          <li>Loan up to <strong>₹25 lakh</strong> for a house worth up to <strong>₹35 lakh</strong>.</li>
          <li><strong>4% interest subsidy</strong> on the first ₹8 lakh of the loan, for up to 12 years.</li>
          <li>Maximum subsidy of <strong>₹1.80 lakh</strong>, released in 5 yearly instalments.</li>
        </ul>

        <h2>How much assistance?</h2>
        <p>Under BLC and AHP, the total government assistance is <strong>₹2.5 lakh per house</strong>, shared between the Centre and the state:</p>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Where you live</th><th>Centre</th><th>State (minimum)</th></tr>
          <tr><td>North-Eastern states, Himachal Pradesh, Uttarakhand, J&amp;K, Puducherry, Delhi</td><td>₹2.25 lakh</td><td>₹0.25 lakh</td></tr>
          <tr><td>UTs without legislature</td><td>₹2.5 lakh</td><td>—</td></tr>
          <tr><td>All other states</td><td>₹1.5 lakh</td><td>₹1 lakh</td></tr>
        </table>
        </div>
        <p>Some states add extra money on top of this. Check with your city's urban local body.</p>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Aadhaar card of all family members</li>
          <li>Income certificate or income proof</li>
          <li>Bank account details (linked with Aadhaar)</li>
          <li>Caste / category certificate, if applicable</li>
          <li>Land documents (for BLC)</li>
          <li>Home loan sanction details (for ISS)</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Go to the official portal <a href="https://pmaymis.gov.in" target="_blank" rel="noopener">pmaymis.gov.in</a>.</li>
          <li>Choose the option to apply for <strong>PMAY-U 2.0</strong> and check your eligibility.</li>
          <li>Verify yourself with Aadhaar and fill in the form with your income, family and address details.</li>
          <li>Choose the vertical that fits you (BLC, AHP, ARH or ISS) and submit.</li>
          <li>Your application is verified by your urban local body / state. For ISS, apply for the home loan through a participating bank or housing finance company.</li>
        </ol>
        <p>You can also get help at your municipal office or a Common Service Centre (CSC).</p>
        <div class="note">Applying is free. Do not pay anyone who promises to "get your PMAY house sanctioned."</div>

        <div class="official">
          <strong>Official portals:</strong> <a href="https://pmaymis.gov.in" target="_blank" rel="noopener">pmaymis.gov.in</a> · <a href="https://pmay-urban.gov.in" target="_blank" rel="noopener">pmay-urban.gov.in</a>
        </div>
''',
    faqs=[
        ("What is the income limit for PMAY-Urban 2.0?", "Annual family income up to ₹9 lakh: EWS up to ₹3 lakh, LIG ₹3–6 lakh and MIG ₹6–9 lakh."),
        ("How much money do I get under PMAY-U 2.0?", "₹2.5 lakh per house under BLC and AHP (shared by Centre and state), or a home-loan interest subsidy of up to ₹1.80 lakh under ISS."),
        ("Can I get PMAY-U 2.0 if I already own a house?", "No. The family must not own a pucca house anywhere in India."),
        ("Who can get the home loan interest subsidy?", "EWS, LIG and MIG families taking a loan up to ₹25 lakh for a house worth up to ₹35 lakh. The subsidy is 4% on the first ₹8 lakh, up to ₹1.80 lakh."),
        ("Where do I apply for PMAY-Urban 2.0?", "Online at pmaymis.gov.in, or through your urban local body (municipality) or a CSC."),
    ],
    sources=[
        ("PIB: Cabinet approves PMAY-Urban 2.0 (9 Aug 2024)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2043927"),
        ("PMAY-U 2.0 official portal", "https://pmaymis.gov.in"),
    ]))

# ---- PMAY-Gramin
s = BY_SLUG["pm-awas-yojana-gramin"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Pradhan Mantri Awaas Yojana – Gramin helps families in villages who live in kutcha or broken houses to build a pucca house with basic amenities. The government gives ₹1.20 lakh in plain areas and ₹1.30 lakh in hilly and North-Eastern areas, plus wage and toilet support.",
    description="PM Awas Yojana Gramin explained: ₹1.2 lakh / ₹1.3 lakh assistance, MGNREGA and toilet support, eligibility, 10 exclusion criteria, Awaas+ 2024 survey and how to apply.",
    facts=[("Plain areas", "₹1.20 lakh"), ("Hilly / NE areas", "₹1.30 lakh"), ("Toilet support", "₹12,000"), ("New target", "2 crore houses by 2029")],
    body='''
        <h2>What is PMAY-Gramin?</h2>
        <p>PMAY-G is the Government of India's rural housing scheme, run by the Ministry of Rural Development since 1 April 2016. In August 2024 the Union Cabinet extended it for five more years (2024-25 to 2028-29) to build <strong>2 crore more houses</strong> in rural areas.</p>

        <h2>Benefits</h2>
        <ul>
          <li><strong>₹1.20 lakh</strong> per house in plain areas.</li>
          <li><strong>₹1.30 lakh</strong> per house in North-Eastern states and hilly states/UTs (including J&amp;K and Ladakh).</li>
          <li><strong>90 or 95 days of unskilled wages</strong> under MGNREGS for building your own house.</li>
          <li><strong>₹12,000 for a toilet</strong> through Swachh Bharat Mission – Gramin, MGNREGS or other sources.</li>
          <li>The money is paid directly into the beneficiary's bank account in instalments as construction progresses.</li>
        </ul>

        <h2>Who is eligible?</h2>
        <p>Families in rural areas who are <strong>homeless</strong> or live in a <strong>kutcha house with up to 2 rooms</strong>, and whose names are on the verified Permanent Waiting List (from SECC 2011 data) or the Awaas+ list. The list is approved by the Gram Sabha.</p>

        <h3>Who is excluded? (new rules for 2024-29)</h3>
        <p>First, all households with a pucca roof and/or pucca wall, or a house with more than 2 rooms, are filtered out. Then a household is automatically excluded if it meets <strong>any one</strong> of these 10 conditions:</p>
        <ol>
          <li>Owns a motorised three-wheeler or four-wheeler.</li>
          <li>Owns mechanised three/four-wheeler agricultural equipment.</li>
          <li>Has a Kisan Credit Card with a limit of ₹50,000 or more.</li>
          <li>Any member is a government employee.</li>
          <li>Has a non-agricultural enterprise registered with the government.</li>
          <li>Any family member earns more than ₹15,000 per month.</li>
          <li>Pays income tax.</li>
          <li>Pays professional tax.</li>
          <li>Owns 2.5 acres or more of irrigated land.</li>
          <li>Owns 5 acres or more of unirrigated land.</li>
        </ol>
        <p>Compared with earlier rules, owning a motorised two-wheeler, a mechanised fishing boat, a landline phone or a refrigerator no longer excludes you, and the income limit was raised from ₹10,000 to ₹15,000 per month.</p>

        <h2>How to apply</h2>
        <ol>
          <li>Eligible families are identified through surveys, not by an open online form. For the 2024-29 phase, the survey is done through the <strong>Awaas+ 2024</strong> mobile app, which also has a <strong>self-survey</strong> option.</li>
          <li>Contact your <strong>Gram Panchayat</strong> or Block Development Office to make sure your family is surveyed.</li>
          <li>The list is checked and approved in the <strong>Gram Sabha</strong>.</li>
          <li>Once sanctioned, instalments are paid into your bank account as you build. Each stage is geo-tagged with photos.</li>
        </ol>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Aadhaar card</li>
          <li>Bank account details (linked with Aadhaar)</li>
          <li>MGNREGA job card</li>
          <li>Swachh Bharat Mission (SBM) number, if any</li>
          <li>Mobile number</li>
        </ul>

        <h2>Check your status</h2>
        <p>On <a href="https://pmayg.nic.in" target="_blank" rel="noopener">pmayg.nic.in</a> you can search beneficiary details and track your house using your registration number.</p>

        <div class="note">Selection and money transfer are free. Never pay anyone to "add your name" to the list. Report such requests to your Block office.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://pmayg.nic.in" target="_blank" rel="noopener">pmayg.nic.in</a> (Ministry of Rural Development)
        </div>
''',
    faqs=[
        ("How much money is given under PM Awas Yojana Gramin?", "₹1.20 lakh in plain areas and ₹1.30 lakh in North-Eastern and hilly states/UTs, plus 90/95 days of MGNREGS wages and ₹12,000 for a toilet."),
        ("Can I apply for PMAY-G online?", "Beneficiaries are selected through surveys (now the Awaas+ 2024 app, which has a self-survey option) and Gram Sabha approval. Contact your Gram Panchayat to be included."),
        ("Does owning a bike make me ineligible for PMAY-G?", "No. Under the 2024-29 rules, owning a motorised two-wheeler is no longer an exclusion. A motorised three- or four-wheeler still excludes you."),
        ("What is the income limit for PMAY-G?", "A household is excluded if any member earns more than ₹15,000 per month, or pays income tax or professional tax."),
        ("Till when will PMAY-G run?", "The Cabinet approved the scheme for FY 2024-25 to 2028-29 to build 2 crore additional rural houses."),
    ],
    sources=[
        ("PIB: Automatic exclusion criteria for PMAY-G (3 Dec 2024)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2080091"),
        ("PIB: Expansion of PMAY-Gramin (21 Mar 2025)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2113748"),
        ("PMAY-G official portal", "https://pmayg.nic.in"),
    ]))

# ---- PM Mudra
s = BY_SLUG["pm-mudra-yojana"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Pradhan Mantri Mudra Yojana gives small business owners collateral-free loans of up to ₹20 lakh through banks, NBFCs and microfinance institutions. It is meant for non-farm micro enterprises: shops, services, small manufacturing, transport and allied farm activities like dairy or poultry.",
    description="PM Mudra Yojana explained: Shishu, Kishor, Tarun and Tarun Plus loans up to ₹20 lakh without collateral, who can apply, documents and how to apply.",
    facts=[("Max loan", "₹20 lakh"), ("Collateral", "Not required"), ("Categories", "4 (Shishu to Tarun Plus)"), ("Launched", "8 April 2015")],
    body='''
        <h2>What is PM Mudra Yojana?</h2>
        <p>PMMY was launched on 8 April 2015 with the aim of "funding the unfunded": giving bank credit to small entrepreneurs who often lack collateral or formal records. MUDRA (Micro Units Development and Refinance Agency Ltd.) does not lend directly. It supports the banks and institutions that give the loans. As of March 2026, more than 57 crore loans worth over ₹40 lakh crore have been given, and about 60% of loan accounts belong to women.</p>

        <h2>Loan categories</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Category</th><th>Loan amount</th><th>Meant for</th></tr>
          <tr><td><strong>Shishu</strong></td><td>Up to ₹50,000</td><td>Starting a new or very small business</td></tr>
          <tr><td><strong>Kishor</strong></td><td>₹50,000 – ₹5 lakh</td><td>New or running businesses needing working capital or modest expansion</td></tr>
          <tr><td><strong>Tarun</strong></td><td>₹5 lakh – ₹10 lakh</td><td>Growing businesses buying equipment or scaling up</td></tr>
          <tr><td><strong>Tarun Plus</strong></td><td>₹10 lakh – ₹20 lakh</td><td>Borrowers who have taken and fully repaid a Tarun loan</td></tr>
        </table>
        </div>

        <h2>What can the loan be used for?</h2>
        <ul>
          <li>Business loans for vendors, traders, shopkeepers and service activities.</li>
          <li>Working capital, including through a <strong>MUDRA card</strong>.</li>
          <li>Buying machinery and equipment for micro units.</li>
          <li>Commercial transport vehicles such as auto-rickshaws, e-rickshaws and small goods vehicles.</li>
          <li>Allied agriculture activities like dairy, poultry, fishery, bee-keeping, livestock rearing and food processing.</li>
        </ul>
        <p>Crop loans and personal loans are <strong>not</strong> covered under Mudra.</p>

        <h2>Who can apply?</h2>
        <p>Any Indian citizen with a business plan for an income-generating, non-farm activity in manufacturing, trading, services or allied agriculture, including individuals, proprietorships and partnerships. It is meant for non-corporate micro and small enterprises, and lenders will check that you are not a defaulter on earlier loans.</p>

        <h2>Interest rate and charges</h2>
        <p>There is no fixed Mudra interest rate. Each lender sets its own rate as per RBI guidelines, based on the loan amount and your profile. Compare offers from 2–3 banks before applying.</p>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Identity proof (Aadhaar, PAN, voter ID)</li>
          <li>Address proof</li>
          <li>Passport-size photographs</li>
          <li>Proof of business (Udyam registration, shop licence, GST, if any)</li>
          <li>Quotation for machinery or items to be purchased</li>
          <li>Bank statements, and a simple project report or business plan for larger loans</li>
          <li>Caste certificate, if applicable</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Prepare a short business plan: what you will do, how much you need and how you will repay.</li>
          <li>Visit a bank, Regional Rural Bank, Small Finance Bank, NBFC or MFI branch, or apply online on the <a href="https://www.jansamarth.in" target="_blank" rel="noopener">JanSamarth portal</a> or your bank's website.</li>
          <li>Fill in the Mudra loan application for the right category (Shishu, Kishor, Tarun or Tarun Plus).</li>
          <li>Submit your documents. The lender checks your plan and sanctions the loan.</li>
        </ol>
        <div class="note">MUDRA does not use agents. Beware of anyone charging a fee to "approve" a Mudra loan. Apply only directly with a bank or official portal.</div>

        <div class="official">
          <strong>Official information:</strong> <a href="https://www.mudra.org.in" target="_blank" rel="noopener">mudra.org.in</a> · <a href="https://www.jansamarth.in" target="_blank" rel="noopener">jansamarth.in</a>
        </div>
''',
    faqs=[
        ("What is the maximum Mudra loan amount?", "₹20 lakh under the Tarun Plus category, available to borrowers who have successfully repaid an earlier Tarun loan. For others the limit is ₹10 lakh."),
        ("Is collateral needed for a Mudra loan?", "No. Mudra loans up to ₹20 lakh are collateral-free."),
        ("Can I get a Mudra loan to start a new business?", "Yes. The Shishu (up to ₹50,000) and Kishor (up to ₹5 lakh) categories support new businesses, including people with no credit history."),
        ("What is the interest rate on Mudra loans?", "There is no fixed rate. Each bank or lender decides it as per RBI guidelines."),
        ("Can farmers get a Mudra loan?", "Not for crop loans. But allied activities such as dairy, poultry, fishery and bee-keeping are covered."),
    ],
    sources=[
        ("PIB: 11 Years of Pradhan Mantri MUDRA Yojana (8 Apr 2026)", "https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=158056&ModuleId=3"),
        ("PIB: Mudra loan limit raised to ₹20 lakh", "https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2068019"),
        ("Department of Financial Services: PMMY", "https://www.financialservices.gov.in/pradhan-mantri-mudra-yojana-pmmy"),
    ]))

# ---- Atal Pension Yojana
APY_ROWS = [  # entry age: monthly contribution for 1000, 2000, 3000, 4000, 5000
    (18, 42, 84, 126, 168, 210), (20, 50, 100, 150, 198, 248), (25, 76, 151, 226, 301, 376),
    (30, 116, 231, 347, 462, 577), (35, 181, 362, 543, 722, 902), (40, 291, 582, 873, 1164, 1454),
]
apy_table = "\n".join(
    f"          <tr><td>{a} years</td>" + "".join(f"<td>₹{v:,}</td>" for v in vals) + "</tr>"
    for a, *vals in APY_ROWS)
s = BY_SLUG["atal-pension-yojana"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Atal Pension Yojana gives you a government-guaranteed pension of ₹1,000 to ₹5,000 every month after age 60. You join between 18 and 40, pay a small fixed amount regularly, and after you, your spouse gets the same pension. It is meant mainly for workers in the unorganised sector.",
    description="Atal Pension Yojana explained: ₹1,000–₹5,000 monthly pension after 60, contribution chart by age, who can join, spouse and nominee benefits, exit rules and how to open an APY account.",
    facts=[("Pension", "₹1,000 – ₹5,000 / month"), ("Join at age", "18 – 40"), ("Pension starts", "Age 60"), ("Guarantee", "Central Government")],
    body=f'''
        <h2>What is Atal Pension Yojana?</h2>
        <p>Atal Pension Yojana (APY) is a pension scheme of the Government of India, started on 1 June 2015 and run by the Pension Fund Regulatory and Development Authority (PFRDA). You choose the monthly pension you want after 60, and pay a fixed contribution from your savings account until you turn 60.</p>

        <h2>Triple benefit</h2>
        <ol>
          <li><strong>Your pension:</strong> a guaranteed minimum pension of ₹1,000, ₹2,000, ₹3,000, ₹4,000 or ₹5,000 per month from age 60 for life.</li>
          <li><strong>Spouse pension:</strong> after your death, your spouse gets the same pension for life.</li>
          <li><strong>Money to nominee:</strong> after both of you, your nominee gets the pension wealth built up till age 60 – about ₹1.7 lakh to ₹8.5 lakh depending on the pension you chose.</li>
        </ol>

        <h2>Who can join?</h2>
        <ul>
          <li>Any Indian citizen aged <strong>18 to 40 years</strong>.</li>
          <li>Must have a <strong>savings account</strong> in a bank or post office.</li>
          <li>From <strong>1 October 2022</strong>, anyone who is or has been an <strong>income-tax payer</strong> cannot join. People who joined before that date can continue.</li>
        </ul>

        <h2>How much do you need to pay?</h2>
        <p>The earlier you join, the less you pay. Monthly contributions for some ages (from the official APY chart). For your exact age, use our <a href="/tools/atal-pension-calculator/">Atal Pension calculator</a>.</p>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Age when joining</th><th>₹1,000 pension</th><th>₹2,000</th><th>₹3,000</th><th>₹4,000</th><th>₹5,000</th></tr>
{apy_table}
          <tr><td><em>Amount to nominee</em></td><td>₹1.7 lakh</td><td>₹3.4 lakh</td><td>₹5.1 lakh</td><td>₹6.8 lakh</td><td>₹8.5 lakh</td></tr>
        </table>
        </div>
        <p>You can also pay quarterly or half-yearly. The full chart for every age from 18 to 40 is in the official scheme document linked below.</p>

        <a class="cta" href="/tools/atal-pension-calculator/"><div><strong>Atal Pension Calculator</strong><br><span class="muted" style="font-size:0.9rem">Enter your age and see your exact monthly, quarterly or half-yearly amount.</span></div></a>

        <h2>How payment works</h2>
        <ul>
          <li>Contributions are taken by <strong>auto-debit</strong> from your savings account (monthly, quarterly or half-yearly).</li>
          <li>Keep enough balance on the due date. If a payment is late, the bank collects a small overdue charge of ₹1 for every ₹100 per month, which is added to your own pension account.</li>
          <li>You can increase or decrease your pension amount once a year.</li>
        </ul>

        <h2>Exit before 60</h2>
        <ul>
          <li><strong>Death of subscriber:</strong> the spouse can continue paying until the subscriber would have turned 60 and then get the same pension, or close the account and take the money.</li>
          <li><strong>Serious illness:</strong> the money built up can be taken out early.</li>
          <li><strong>Voluntary exit:</strong> allowed, but you get back only your own contributions plus the net interest earned on them. Any government co-contribution is not returned.</li>
        </ul>

        <h2>Documents needed</h2>
        <ul>
          <li>Savings bank or post office account</li>
          <li>Aadhaar card (recommended for KYC)</li>
          <li>Mobile number</li>
          <li>Nominee and spouse details</li>
        </ul>

        <h2>How to join</h2>
        <h3>At your bank or post office</h3>
        <ol>
          <li>Visit the branch where you have a savings account.</li>
          <li>Fill in the APY registration form, choose your pension amount and give your nominee details.</li>
          <li>Submit it with your Aadhaar and mobile number. The first contribution is debited and you receive a confirmation (PRAN).</li>
        </ol>
        <h3>Online</h3>
        <p>Many banks let you open APY through net banking or their mobile app. You can also use the eAPY facility listed on the PFRDA / NSDL websites.</p>

        <div class="official">
          <strong>Official information:</strong> <a href="https://pfrda.org.in/schemes/atal-pension-yojana-apy" target="_blank" rel="noopener">PFRDA – Atal Pension Yojana</a> · <a href="https://jansuraksha.gov.in" target="_blank" rel="noopener">jansuraksha.gov.in</a>
        </div>
''',
    faqs=[
        ("What is the age limit for Atal Pension Yojana?", "You can join between 18 and 40 years of age. The pension starts at 60."),
        ("Can income-tax payers join APY?", "No. From 1 October 2022, anyone who is or has been an income-tax payer cannot open a new APY account. Those who joined earlier can continue."),
        ("How much should I pay for a ₹5,000 pension?", "It depends on your age when you join: ₹210 a month at 18, ₹376 at 25, ₹577 at 30, ₹902 at 35 and ₹1,454 at 40. Use our APY calculator at kramavriddhi.com/tools/atal-pension-calculator/ for your exact age."),
        ("What happens to APY if the subscriber dies?", "The spouse gets the same pension for life. If death happens before 60, the spouse can continue the account or take the money. After both, the nominee gets the accumulated amount."),
        ("Can I close my APY account early?", "Yes, but on voluntary exit you get only your own contributions plus net interest, not any government co-contribution."),
    ],
    sources=[
        ("Atal Pension Yojana – Details of the Scheme, with contribution chart (PDF)", "https://jansuraksha.gov.in/Files/APY/ENGLISH/APY.pdf"),
        ("PFRDA: Atal Pension Yojana", "https://pfrda.org.in/schemes/atal-pension-yojana-apy"),
    ]))

# ---------------------------------------------------------------- batch 3 (added 6 Oct 2026)

# ---- PM Jan Dhan Yojana
s = BY_SLUG["pm-jan-dhan-yojana"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Pradhan Mantri Jan Dhan Yojana lets anyone without a bank account open a zero-balance savings account, with a free RuPay debit card, free accident insurance of up to ₹2 lakh and an overdraft of up to ₹10,000. It is the starting point for receiving government benefits directly in your account.",
    description="PM Jan Dhan Yojana explained: zero-balance account, RuPay card with ₹2 lakh accident insurance, ₹10,000 overdraft, who can open, documents and how to open a Jan Dhan account.",
    facts=[("Minimum balance", "Zero"), ("Accident cover", "Up to ₹2 lakh"), ("Overdraft", "Up to ₹10,000"), ("Accounts opened", "59 crore+")],
    body='''
        <h2>What is PM Jan Dhan Yojana?</h2>
        <p>PMJDY is India's national mission for financial inclusion, launched in August 2014. It gives every unbanked adult a basic savings bank account, along with access to credit, insurance, pension and remittances. As of 19 August 2026, more than <strong>59 crore</strong> Jan Dhan accounts have been opened, about 33 crore of them by women.</p>

        <h2>Benefits</h2>
        <ul>
          <li><strong>Zero balance:</strong> no minimum balance is needed.</li>
          <li><strong>Interest</strong> on your savings, at the bank's normal savings rate.</li>
          <li><strong>Free RuPay debit card</strong>, accepted at all ATMs and most shops.</li>
          <li><strong>Accident insurance</strong> with the RuPay card: ₹2 lakh for accounts opened after 28 August 2018 (₹1 lakh for older accounts). You pay no premium.</li>
          <li><strong>Overdraft up to ₹10,000</strong> for one account holder per household, after 6 months of satisfactory use of the account.</li>
          <li><strong>Direct Benefit Transfer (DBT):</strong> government subsidies and payments can come straight into the account.</li>
          <li>Easy access to <a href="/schemes/atal-pension-yojana/">Atal Pension Yojana</a>, <a href="/schemes/pm-jeevan-jyoti-bima-yojana/">PM Jeevan Jyoti Bima</a>, <a href="/schemes/pm-suraksha-bima-yojana/">PM Suraksha Bima</a> and <a href="/schemes/pm-mudra-yojana/">Mudra loans</a>.</li>
        </ul>

        <a class="cta" href="/tools/"><div><strong>Plan your savings</strong><br><span class="muted" style="font-size:0.9rem">Use our free Atal Pension and Sukanya Samriddhi calculators.</span></div></a>

        <h2>Who can open a Jan Dhan account?</h2>
        <ul>
          <li>Any Indian citizen who does not already have a bank account. There is no upper age limit.</li>
          <li>One basic savings account per unbanked person. Joint accounts are allowed.</li>
        </ul>

        <h2>Documents needed</h2>
        <ul>
          <li>Aadhaar card</li>
          <li>A government ID if needed (voter ID, PAN card or ration card)</li>
          <li>Address proof (for example passport, driving licence, or an electricity, telephone or water bill)</li>
          <li>Passport-size photograph</li>
          <li>Filled and signed PMJDY account opening form</li>
        </ul>
        <div class="note">No documents at all? Banks can open a <strong>"small account"</strong> with a self-attested photo and your signature or thumb impression in front of a bank officer. It has limits on deposits and withdrawals until you complete full KYC.</div>

        <h2>How to open an account</h2>
        <ol>
          <li>Visit any bank branch, or a <strong>Business Correspondent (Bank Mitra)</strong> outlet in your village or area.</li>
          <li>Ask for the PMJDY account opening form and fill it in.</li>
          <li>Submit it with your KYC documents.</li>
          <li>After verification, your account is opened. Collect your passbook and RuPay card.</li>
        </ol>

        <h2>How to claim the accident insurance</h2>
        <p>The RuPay card accident cover applies if the cardholder has used the card (for example at an ATM, shop or online) at least once in the 90 days before the accident. The nominee should contact the bank branch where the account is held to start the claim.</p>

        <h2>Keep your account active</h2>
        <p>If you don't use your account for a long time, it may become inactive. Make at least one transaction now and then, and complete <strong>re-KYC</strong> when your bank asks for it.</p>

        <div class="official">
          <strong>Official website:</strong> <a href="https://pmjdy.gov.in" target="_blank" rel="noopener">pmjdy.gov.in</a><br>
          <strong>Toll-free:</strong> 1800 11 0001 · 1800 180 1111
        </div>
''',
    faqs=[
        ("Is a Jan Dhan account really zero balance?", "Yes. There is no minimum balance requirement in a PMJDY account."),
        ("How much accident insurance does a Jan Dhan account give?", "₹2 lakh for accounts opened after 28 August 2018, and ₹1 lakh for older accounts, through the RuPay debit card. No premium is charged."),
        ("How do I get the ₹10,000 overdraft?", "It is available to one account holder per household after 6 months of satisfactory operation of the account, subject to the bank's eligibility checks."),
        ("Can I open a Jan Dhan account if I already have a bank account?", "PMJDY is meant for people who do not have any bank account. If you already have one, you can still use other schemes through your existing account."),
        ("Can a minor open a Jan Dhan account?", "Banks allow accounts for minors above 10 years under their normal rules, and a guardian can open one for younger children. Ask your bank branch."),
    ],
    sources=[
        ("PMJDY official website: Scheme details", "https://pmjdy.gov.in/scheme"),
        ("PIB: PM Jan Dhan Yojana – Banking for All (27 Aug 2026)", "https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=159721&ModuleId=3"),
    ]))

# ---- PMJJBY
s = BY_SLUG["pm-jeevan-jyoti-bima-yojana"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM Jeevan Jyoti Bima Yojana is life insurance of ₹2 lakh for just ₹436 a year, which is less than ₹2 a day. If the insured person dies for any reason, the nominee gets ₹2 lakh. Anyone aged 18 to 50 with a bank or post office account can join.",
    description="PM Jeevan Jyoti Bima Yojana explained: ₹2 lakh life cover for ₹436 a year, age 18–50, pro-rata premium if you join late, 30-day waiting period, how to enrol and claim.",
    facts=[("Life cover", "₹2 lakh"), ("Premium", "₹436 / year"), ("Join at age", "18 – 50"), ("Cover period", "1 June – 31 May")],
    body='''
        <h2>What is PMJJBY?</h2>
        <p>PMJJBY is a one-year term life insurance scheme, renewable every year. It was launched on 9 May 2015 and is offered by LIC and other life insurers through banks and post offices. As of April 2026, more than 27 crore people have enrolled and over ₹21,500 crore has been paid in claims to more than 10.7 lakh families.</p>

        <h2>Benefits</h2>
        <ul>
          <li><strong>₹2 lakh</strong> paid to the nominee on the death of the insured person, <strong>due to any reason</strong>.</li>
          <li>Premium of <strong>₹436 per year</strong>, auto-debited from your account.</li>
          <li>No medical examination needed to join.</li>
        </ul>

        <h2>Who can join?</h2>
        <ul>
          <li>Anyone aged <strong>18 to 50 years</strong> with a savings account in a participating bank or post office.</li>
          <li>You can join through <strong>one account only</strong>, even if you have several.</li>
          <li>If you join before 50 and keep renewing, the cover continues until you turn <strong>55</strong>.</li>
        </ul>

        <h2>Premium if you join in the middle of the year</h2>
        <p>The cover year runs from 1 June to 31 May. If you join later in the year, you pay less:</p>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>When you join</th><th>Premium</th></tr>
          <tr><td>June, July, August</td><td>₹436</td></tr>
          <tr><td>September, October, November</td><td>₹342</td></tr>
          <tr><td>December, January, February</td><td>₹228</td></tr>
          <tr><td>March, April, May</td><td>₹114</td></tr>
        </table>
        </div>
        <p>From the next 1 June, the full ₹436 is auto-debited every year.</p>

        <h2>Waiting period</h2>
        <p>For new members, there is a <strong>30-day waiting (lien) period</strong> from the date of joining. If death happens in these first 30 days for any reason other than an accident, the claim is not paid. Death due to an accident is covered from day one.</p>

        <h2>When the cover ends</h2>
        <ul>
          <li>On turning 55.</li>
          <li>If the bank account is closed or there isn't enough balance for the auto-debit on renewal.</li>
          <li>If you are covered through more than one account, only one cover is valid and extra premium is not refunded.</li>
        </ul>

        <h2>How to join</h2>
        <h3>Online</h3>
        <p>Use your bank's net banking or mobile app, or the official <a href="https://jansuraksha.gov.in" target="_blank" rel="noopener">Jan Suraksha portal</a>.</p>
        <h3>At the bank or post office</h3>
        <ol>
          <li>Fill in the PMJJBY consent-cum-declaration form at your branch.</li>
          <li>Give your nominee's details and Aadhaar.</li>
          <li>Keep enough balance for the premium. You get an acknowledgement slip as proof.</li>
        </ol>

        <h2>How to make a claim</h2>
        <ol>
          <li>The nominee goes to the bank or post office where the insured person had the account.</li>
          <li>Fill in the claim form and submit it with the death certificate and the nominee's ID and bank details.</li>
          <li>The bank sends the claim to the insurer, and the money is paid into the nominee's account.</li>
        </ol>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://jansuraksha.gov.in" target="_blank" rel="noopener">jansuraksha.gov.in</a> · <a href="https://financialservices.gov.in/pradhan-mantri-jeevan-jyoti-bima-yojana-pmjjby" target="_blank" rel="noopener">Department of Financial Services</a>
        </div>
''',
    faqs=[
        ("How much is the PMJJBY premium?", "₹436 per year for ₹2 lakh life cover. If you join from September to November it is ₹342, December to February ₹228, and March to May ₹114."),
        ("What is the age limit for PMJJBY?", "You can join between 18 and 50 years. The cover continues up to 55 if you keep renewing."),
        ("Does PMJJBY cover death due to illness?", "Yes. It covers death due to any reason, but non-accidental deaths in the first 30 days after joining are not covered."),
        ("Can I have PMJJBY from two banks?", "No. You can be covered through only one bank or post office account."),
        ("Is PMJJBY the same as PMSBY?", "No. PMJJBY is life insurance (death due to any cause, ₹436 a year). PMSBY is accident insurance (accidental death or disability, ₹20 a year). You can join both."),
    ],
    sources=[
        ("PIB: Jan Suraksha schemes complete 11 years (9 May 2026)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259251"),
        ("Revised rules for PMJJBY w.e.f. 1 June 2022 (PDF)", "https://jansuraksha.gov.in/Files/PMJJBY/ENGLISH/Rules.pdf"),
        ("Department of Financial Services: PMJJBY", "https://financialservices.gov.in/pradhan-mantri-jeevan-jyoti-bima-yojana-pmjjby"),
    ]))

# ---- PMSBY
s = BY_SLUG["pm-suraksha-bima-yojana"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM Suraksha Bima Yojana is accident insurance of up to ₹2 lakh for only ₹20 a year. It pays if the insured person dies or becomes disabled in an accident. Anyone aged 18 to 70 with a bank or post office account can join.",
    description="PM Suraksha Bima Yojana explained: ₹2 lakh accident cover for ₹20 a year, age 18–70, what is covered, how to enrol and how to claim.",
    facts=[("Accident cover", "Up to ₹2 lakh"), ("Premium", "₹20 / year"), ("Age", "18 – 70"), ("Cover period", "1 June – 31 May")],
    body='''
        <h2>What is PMSBY?</h2>
        <p>PMSBY is a one-year accident insurance scheme, renewable every year. It was launched on 9 May 2015 and is offered by public sector general insurers and other insurers through banks and post offices. As of April 2026, more than 58 crore people have enrolled and about ₹3,660 crore has been paid for over 1.84 lakh claims.</p>

        <h2>What does it pay?</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Event (due to an accident)</th><th>Amount</th></tr>
          <tr><td>Death</td><td>₹2 lakh</td></tr>
          <tr><td>Total and permanent loss of both eyes, or both hands or feet, or one eye and one hand or foot</td><td>₹2 lakh</td></tr>
          <tr><td>Total and permanent loss of sight in one eye, or loss of one hand or foot</td><td>₹1 lakh</td></tr>
        </table>
        </div>
        <p>Death due to illness is <strong>not</strong> covered. For that, see <a href="/schemes/pm-jeevan-jyoti-bima-yojana/">PM Jeevan Jyoti Bima Yojana</a>.</p>

        <h2>Who can join?</h2>
        <ul>
          <li>Anyone aged <strong>18 to 70 years</strong> with a savings account in a participating bank or post office.</li>
          <li>You can join through <strong>one account only</strong>.</li>
        </ul>

        <h2>Premium</h2>
        <p><strong>₹20 per year</strong>, auto-debited from your account. The cover year runs from 1 June to 31 May, and renewal is automatic as long as your account has enough balance around the end of May.</p>

        <h2>When the cover ends</h2>
        <ul>
          <li>On turning 70.</li>
          <li>If the bank account is closed or there isn't enough balance for renewal.</li>
          <li>If you are covered through more than one account, only one cover is valid.</li>
        </ul>

        <h2>How to join</h2>
        <h3>Online</h3>
        <p>Use your bank's net banking or mobile app, or the official <a href="https://jansuraksha.gov.in" target="_blank" rel="noopener">Jan Suraksha portal</a>.</p>
        <h3>At the bank or post office</h3>
        <ol>
          <li>Fill in the PMSBY consent-cum-declaration form.</li>
          <li>Give your nominee's details and Aadhaar.</li>
          <li>Keep ₹20 in the account for the auto-debit and collect your acknowledgement slip.</li>
        </ol>

        <h2>How to make a claim</h2>
        <ol>
          <li>Inform the bank or post office as soon as possible after the accident.</li>
          <li>Submit the claim form with documents such as the FIR or police report, the post-mortem report and death certificate (in case of death), or a disability certificate from a government doctor (in case of disability).</li>
          <li>The bank forwards the claim to the insurer, and the money is paid into the nominee's or insured person's account.</li>
        </ol>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://jansuraksha.gov.in" target="_blank" rel="noopener">jansuraksha.gov.in</a> · <a href="https://financialservices.gov.in/index.php/pradhan-mantri-suraksha-bima-yojana-pmsby" target="_blank" rel="noopener">Department of Financial Services</a>
        </div>
''',
    faqs=[
        ("How much is the PMSBY premium?", "₹20 per year, auto-debited from your bank or post office account."),
        ("What does PMSBY cover?", "Accidental death and full permanent disability (₹2 lakh) and partial permanent disability (₹1 lakh). It does not cover death due to illness."),
        ("What is the age limit for PMSBY?", "18 to 70 years."),
        ("Can I join both PMSBY and PMJJBY?", "Yes. Many people take both: PMJJBY for life cover (₹436) and PMSBY for accident cover (₹20)."),
        ("How do I join PMSBY online?", "Through your bank's net banking or mobile app, or the Jan Suraksha portal at jansuraksha.gov.in."),
    ],
    sources=[
        ("PIB: Jan Suraksha schemes complete 11 years (9 May 2026)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259251"),
        ("Department of Financial Services: PMSBY", "https://financialservices.gov.in/index.php/pradhan-mantri-suraksha-bima-yojana-pmsby"),
        ("Jan Suraksha portal", "https://jansuraksha.gov.in"),
    ]))

# ---------------------------------------------------------------- state schemes: Andhra Pradesh & Telangana (added 6 Oct 2026)

# ---- AP: Annadata Sukhibhava
s = BY_SLUG["ap-annadata-sukhibhava"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Annadata Sukhibhava is the Andhra Pradesh government's support scheme for farmers. Together with the Centre's PM-KISAN, each eligible farmer family gets ₹20,000 a year: ₹14,000 from the state and ₹6,000 from the Centre, paid in three instalments straight to the bank account.",
    description="Annadata Sukhibhava (Andhra Pradesh) explained: ₹20,000 a year for farmers with PM-KISAN, instalments, who is eligible, how to check status, latest release.",
    facts=[("Per year", "₹20,000 / family"), ("From the state", "₹14,000"), ("From PM-KISAN", "₹6,000"), ("2nd instalment", "Paid 30 Oct 2026")],
    body='''
        <h2>What is Annadata Sukhibhava?</h2>
        <p>Annadata Sukhibhava – PM KISAN is a farmer income-support scheme of the Government of Andhra Pradesh. It is run along with the Central Government's <a href="/schemes/pm-kisan/">PM-KISAN</a>, so farmers get both benefits together. The state adds ₹14,000 a year to PM-KISAN's ₹6,000, for a total of <strong>₹20,000 per farmer family per year</strong>.</p>

        <h2>Latest update</h2>
        <p>The <strong>first instalment for 2026-27</strong> was released in June 2026: ₹7,000 per family (₹5,000 from the state and ₹2,000 from PM-KISAN), a total of ₹3,125.47 crore to about <strong>46.86 lakh farmer families</strong>, including cultivators under the Forest Rights Act.</p>
        <div class="note"><strong>2nd instalment (2026-27): paid on 30 October 2026 (reported).</strong> News reports say the State Cabinet approved <strong>₹7,000 per family</strong> (₹5,000 from the state + ₹2,000 from PM-KISAN's 24th instalment) for 46,85,838 farmer families, about ₹3,125 crore in all. The state said its share reached 99.44% of farmers within 24 hours, but about <strong>17,828 farmers</strong> did not get it because of technical problems, and officials were told to fix these. We have not found an official state press note yet. If the money has not come, check your status and ask at your Rythu Seva Kendram (eKYC, Aadhaar–bank link).</div>

        <h2>How the ₹20,000 is paid</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Instalment</th><th>State</th><th>PM-KISAN</th><th>Total</th></tr>
          <tr><td>1st</td><td>₹5,000</td><td>₹2,000</td><td>₹7,000</td></tr>
          <tr><td>2nd</td><td>₹5,000</td><td>₹2,000</td><td>₹7,000</td></tr>
          <tr><td>3rd</td><td>₹4,000</td><td>₹2,000</td><td>₹6,000</td></tr>
          <tr><td><strong>Year</strong></td><td><strong>₹14,000</strong></td><td><strong>₹6,000</strong></td><td><strong>₹20,000</strong></td></tr>
        </table>
        </div>
        <p class="muted" style="font-size:0.9rem">This is how the ₹14,000 was split in 2025-26. The state releases its share together with PM-KISAN instalments, and the exact amount and date are announced by the government each time.</p>

        <h2>Who is eligible?</h2>
        <ul>
          <li>Farmer families in Andhra Pradesh who own cultivable land (as per land records), and cultivators holding Forest Rights (RoFR) land.</li>
          <li>The government has also said landless cultivators will be supported at ₹20,000 a year from the state budget. Check with your Rythu Seva Kendram for the current status of tenant/landless farmer payments.</li>
          <li>The same exclusions as PM-KISAN generally apply, such as income-tax payers, government employees, and people holding constitutional posts.</li>
        </ul>

        <h2>What you need</h2>
        <ul>
          <li>Aadhaar-linked bank account enabled for DBT</li>
          <li>Completed eKYC</li>
          <li>Land details updated in the state's records (webland)</li>
          <li>Mobile number linked with Aadhaar</li>
        </ul>

        <h2>How to apply or fix problems</h2>
        <ol>
          <li>Visit your <strong>Rythu Seva Kendram (RSK)</strong> or village secretariat. Agriculture staff there handle registration and eKYC.</li>
          <li>If you are not on the list, ask the agriculture assistant to check your land records, Aadhaar and bank details.</li>
          <li>Make sure your PM-KISAN registration and eKYC are complete. See our <a href="/schemes/pm-kisan/">PM-KISAN guide</a>.</li>
        </ol>

        <h2>Check your status</h2>
        <p>Open the official portal <a href="https://annadathasukhibhava.ap.gov.in" target="_blank" rel="noopener">annadathasukhibhava.ap.gov.in</a>, choose <strong>Know Your Status</strong>, and enter your Aadhaar number.</p>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://annadathasukhibhava.ap.gov.in" target="_blank" rel="noopener">annadathasukhibhava.ap.gov.in</a><br>
          <strong>Help:</strong> your Rythu Seva Kendram or village/ward secretariat
        </div>
''',
    faqs=[
        ("How much do farmers get under Annadata Sukhibhava?", "₹20,000 per farmer family per year: ₹14,000 from the Andhra Pradesh government and ₹6,000 from PM-KISAN."),
        ("When was the latest Annadata Sukhibhava instalment released?", "The first instalment for 2026-27 (₹7,000 per family) was released in June 2026 to about 46.86 lakh farmer families."),
        ("Has the 2nd Annadata Sukhibhava instalment been paid?", "Yes, news reports say it was paid on 30 October 2026 together with PM-KISAN's 24th instalment: ₹7,000 per family (₹5,000 state + ₹2,000 PM-KISAN). About 17,828 farmers did not get it because of technical problems; if you are one of them, ask at your Rythu Seva Kendram."),
        ("Do I need PM-KISAN to get Annadata Sukhibhava?", "The two are paid together. Keeping your PM-KISAN registration and eKYC complete helps make sure you receive the full ₹20,000."),
        ("How do I check Annadata Sukhibhava status?", "On annadathasukhibhava.ap.gov.in, choose Know Your Status and enter your Aadhaar number, or ask at your Rythu Seva Kendram."),
        ("Are tenant farmers eligible?", "The government announced support for landless cultivators from the state budget, but payment status for tenant farmers has varied. Check with your Rythu Seva Kendram."),
    ],
    sources=[
        ("Annadatha Sukhibhava – PM KISAN official portal", "https://annadathasukhibhava.ap.gov.in"),
        ("Tirupati district (ap.gov.in): Agriculture schemes", "https://tirupati.ap.gov.in/agriculture/"),
        ("Deccan Chronicle: CM releases ₹3,125 crore aid (June 2026)", "https://www.deccanchronicle.com/southern-states/andhra-pradesh/farmers-natural-farming-take-centre-stage-as-cm-releases-3125-crore-aid-1965111"),
        ("TV9 Telugu: Annadata Sukhibhava 2nd instalment expected around Dasara (9 Oct 2026)", "https://tv9telugu.com/andhra-pradesh/annadata-sukhibhava-2nd-installment-2026-ap-farmers-to-receive-6000-under-pm-kisan-and-state-scheme-check-eligibility-1930043.html"),
        ("Vaartha: Annadata Sukhibhava and PM-KISAN likely on 17 October (Sept 2026)", "https://vaartha.com/andhra-pradesh/annadata-sukhibhava-pm-kisan-release-date-october-andhra-pradesh/781676/"),
        ("The Hans India: Cabinet nod for ₹3,125-crore payout on 30 October (30 Oct 2026)", "https://www.thehansindia.com/news/cities/amaravati/cabinet-nod-for-rs-3125-cr-payout-to-farmers-today-1137250"),
        ("The Hans India: ₹2,234 crore credited to farmers' accounts (31 Oct 2026)", "https://www.thehansindia.com/news/cities/amaravati/rs-2234-cr-funds-credited-to-farmers-accounts-1137604"),
        ("PIB Backgrounder: 24th instalment of PM-KISAN (30 Oct 2026)", "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2330414&reg=48&lang=2"),
    ]))

# ---- AP: NTR Bharosa Pensions
s = BY_SLUG["ap-ntr-bharosa-pension"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="NTR Bharosa is Andhra Pradesh's social security pension scheme. Elderly people, widows, single women, persons with disabilities and several other groups get a monthly pension of ₹4,000 to ₹15,000, depending on their category.",
    description="NTR Bharosa Pension (Andhra Pradesh) explained: ₹4,000, ₹6,000, ₹10,000 and ₹15,000 monthly pensions, who is eligible, how to apply at the village or ward secretariat.",
    facts=[("Old age / widow", "₹4,000 / month"), ("Disabled", "₹6,000 / month"), ("Chronic illness", "₹10,000 / month"), ("Fully disabled", "₹15,000 / month")],
    body='''
        <h2>What is NTR Bharosa Pension?</h2>
        <p>The NTR Bharosa Pension Scheme gives monthly pensions to poor and vulnerable people in Andhra Pradesh. Under G.O.Ms.No.43 dated 13 June 2024, the pension amounts were increased, with the higher amounts paid from July 2024.</p>

        <h2>Pension amounts</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Category</th><th>Monthly pension</th></tr>
          <tr><td>Old age (60+), widows, single women, fishermen, weavers, toddy tappers, traditional cobblers, Dappu artists, transgender persons, ART (PLHIV) patients</td><td><strong>₹4,000</strong></td></tr>
          <tr><td>Persons with disabilities, multi-deformity leprosy</td><td><strong>₹6,000</strong></td></tr>
          <tr><td>Chronic diseases such as kidney patients on dialysis, CKDU/CKD (as notified), kidney/liver/heart transplant, thalassemia and other notified conditions</td><td><strong>₹10,000</strong></td></tr>
          <tr><td>Fully disabled persons (as notified)</td><td><strong>₹15,000</strong></td></tr>
        </table>
        </div>
        <p class="muted" style="font-size:0.9rem">The exact list of illnesses and disability conditions for the ₹10,000 and ₹15,000 categories is set in the government order. Confirm your category at the village or ward secretariat.</p>

        <h2>Who is eligible?</h2>
        <ul>
          <li>A permanent resident of Andhra Pradesh.</li>
          <li>From a poor household (usually holding a rice card), meeting the income and asset conditions set by the government.</li>
          <li>Belonging to one of the categories above, for example 60 years or older for the old-age pension, or holding a SADAREM disability certificate for the disability pension.</li>
          <li>Not receiving another government pension.</li>
        </ul>

        <h2>How the pension is paid</h2>
        <p>Pensions are released at the start of every month. In Andhra Pradesh they are usually handed over at the beneficiary's home by village or ward secretariat staff, so elderly and disabled people don't have to travel.</p>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Aadhaar card</li>
          <li>Rice card</li>
          <li>Age proof (for old-age pension)</li>
          <li>Husband's death certificate (for widow pension)</li>
          <li>SADAREM certificate (for disability pension)</li>
          <li>Medical certificates (for chronic disease pensions)</li>
          <li>Bank account details and photograph</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Go to your <strong>village or ward secretariat</strong>.</li>
          <li>Ask for the new pension application form (it is also on the official portal).</li>
          <li>Submit it with your documents. The welfare assistant verifies your details.</li>
          <li>New sanctions are approved by the government from time to time. You can check your status on the official portal.</li>
        </ol>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://sspensions.ap.gov.in" target="_blank" rel="noopener">sspensions.ap.gov.in</a> (Social Security Pensions, Govt. of Andhra Pradesh)<br>
          <strong>Office:</strong> 0866-2410017
        </div>
''',
    faqs=[
        ("How much is the NTR Bharosa old age pension?", "₹4,000 per month, paid from July 2024 onwards under G.O.Ms.No.43."),
        ("How much pension do disabled persons get in Andhra Pradesh?", "₹6,000 per month for persons with disabilities. Fully disabled persons in notified categories get ₹15,000 per month."),
        ("Which patients get the ₹10,000 pension?", "People with notified chronic diseases, such as kidney patients on dialysis, certain CKD/CKDU conditions and organ transplant recipients."),
        ("Where do I apply for NTR Bharosa pension?", "At your village or ward secretariat, with Aadhaar, rice card and the documents for your category."),
        ("When is the pension paid?", "At the start of every month, usually handed over at home by secretariat staff."),
    ],
    sources=[
        ("Social Security Pensions portal, Govt. of Andhra Pradesh", "https://sspensions.ap.gov.in"),
    ]))

# ---- AP: Thalliki Vandanam
s = BY_SLUG["ap-thalliki-vandanam"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Thalliki Vandanam is the Andhra Pradesh government's education support scheme. For every school-going child in Classes 1 to 12, the mother gets ₹13,000 a year in her bank account, and ₹2,000 more goes to the school's maintenance.",
    description="Thalliki Vandanam (Andhra Pradesh) explained: ₹15,000 per child per year, ₹13,000 to mothers, eligibility, 75% attendance rule, 2026-27 release and how to check.",
    facts=[("Per child", "₹15,000 / year"), ("To mother", "₹13,000"), ("1st phase 2026-27", "Paid 22 July 2026"), ("2nd phase", "Delayed (not confirmed by 28 Dec)")],
    body='''
        <h2>What is Thalliki Vandanam?</h2>
        <p>Thalliki Vandanam (also written Talliki Vandanam) supports families so their children can keep going to school. The benefit is given <strong>for every eligible child</strong> in the family, with no limit on the number of children.</p>

        <h2>Latest update</h2>
        <p>For the <strong>2026-27</strong> academic year, the first phase was paid on <strong>22 July 2026</strong>: about <strong>64.77 lakh students</strong>, with the money credited to the accounts of about 42.70 lakh mothers. Beneficiary lists were displayed at village (Swarna Gramam) and ward offices.</p>
        <p><strong>2nd phase (new admissions):</strong> students who newly joined <strong>Class 1</strong> or <strong>Intermediate first year</strong>, and students left out of the first phase because of incomplete records, are paid in a second phase. It was due on 30 August 2026 but was delayed. In early October the State Cabinet approved a revised sanction for <strong>3,29,201 second-phase students</strong>, raising the year's total to about 68.06 lakh students (₹10,208.69 crore), and on <strong>10 October 2026</strong> the School Education Department issued the order (G.O.Ms.No.26). News reports said the ₹13,000 would be credited before Dasara (20 October), but that did not happen. A 29 November news report said the local body election code had held it up and that it was expected in December. As of <strong>28 December 2026</strong> we found no official confirmation that it has been paid, and no date has been announced.</p>

        <h2>Benefits</h2>
        <ul>
          <li><strong>₹15,000 per child per year.</strong></li>
          <li><strong>₹13,000</strong> is credited directly to the mother's (or guardian's) bank account.</li>
          <li><strong>₹2,000</strong> is kept for school maintenance and development.</li>
        </ul>

        <h2>Who is eligible?</h2>
        <ul>
          <li>Students in <strong>Classes 1 to 12</strong> (including Intermediate) in government, aided and recognised private schools and colleges in Andhra Pradesh.</li>
          <li>The family must meet the government's income and eligibility conditions (usually a rice card holding household).</li>
          <li>Students are expected to keep at least <strong>75% attendance</strong>; low attendance or dropping out can affect the next year's benefit.</li>
        </ul>

        <h2>What you need</h2>
        <ul>
          <li>Mother's Aadhaar-linked bank account enabled for DBT</li>
          <li>Child's Aadhaar and school details updated correctly</li>
          <li>Rice card / household details in the state's records</li>
        </ul>

        <h2>How to check or correct</h2>
        <ol>
          <li>Check the beneficiary list displayed at your village or ward secretariat.</li>
          <li>If your child's name is missing, contact the welfare/education assistant at the secretariat or the school headmaster with the child's and mother's Aadhaar.</li>
          <li>Make sure the mother's bank account is linked to Aadhaar and active.</li>
        </ol>
        <div class="note">No one needs to pay any fee to be included. Report anyone asking for money to your secretariat.</div>

        <div class="official">
          <strong>Help:</strong> your village or ward secretariat, or the child's school<br>
          <strong>Official state portal:</strong> <a href="https://www.ap.gov.in" target="_blank" rel="noopener">ap.gov.in</a>
        </div>
''',
    faqs=[
        ("How much money is given under Thalliki Vandanam?", "₹15,000 per child per year: ₹13,000 is credited to the mother's account and ₹2,000 goes to school maintenance."),
        ("When was Thalliki Vandanam 2026-27 released?", "The first phase was paid on 22 July 2026 to about 64.77 lakh students."),
        ("When will new Class 1 and Inter first-year students get Thalliki Vandanam?", "In the second phase, for 3,29,201 students. The sanction order was issued on 10 October 2026. News reports said the money would be credited before Dasara, and later in December, but as of 28 December 2026 it is not confirmed as paid and no date has been announced."),
        ("Is Thalliki Vandanam given for all children in a family?", "Yes. The benefit is given for every eligible school-going child, not just one."),
        ("Do private school students get Thalliki Vandanam?", "Students in recognised private schools are covered along with government and aided schools, subject to the family meeting the eligibility conditions."),
        ("What if my child's name is not in the list?", "Contact your village or ward secretariat or the school with the child's and mother's Aadhaar to check and correct the details."),
    ],
    sources=[
        ("Deccan Chronicle: AP Govt to release Thalliki Vandanam funds on July 22 (2026)", "https://www.deccanchronicle.com/southern-states/andhra-pradesh/ap-govt-to-release-thalliki-vandanam-funds-on-july-22-1971425"),
        ("Andhra Jyothy: 2nd phase of Thalliki Vandanam before Dasara, 3,29,201 students (10 Oct 2026)", "https://www.andhrajyothy.com/2026/andhra-pradesh/second-installment-of-thalliki-vandanam-to-be-paid-before-dasara-1566291.html"),
        ("AP7AM: pending Thalliki Vandanam funds delayed by election code, expected in December (29 Nov 2026, Telugu)", "https://www.ap7am.com/tn/888431/ap-all-set-to-release-pending-thalliki-vandanam-funds-soon"),
        ("The Hans India: Cabinet gives revised sanction, Talliki Vandanam now covers 68.06 lakh students (Oct 2026)", "https://www.thehansindia.com/news/cities/amaravati/talliki-vandanam-expanded-the-scheme-now-covers-6806-lakh-students-1129947"),
        ("Government of Andhra Pradesh portal", "https://www.ap.gov.in"),
    ]))

# ---- TS: Rythu Bharosa
s = BY_SLUG["ts-rythu-bharosa"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Rythu Bharosa is the Telangana government's investment support for farmers. Farmers get ₹12,000 per acre every year, paid as ₹6,000 per acre for each crop season, directly into their bank accounts.",
    description="Rythu Bharosa (Telangana) explained: ₹12,000 per acre per year in two seasons, who is eligible, which land is excluded, latest release and how to check.",
    facts=[("Per acre / year", "₹12,000"), ("Per season", "₹6,000 / acre"), ("Seasons", "Kharif + Rabi"), ("Paid by", "DBT to bank")],
    body='''
        <h2>What is Rythu Bharosa?</h2>
        <p>Rythu Bharosa replaced the earlier Rythu Bandhu scheme. It gives farmers money for each crop season to meet cultivation costs like seeds, fertiliser and labour, without needing a loan.</p>

        <h2>Latest update</h2>
        <p>The Telangana government released Rythu Bharosa funds for the <strong>2026 Kharif (Vanakalam) season</strong> from 30 June 2026. A ₹500 per quintal bonus for notified fine rice varieties was also approved for the Kharif season.</p>
        <p><strong>Next: Rabi (Yasangi) 2026-27.</strong> The date is still not fixed. On 20 December 2026, news reports said Agriculture Minister Tummala Nageswara Rao announced that the Yasangi money will be released <strong>within the next two months</strong>, without giving a date. He has also asked every farmer to complete <strong>Farmer Registry</strong> enrolment and get a Farmer ID to receive Rythu Bharosa and PM-KISAN. A news report says officials were told to finish this by the end of December. The opposition wants this condition removed. You can enrol at a MeeSeva centre or CSC, through your Agriculture Extension Officer, or on the Farmer Registry TL app. Last Yasangi, payments began on 22 March 2026 (Ugadi) and were released in phases by acreage. Dates on unofficial websites are guesses.</p>

        <h2>Benefits</h2>
        <ul>
          <li><strong>₹12,000 per acre per year</strong>.</li>
          <li>Paid in two parts: <strong>₹6,000 per acre</strong> for Kharif (monsoon) and ₹6,000 per acre for Rabi (winter).</li>
          <li>Money goes directly to the farmer's bank account (DBT).</li>
        </ul>

        <h2>Who is eligible?</h2>
        <ul>
          <li>Farmers in Telangana whose <strong>cultivable land</strong> is recorded in the state's land records (Bhu Bharati).</li>
          <li>Payment is for land that is actually suitable for farming.</li>
        </ul>
        <h3>Land that is excluded</h3>
        <ul>
          <li>Non-agricultural land such as real-estate layouts, industrial areas and mining land.</li>
          <li>Land that is not cultivable, and lands the government has excluded after verification.</li>
        </ul>

        <h2>What you need</h2>
        <ul>
          <li>Land recorded in your name (pattadar passbook)</li>
          <li>Aadhaar-linked bank account</li>
          <li>Correct details with your Agriculture Extension Officer (AEO)</li>
        </ul>

        <h2>How to get it or fix problems</h2>
        <ol>
          <li>Eligible farmers are identified from land records, so you usually don't need to apply each season.</li>
          <li>If money hasn't come, contact your <strong>Agriculture Extension Officer (AEO)</strong> or Mandal Agriculture Officer with your passbook, Aadhaar and bank details.</li>
          <li>New land owners (after purchase or inheritance) should get their records updated in Bhu Bharati and inform the AEO.</li>
        </ol>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://www.rythubharosa.telangana.gov.in" target="_blank" rel="noopener">rythubharosa.telangana.gov.in</a><br>
          <strong>Help:</strong> Agriculture Extension Officer (AEO) or Mandal Agriculture Office
        </div>
''',
    faqs=[
        ("How much is Rythu Bharosa per acre?", "₹12,000 per acre per year, paid as ₹6,000 per acre for each of the Kharif and Rabi seasons."),
        ("When was Rythu Bharosa released for Kharif 2026?", "The Telangana government began releasing Kharif 2026 Rythu Bharosa funds from 30 June 2026."),
        ("When will Rythu Bharosa for Yasangi (Rabi) 2026-27 come?", "No date yet (28 December 2026). On 20 December the Agriculture Minister was reported as saying it will be released within the next two months. Last Yasangi, payments started on 22 March 2026 and were released in phases."),
        ("Is Rythu Bharosa paid for non-agricultural land?", "No. Real-estate layouts, industrial and mining lands and non-cultivable land are excluded."),
        ("Do I need to apply every season for Rythu Bharosa?", "Usually not. Farmers are identified from land records. If payment is missing, contact your Agriculture Extension Officer."),
        ("Is Rythu Bharosa the same as Rythu Bandhu?", "Rythu Bharosa replaced Rythu Bandhu, with a higher amount and changes in which lands qualify."),
    ],
    sources=[
        ("Munsif Daily: Rythu Bharosa funds to be released within two months, says Tummala (20 Dec 2026)", "https://munsifdaily.com/rythu-bharosa-funds-to-be-released-within-two-months-tummala/"),
        ("Hyderabad Mail: Telangana links farmer schemes to the Farmer Registry (11 Dec 2026)", "https://hyderabadmail.com/telangana-farmer-registry-mandatory-rythu-bharosa-schemes/"),
        ("Suryapet district (telangana.gov.in): Rythu Bharosa", "https://suryapet.telangana.gov.in/scheme/rythu-bharosa/"),
        ("Siasat: Revanth Reddy to release Rythu Bharosa funds on June 30 (2026)", "https://www.siasat.com/revanth-reddy-to-release-rythu-bharosa-funds-on-june-30-3491822/"),
        ("ETV Bharat: Rythu Bharosa Yasangi funds credited from 22 March 2026", "https://www.etvbharat.com/te/state/cm-release-rythu-bharosa-funds-amount-to-be-credited-to-farmers-accounts-tomorrow-telangana-news-tgs26032201762"),
    ]))

# ---- TS: Mahalakshmi
s = BY_SLUG["ts-mahalakshmi"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Mahalakshmi is a Telangana government scheme for women. Its two main benefits now running are free travel for women and girls in TGSRTC buses across the state, and LPG cooking gas cylinders at ₹500 for eligible families.",
    description="Mahalakshmi scheme (Telangana) explained: free bus travel for women in TGSRTC buses, Mahalakshmi smart card, ₹500 gas cylinder eligibility, and status of the ₹2,500 monthly assistance.",
    facts=[("Bus travel", "Free in TGSRTC"), ("Gas cylinder", "₹500 each"), ("Smart card fee", "₹50"), ("₹2,500 / month", "Not yet started")],
    body='''
        <h2>What is Mahalakshmi?</h2>
        <p>Mahalakshmi is one of the Telangana government's guarantees for women, launched in December 2023. Two parts are running today. A third part, ₹2,500 per month for women, has been announced but has <strong>not been started</strong> as of 2026.</p>

        <h2>1. Free bus travel</h2>
        <ul>
          <li>Women, girls and transgender persons who live in Telangana can travel <strong>free in TGSRTC buses</strong> within the state.</li>
          <li>Free travel applies to ordinary services such as Palle Velugu, Express and city ordinary/express buses. AC, luxury and similar premium services are generally not included.</li>
          <li>Show your <strong>original Aadhaar card</strong> or another government ID with a Telangana address to the conductor to get a zero-fare ticket. Photocopies are not accepted.</li>
        </ul>
        <h3>Mahalakshmi smart card</h3>
        <p>From 2 June 2026, the government began issuing <strong>Mahalakshmi smart cards</strong> for free travel, first on a pilot basis in one mandal per district before expanding statewide. Until the card reaches you, Aadhaar or other government ID continues to work.</p>
        <ul>
          <li>Apply at <strong>MeeSeva centres</strong> or <strong>TGSRTC bus pass counters</strong>.</li>
          <li>Bring your Aadhaar card, a passport-size photo and your mobile number.</li>
          <li>A nominal fee of <strong>₹50</strong> is charged for the card.</li>
        </ul>

        <h2>2. LPG cylinder at ₹500</h2>
        <ul>
          <li>Eligible families pay an effective price of <strong>₹500 per domestic LPG cylinder</strong>. The state government pays the rest as a subsidy credited to the bank account.</li>
          <li>To be eligible, you should have applied under <strong>Praja Palana</strong>, hold a <strong>white ration card (food security card)</strong>, and have an <strong>active domestic gas connection in your name</strong>.</li>
          <li>The number of subsidised cylinders per year is based on your household's <strong>average use over the last three years</strong>.</li>
        </ul>

        <h2>3. ₹2,500 per month for women</h2>
        <p>This part of Mahalakshmi was promised but, according to news reports up to 2026, it <strong>has not been implemented yet</strong>. Be careful of anyone asking you to "register" or pay for it. We will update this page if the government starts it.</p>

        <div class="official">
          <strong>Bus travel:</strong> <a href="https://www.tgsrtc.telangana.gov.in" target="_blank" rel="noopener">TGSRTC</a> · smart card at MeeSeva or TGSRTC bus pass counters<br>
          <strong>Gas subsidy:</strong> your LPG distributor, or your mandal/municipal office for Praja Palana applications
        </div>
''',
    faqs=[
        ("Is bus travel free for women in Telangana?", "Yes. Women, girls and transgender persons who live in Telangana can travel free in ordinary TGSRTC buses within the state by showing Aadhaar or a Mahalakshmi smart card."),
        ("How do I get a Mahalakshmi smart card?", "Apply at a MeeSeva centre or TGSRTC bus pass counter with Aadhaar, a photo and your mobile number. The fee is ₹50."),
        ("Who gets the ₹500 gas cylinder in Telangana?", "Families who applied under Praja Palana, hold a white ration card and have an active domestic LPG connection in their name."),
        ("Has the ₹2,500 per month Mahalakshmi assistance started?", "As of 2026, news reports say this part has not been implemented yet. Free bus travel and the ₹500 gas cylinder are running."),
        ("Can women from other states travel free in Telangana buses?", "No. Free travel is for women who are residents of Telangana."),
    ],
    sources=[
        ("Wanaparthy district (telangana.gov.in): Maha Lakshmi Scheme", "https://wanaparthy.telangana.gov.in/scheme/mahalakshmi-scheme/"),
        ("Deccan Chronicle: Mahalakshmi smart cards from June 2 (2026)", "https://www.deccanchronicle.com/southern-states/telangana/telangana-rtc-mahalakshmi-smart-cards-for-free-bus-travel-how-and-where-to-apply-1959859"),
        ("Telangana Today: Who is eligible for subsidised LPG cylinders", "https://telanganatoday.com/telangana-who-is-eligible-for-subsidised-lpg-cylinders-under-mahalakshmi-scheme"),
        ("The Hans India: Women's cash transfer scheme in spotlight (2026)", "https://www.thehansindia.com/telangana/telangana-womens-cash-transfer-scheme-in-spotlight-ahead-of-budget-1058039"),
    ]))

# ---- TS: Indiramma Indlu
s = BY_SLUG["ts-indiramma-indlu"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Indiramma Indlu is the Telangana government's housing scheme for poor families without a house. Eligible families get up to ₹5 lakh to build a pucca house, paid in stages directly to their bank account as construction progresses.",
    description="Indiramma Indlu (Telangana housing) explained: ₹5 lakh assistance, who is eligible, how beneficiaries are selected, stage-wise payment and how to check status online.",
    facts=[("Assistance", "Up to ₹5 lakh"), ("Paid", "In 4 stages"), ("Income limit", "Below ₹2 lakh / year"), ("Helpline", "040-29390057")],
    body='''
        <h2>What is Indiramma Indlu?</h2>
        <p>Indiramma Indlu (Indiramma Houses) helps families who do not own a house to build one. In the first phase, the focus is on families who have their own plot but no pucca house. The government has said landless families will also be covered, including with house sites.</p>

        <h2>Latest update</h2>
        <p>As of September 2026, about <strong>4.5 lakh houses</strong> were sanctioned in the first phase and 2.5 lakh in the second phase. Payments are being credited to beneficiaries' bank accounts every Monday, based on the stage of construction.</p>

        <h2>Benefits</h2>
        <ul>
          <li>Financial assistance of <strong>up to ₹5 lakh</strong> to build a house.</li>
          <li>Paid in <strong>four stages</strong> (foundation, walls, roof slab and completion), each released after officials verify that stage with geo-tagged photos.</li>
          <li>Houses are registered in the <strong>woman's name</strong> as a priority.</li>
        </ul>

        <h2>Who is eligible?</h2>
        <ul>
          <li>A resident of Telangana from a poor (BPL) family with a <strong>ration card</strong>.</li>
          <li>Family income <strong>below ₹2 lakh per year</strong>.</li>
          <li>Must <strong>not own a pucca house</strong>, and must not have received a house under an earlier government housing scheme.</li>
          <li>Single women and widows are eligible. Priority goes to families living in huts or temporary shelters, and to SC, ST, minority and other weaker sections.</li>
        </ul>

        <h2>How beneficiaries are selected</h2>
        <ol>
          <li>Applications were collected through <strong>Praja Palana</strong>.</li>
          <li>Officials survey applicants using a mobile app.</li>
          <li>The list is finalised in <strong>Gram Sabhas</strong> (villages) and <strong>Ward Sabhas</strong> (towns) with village committees.</li>
          <li>Selected families get a sanction letter and can start construction.</li>
        </ol>

        <h2>Check your status</h2>
        <ol>
          <li>Go to <a href="https://indirammaindlu.telangana.gov.in" target="_blank" rel="noopener">indirammaindlu.telangana.gov.in</a>.</li>
          <li>Choose <strong>Application Status</strong>.</li>
          <li>Search with your Aadhaar number, mobile number, ration card number or application number.</li>
        </ol>

        <div class="note">Selection and payments are free. Do not pay anyone who promises to get your house sanctioned. Report it to your MPDO or municipal office.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://indirammaindlu.telangana.gov.in" target="_blank" rel="noopener">indirammaindlu.telangana.gov.in</a><br>
          <strong>Helpline:</strong> 040-29390057
        </div>
''',
    faqs=[
        ("How much money is given under Indiramma Indlu?", "Up to ₹5 lakh per house, paid in four stages as construction progresses."),
        ("Who is eligible for Indiramma Indlu?", "Poor families in Telangana with a ration card, income below ₹2 lakh a year, who do not own a pucca house and haven't received a house under an earlier scheme."),
        ("How do I check my Indiramma house status?", "On indirammaindlu.telangana.gov.in, choose Application Status and search with Aadhaar, mobile, ration card or application number."),
        ("How are Indiramma Indlu beneficiaries chosen?", "From Praja Palana applications, after a field survey, and finalised in Gram Sabhas and Ward Sabhas."),
        ("When is the Indiramma Indlu money paid?", "After each construction stage is verified, payments are credited directly to the beneficiary's bank account, usually every Monday."),
    ],
    sources=[
        ("Indiramma Indlu official portal", "https://indirammaindlu.telangana.gov.in"),
        ("Mahabubnagar district (telangana.gov.in): Indiramma Indlu", "https://mahabubnagar.telangana.gov.in/scheme/indiramma-indlu/"),
        ("The Hans India: How to check Indiramma Houses status (Sept 2026)", "https://www.thehansindia.com/telangana/here-is-how-to-check-the-status-of-the-telangana-indiramma-houses-scheme-1117422"),
        ("Deccan Chronicle: 4.5 lakh Indiramma houses sanctioned (Sept 2026)", "https://www.deccanchronicle.com/southern-states/telangana/45-lakh-indiramma-houses-sanctioned-in-first-phase-1990852"),
    ]))

# ---------------------------------------------------------------- state schemes batch 2 (added 6 Oct 2026)

# ---- AP: Deepam-2
s = BY_SLUG["ap-deepam-2"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Deepam-2 is the Andhra Pradesh government's free cooking gas scheme. Eligible families get three LPG cylinders free every year, one in each four-month period. You pay at delivery and the full amount comes back to your bank account within 48 hours.",
    description="Deepam-2 (Andhra Pradesh) explained: 3 free LPG gas cylinders a year, booking periods, how the refund works, who is eligible and what to do if money doesn't come.",
    facts=[("Free cylinders", "3 per year"), ("Refund", "Within 48 hours"), ("Launched", "1 November 2024"), ("Now booking", "Aug – Nov period")],
    body='''
        <h2>What is Deepam-2?</h2>
        <p>Deepam-2 (Deepam 2.0) is one of the Andhra Pradesh government's welfare schemes for women. It was launched on 1 November 2024 to make cooking gas affordable for poor families. About 1.55 crore households were targeted when it started.</p>

        <h2>Benefits</h2>
        <ul>
          <li><strong>Three free domestic LPG refills every year</strong>.</li>
          <li>One cylinder in each four-month period.</li>
          <li>The money you pay for the cylinder is refunded to your bank account within 48 hours of delivery.</li>
        </ul>

        <h2>Booking periods</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Free cylinder</th><th>Period</th><th>Book by</th></tr>
          <tr><td>1st</td><td>December – March</td><td>31 March</td></tr>
          <tr><td>2nd</td><td>April – July</td><td>31 July</td></tr>
          <tr><td>3rd</td><td>August – November</td><td>30 November</td></tr>
        </table>
        </div>
        <div class="note"><strong>Right now (December 2026)</strong> you are in the December–March period. The August–November period ended on 30 November. If you haven't taken this period's free cylinder yet, book it before <strong>31 March 2027</strong>. An unused free cylinder does not carry over to the next period.</div>

        <h2>Who is eligible?</h2>
        <ul>
          <li>Families in Andhra Pradesh with a <strong>rice card</strong>.</li>
          <li>An <strong>active domestic LPG connection</strong>.</li>
          <li>The gas connection, rice card, Aadhaar and mobile number must be linked and verified.</li>
          <li>An active bank account linked to Aadhaar, so the refund can be credited.</li>
        </ul>

        <h2>How it works</h2>
        <ol>
          <li>Book your cylinder with your gas agency as usual (phone, app or SMS).</li>
          <li>Pay the cylinder price when it is delivered. Delivery is usually within 24 hours in towns and 48 hours in villages.</li>
          <li>The full amount you paid is credited back to your bank account within about 48 hours.</li>
        </ol>

        <h2>If the money doesn't come</h2>
        <ul>
          <li>Check that your Aadhaar is linked to your bank account and the account is active for DBT.</li>
          <li>Check that your gas connection and rice card are linked to the same Aadhaar.</li>
          <li>Contact your gas agency, your village/ward secretariat, or the civil supplies toll-free number <strong>1967</strong>.</li>
        </ul>

        <div class="official">
          <strong>Help:</strong> your gas agency, village/ward secretariat, or civil supplies toll-free <strong>1967</strong><br>
          <strong>Official state portal:</strong> <a href="https://www.ap.gov.in" target="_blank" rel="noopener">ap.gov.in</a>
        </div>
''',
    faqs=[
        ("How many free gas cylinders do we get under Deepam-2?", "Three free LPG refills per year, one in each four-month period."),
        ("Do I have to pay for the Deepam-2 cylinder?", "Yes, you pay the price at delivery, and the full amount is credited back to your bank account within about 48 hours."),
        ("What are the Deepam-2 booking periods?", "December–March (by 31 March), April–July (by 31 July) and August–November (by 30 November)."),
        ("Who is eligible for Deepam-2?", "Families with a rice card and an active domestic LPG connection, with Aadhaar, mobile and bank account linked."),
        ("What if I miss a period?", "The free cylinder for that period is not carried forward, so book within each period."),
    ],
    sources=[
        ("Siasat: Andhra CM launches free cooking gas cylinder scheme Deepam-2 (Nov 2024)", "https://www.siasat.com/andhra-cm-launches-free-cooking-gas-cylinder-scheme-deepam-2-3124093/"),
        ("The Hans India: Free LPG scheme – booking for cylinders begins", "https://www.thehansindia.com/andhra-pradesh/free-lpg-scheme-booking-for-cylinders-begins-918080"),
        ("Deccan Chronicle: Gas bookings under Deepam 2.0", "https://www.deccanchronicle.com/southern-states/andhra-pradesh/gas-bookings-under-deepam-20-scheme-cross-8037-lakh-in-42-days-manohar-1845733"),
    ]))

# ---- AP: Stree Shakti
s = BY_SLUG["ap-stree-shakti"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Stree Shakti is the Andhra Pradesh government's free bus travel scheme. Since 15 August 2025, women, girls and transgender persons who live in Andhra Pradesh can travel free in most APSRTC ordinary and express buses anywhere in the state.",
    description="Stree Shakti (Andhra Pradesh) explained: free APSRTC bus travel for women, which bus types are free and which are not, ID needed, and who is eligible.",
    facts=[("Bus fare", "Free"), ("Started", "15 August 2025"), ("Free bus types", "5"), ("Who", "Women, girls, transgender persons")],
    body='''
        <h2>What is Stree Shakti?</h2>
        <p>Stree Shakti lets women in Andhra Pradesh travel without paying a fare in APSRTC buses. It was launched on Independence Day, 15 August 2025, and is expected to benefit about 2.62 crore women. Out of APSRTC's 11,449 buses, women can travel free in about 8,458.</p>

        <h2>Who can travel free?</h2>
        <ul>
          <li>Women, girls and transgender persons who are <strong>residents of Andhra Pradesh</strong>.</li>
          <li>Travel is allowed <strong>from anywhere to anywhere within the state</strong>.</li>
        </ul>

        <h2>Which buses are free?</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Free</th><th>Not free</th></tr>
          <tr><td>Palle Velugu</td><td>Non-stop services</td></tr>
          <tr><td>Ultra Palle Velugu</td><td>Super Luxury</td></tr>
          <tr><td>City Ordinary</td><td>AC buses</td></tr>
          <tr><td>Express</td><td>Services on ghat roads</td></tr>
          <tr><td>Metro Express</td><td>Interstate services, contract carriage, charters and package tours</td></tr>
        </table>
        </div>

        <h2>What to show the conductor</h2>
        <p>Show any one valid ID with an Andhra Pradesh address, such as:</p>
        <ul>
          <li>Aadhaar card</li>
          <li>Voter ID</li>
          <li>Ration card</li>
          <li>Driving licence</li>
        </ul>
        <p>The conductor issues a zero-fare ticket. Keep your ID with you during the journey.</p>

        <div class="note">You don't need to apply or register for Stree Shakti. Anyone asking for money to "register" you is not from the government.</div>

        <div class="official">
          <strong>Official:</strong> <a href="https://www.apsrtc.ap.gov.in" target="_blank" rel="noopener">APSRTC</a> · <a href="https://www.ap.gov.in" target="_blank" rel="noopener">ap.gov.in</a>
        </div>
''',
    faqs=[
        ("Is bus travel free for women in Andhra Pradesh?", "Yes. Under Stree Shakti, women, girls and transgender persons who live in Andhra Pradesh travel free in Palle Velugu, Ultra Palle Velugu, City Ordinary, Express and Metro Express APSRTC buses."),
        ("Which APSRTC buses are not free under Stree Shakti?", "Non-stop, Super Luxury and AC buses, ghat road services, interstate services, contract carriages, charters and package tours."),
        ("What ID do I need for free bus travel in AP?", "Any valid ID with an Andhra Pradesh address, such as Aadhaar, voter ID, ration card or driving licence."),
        ("Do I need to register for Stree Shakti?", "No. Just show your ID to the conductor to get a zero-fare ticket."),
        ("When did Stree Shakti start?", "On 15 August 2025."),
    ],
    sources=[
        ("Deccan Chronicle: AP CM launches Stree Shakti (Aug 2025)", "https://www.deccanchronicle.com/southern-states/andhra-pradesh/ap-cm-launches-stree-shakti-statewide-free-bus-travel-scheme-for-women-1897697"),
        ("Deccan Chronicle: AP issues modalities for free bus travel", "https://www.deccanchronicle.com/southern-states/andhra-pradesh/free-bus-travel-in-andhra-for-girls-women-transgenders-from-aug-15-1896807"),
        ("The Hans India: Free travel in five categories of buses", "https://www.thehansindia.com/andhra-pradesh/under-stree-shakti-scheme-free-travel-facility-for-women-in-five-categories-of-buses-from-aug-15-995900"),
    ]))

# ---- TS: Gruha Jyothi
s = BY_SLUG["ts-gruha-jyothi"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Gruha Jyothi is the Telangana government's free electricity scheme. Eligible households that use up to 200 units of electricity in a month get a zero bill for that month.",
    description="Gruha Jyothi (Telangana) explained: zero electricity bill up to 200 units a month, who is eligible, tenants, what happens above 200 units, and how to get added.",
    facts=[("Free up to", "200 units / month"), ("Bill", "Zero, if ≤ 200 units"), ("Started", "March 2024"), ("Connections", "1 per household")],
    body='''
        <h2>What is Gruha Jyothi?</h2>
        <p>Gruha Jyothi is one of the Telangana government's guarantees. Under G.O.Ms.No.7 (Energy) dated 26 February 2024, eligible households get free domestic electricity of up to 200 units a month. Zero bills have been issued from March 2024. The government pays the electricity companies (DISCOMs) for these bills.</p>

        <h2>Benefits</h2>
        <ul>
          <li>If your household uses <strong>200 units or less</strong> in a month, you get a <strong>zero bill</strong> for that month.</li>
          <li>The benefit is for <strong>one domestic service connection</strong> per household.</li>
        </ul>
        <div class="note">If you use <strong>more than 200 units</strong> in a month, you get a normal bill for that month. Keep an eye on usage in summer when fans, coolers and ACs push consumption up.</div>

        <h2>Who is eligible?</h2>
        <ul>
          <li>Households that applied through <strong>Praja Palana</strong> (or another approved channel) and are entered in the Praja Palana portal.</li>
          <li>A valid <strong>Food Security Card (white ration card)</strong> linked with <strong>Aadhaar</strong>.</li>
          <li>A <strong>domestic electricity service connection number</strong> linked to the application.</li>
        </ul>
        <h3>Tenants</h3>
        <p>Tenants can also benefit. The bill stays in the name of the original connection holder (the electricity company does not change the name for this scheme), but the household's white ration card is linked to that connection.</p>

        <h2>Important rules</h2>
        <ul>
          <li>Only for <strong>domestic</strong> use. Using it for a shop or business is an offence under the Electricity Act.</li>
          <li>Only one connection per household gets the benefit.</li>
        </ul>

        <h2>Not getting a zero bill?</h2>
        <ol>
          <li>Check that your Praja Palana application included Gruha Jyothi and your service connection number.</li>
          <li>Make sure your white ration card and Aadhaar are linked correctly.</li>
          <li>Visit your <strong>mandal / municipal office</strong> or your electricity company's (DISCOM) section office with your ration card, Aadhaar and electricity bill to get it corrected.</li>
        </ol>

        <div class="official">
          <strong>Official order:</strong> <a href="http://www.tgerc.telangana.gov.in/file_upload/uploads/Tariff%20Orders/Current%20Year%20Orders/2024/Order%20regarding%20Gruha%20Jyothi%20Scheme.pdf" target="_blank" rel="noopener">TGERC order on Gruha Jyothi (PDF)</a><br>
          <strong>Help:</strong> mandal/municipal office or your DISCOM section office
        </div>
''',
    faqs=[
        ("How many units are free under Gruha Jyothi?", "Up to 200 units per month. If your household uses 200 units or less, the bill for that month is zero."),
        ("What if I use more than 200 units?", "You receive a normal bill for that month."),
        ("Can tenants get Gruha Jyothi?", "Yes. The bill stays in the connection holder's name, but the tenant household's white ration card can be linked to the connection."),
        ("Who is eligible for Gruha Jyothi?", "Households that applied through Praja Palana with a valid white ration card linked to Aadhaar and a domestic service connection."),
        ("Can I use Gruha Jyothi for my shop?", "No. It is only for domestic use. Using it for non-domestic purposes is an offence."),
    ],
    sources=[
        ("TGERC order on Gruha Jyothi, 16 March 2024 (PDF), quoting G.O.Ms.No.7", "http://www.tgerc.telangana.gov.in/file_upload/uploads/Tariff%20Orders/Current%20Year%20Orders/2024/Order%20regarding%20Gruha%20Jyothi%20Scheme.pdf"),
        ("Wanaparthy district (telangana.gov.in): Gruha Jyothi", "https://wanaparthy.telangana.gov.in/scheme/gruha-jyothi-scheme/"),
        ("Deccan Chronicle: 200 units of free power for tenants too", "https://www.deccanchronicle.com/nation/current-affairs/200-units-of-free-power-gruha-jyoti-for-tenants-too-881341"),
    ]))

# ---- TS: Rajiv Aarogyasri
s = BY_SLUG["ts-rajiv-aarogyasri"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Rajiv Aarogyasri is the Telangana government's health scheme for poor families. It covers cashless treatment worth up to ₹10 lakh per family per year in government and private network hospitals, for more than 1,800 procedures.",
    description="Rajiv Aarogyasri (Telangana) explained: ₹10 lakh health cover per family, 1,835 procedures, who is eligible, how to get treatment through Aarogyamithra, helpline 104.",
    facts=[("Cover", "₹10 lakh / family / year"), ("Procedures", "1,835"), ("Treatment", "Cashless"), ("Helpline", "104")],
    body='''
        <h2>What is Rajiv Aarogyasri?</h2>
        <p>Rajiv Aarogyasri is run by the Aarogyasri Health Care Trust of the Government of Telangana. The cover was raised from ₹5 lakh to <strong>₹10 lakh per family per year</strong>. In July 2024, 163 new procedures were added, bringing the total to <strong>1,835 procedures</strong>, including costly treatments like organ transplants and cochlear implants. In Telangana it works together with the Centre's <a href="/schemes/ayushman-bharat-pm-jay/">Ayushman Bharat PM-JAY</a>.</p>

        <h2>Benefits</h2>
        <ul>
          <li>Cashless treatment up to <strong>₹10 lakh per family per year</strong>.</li>
          <li>Covers surgeries and treatments for <strong>1,835 listed procedures</strong>, including cancer, heart, kidney, neuro and many other conditions.</li>
          <li>Available in government hospitals and private <strong>network hospitals</strong> across Telangana.</li>
        </ul>

        <h2>Who is eligible?</h2>
        <ul>
          <li>Poor (BPL) families in Telangana with a valid <strong>white ration card</strong> (including Annapurna and Antyodaya cards) or an Aarogyasri health card.</li>
          <li>Family members whose <strong>name and photo</strong> appear on the card are covered.</li>
          <li>The treatment must be one of the listed procedures.</li>
        </ul>
        <p class="muted" style="font-size:0.9rem">The government has discussed widening eligibility beyond the white ration card and issuing new health cards. We will update this page when new rules are notified.</p>

        <h2>How to get treatment</h2>
        <ol>
          <li>Go to a <strong>network hospital</strong>, or first visit a PHC, CHC, area or district hospital, where doctors can refer you.</li>
          <li>Meet the <strong>Aarogyamithra</strong> (help desk) at the hospital and register.</li>
          <li>Carry your <strong>white ration card or health card</strong>, Aadhaar and any medical records.</li>
          <li>After pre-authorisation, treatment is given without you paying for covered procedures.</li>
        </ol>
        <div class="note">You should not be asked to pay for a covered procedure at a network hospital. If you are, call <strong>104</strong> to complain.</div>

        <div class="official">
          <strong>Official website:</strong> <a href="https://www.rajivaarogyasri.telangana.gov.in" target="_blank" rel="noopener">rajivaarogyasri.telangana.gov.in</a><br>
          <strong>Toll-free (24×7, Telugu &amp; English):</strong> 104
        </div>
''',
    faqs=[
        ("How much cover does Rajiv Aarogyasri give?", "Up to ₹10 lakh per family per year for listed procedures."),
        ("How many procedures are covered under Aarogyasri?", "1,835 procedures, after 163 new ones were added in July 2024."),
        ("Who is eligible for Aarogyasri in Telangana?", "BPL families with a valid white ration card (including Annapurna and Antyodaya cards) or an Aarogyasri health card."),
        ("How do I use Aarogyasri at a hospital?", "Go to a network hospital and register with the Aarogyamithra help desk, carrying your white ration card or health card and Aadhaar."),
        ("What is the Aarogyasri helpline number?", "Toll-free 104, available round the clock in Telugu and English."),
    ],
    sources=[
        ("Aarogyasri Health Care Trust: FAQs", "http://www.aarogyasri.telangana.gov.in/faqs"),
        ("Suryapet district (telangana.gov.in): Arogya Sri", "https://suryapet.telangana.gov.in/arogya-sri/"),
        ("Telangana Today: 163 new procedures included in Rajiv Aarogyasri (July 2024)", "https://telanganatoday.com/telangana-163-new-procedures-included-in-rajiv-aarogyasri-scheme"),
    ]))

# ---- TS: Cheyutha pensions (added 6 Oct 2026)
s = BY_SLUG["ts-cheyutha-pension"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Cheyutha (earlier called Aasara) is Telangana's social security pension scheme. It pays a monthly pension to poor elderly people, widows, single women, persons with disabilities, weavers, toddy tappers, beedi workers and patients with certain illnesses.",
    description="Cheyutha pension (Telangana) explained: categories, current pension amounts and the promised increase, 2026 enrolment, new thalassemia and sickle cell pensions, how to apply.",
    facts=[("Categories", "10+"), ("2026 enrolment", "Closed 15 Sept 2026"), ("New in 2026", "Thalassemia, sickle cell"), ("Paid", "Monthly to bank")],
    body='''
        <h2>What is Cheyutha?</h2>
        <p>Cheyutha is the Telangana government's pension scheme for vulnerable people, continuing the earlier Aasara pensions. The money is credited to the beneficiary's bank account every month. Pensioners from white ration card families are also covered for health care under <a href="/schemes/ts-rajiv-aarogyasri/">Rajiv Aarogyasri</a>.</p>

        <h2>Who gets a Cheyutha pension?</h2>
        <ul>
          <li>Senior citizens</li>
          <li>Widows and single women</li>
          <li>Persons with disabilities</li>
          <li>Weavers and toddy tappers</li>
          <li>Beedi workers</li>
          <li>People living with HIV, filaria patients and dialysis patients</li>
          <li><strong>New in 2026:</strong> persons with thalassemia, sickle cell disease and haemophilia (distribution to identified beneficiaries began from 15 August 2026)</li>
        </ul>
        <p>Applicants should be permanent residents of Telangana from poor (BPL) families, usually with a white ration card.</p>

        <h2>How much is the pension?</h2>
        <div class="note"><strong>Reports differ on the current amount.</strong> Some government pages and statements list <strong>₹4,000 per month</strong> (and <strong>₹6,000</strong> for persons with disabilities), the amounts promised in 2023. But a news report from 1 October 2026 says senior citizens are <strong>still receiving ₹2,016 per month</strong> and that the increase to ₹4,000 has not been implemented for them. Please check the amount credited in your bank account, or ask your MPDO or municipal office, for the amount that applies to your category.</div>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Category</th><th>Amount before 2023</th><th>Amount listed / promised</th></tr>
          <tr><td>Senior citizens, widows, single women, weavers, toddy tappers, beedi workers, HIV, filaria, dialysis</td><td>₹2,016</td><td>₹4,000</td></tr>
          <tr><td>Persons with disabilities</td><td>₹4,016</td><td>₹6,000</td></tr>
        </table>
        </div>
        <p>We will update this page as soon as the government confirms the amounts being paid.</p>

        <h2>2026 enrolment for new pensions</h2>
        <ul>
          <li>In 2026 the government announced about <strong>2 lakh new pensions</strong>.</li>
          <li>Applications were accepted for <strong>widows, single women, persons with disabilities, toddy tappers, weavers, filaria patients, dialysis patients</strong>, and the new categories (thalassemia, sickle cell, haemophilia).</li>
          <li><strong>Senior citizens, HIV patients and beedi workers were not part of this enrolment round.</strong></li>
          <li>The last date was 31 August 2026, extended to <strong>15 September 2026</strong> in some districts.</li>
          <li>Applications given earlier through Praja Palana, the 99-day Pragathi Pranalika Gram Sabhas or Prajavani are processed automatically. You don't need to apply again.</li>
        </ul>

        <h2>How to apply (when enrolment is open)</h2>
        <ol>
          <li>Villages: apply through the <strong>Panchayat Secretary</strong> or the <strong>MPDO</strong> office.</li>
          <li>Towns: apply through the <strong>Ward Officer</strong> or <strong>Municipal Commissioner</strong> (Deputy Commissioner in municipal corporations).</li>
          <li>You can also apply through <strong>MeeSeva</strong>.</li>
          <li>Your application is entered on the Cheyutha portal, checked in the field, verified by the department and approved by the District Collector.</li>
        </ol>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Aadhaar card</li>
          <li>White ration card</li>
          <li>Bank account details (linked to Aadhaar)</li>
          <li>Category proof: husband's death certificate (widows), SADAREM disability certificate, medical certificates (dialysis, thalassemia, etc.), or occupation proof (weavers, toddy tappers)</li>
          <li>Passport-size photograph</li>
        </ul>

        <div class="official">
          <strong>Help:</strong> Panchayat Secretary / MPDO (villages), Ward Officer / Municipal Commissioner (towns), or MeeSeva<br>
          <strong>Health cover for pensioners:</strong> <a href="/schemes/ts-rajiv-aarogyasri/">Rajiv Aarogyasri</a>
        </div>
''',
    faqs=[
        ("How much is the old age pension in Telangana?", "Reports differ. Some government pages list ₹4,000 a month, but an October 2026 news report says senior citizens still receive ₹2,016 and the promised increase hasn't been implemented. Check with your MPDO or the amount credited to your account."),
        ("Can senior citizens apply for a new Cheyutha pension now?", "Senior citizens were not included in the 2026 enrolment round, which accepted widows, single women, persons with disabilities, toddy tappers, weavers, filaria and dialysis patients, and new illness categories."),
        ("Who got new pensions in 2026?", "Persons with thalassemia, sickle cell disease and haemophilia were added, with distribution to identified beneficiaries starting from 15 August 2026."),
        ("Where do I apply for a Cheyutha pension?", "Through the Panchayat Secretary or MPDO in villages, the Ward Officer or Municipal Commissioner in towns, or MeeSeva, when enrolment is open."),
        ("Do I need to apply again if I applied in Praja Palana?", "No. Earlier complete applications from Praja Palana, the 99-day Gram Sabhas and Prajavani are processed automatically."),
    ],
    sources=[
        ("Warangal district (telangana.gov.in): Cheyutha Scheme", "https://warangal.telangana.gov.in/scheme/cheyutha-scheme/"),
        ("Siasat: Applications invited for Cheyutha pension scheme (Aug 2026)", "https://www.siasat.com/applications-invited-for-cheyutha-pension-scheme-in-telangana-3523654/"),
        ("The Hans India: Cheyutha application deadline extended to 15 September", "https://www.thehansindia.com/news/cities/warangal/telangana-extends-cheyutha-pension-application-deadline-to-september-15-1116222"),
        ("The Hans India: Thalassemia, sickle cell patients to get pensions (Aug 2026)", "https://www.thehansindia.com/telangana/thalassemia-sickle-cell-patients-to-get-pensions-cm-revanth-1103640"),
        ("Telangana Today: Senior citizens still await ₹4,000 pension promise (1 Oct 2026)", "https://telanganatoday.com/three-years-on-telangana-senior-citizens-still-await-congress-rs-4000-pension-promise"),
    ]))

# ---------------------------------------------------------------- girls & women batch (added 8 Oct 2026)

# ---- AICTE Pragati Scholarship
s = BY_SLUG["aicte-pragati-scholarship"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="The AICTE Pragati Scholarship gives ₹50,000 a year to girl students in technical courses such as engineering, pharmacy and polytechnic diplomas, to help with fees, books and a computer. For 2026-27, applications on the National Scholarship Portal closed on 31 December 2026.",
    description="AICTE Pragati Scholarship for girls explained: ₹50,000 a year for degree and diploma students, eligibility, income limit, documents, how to apply on NSP, 2026-27 last date.",
    facts=[("Scholarship", "₹50,000 / year"), ("For", "Girls in AICTE courses"), ("Family income", "Below ₹8 lakh"), ("2026-27 applications", "Closed 31 December 2026")],
    body='''
        <h2>What is the Pragati Scholarship?</h2>
        <p>The All India Council for Technical Education (AICTE) has run the Pragati Scholarship since 2014-15 to encourage girls to study technical subjects. Every year about <strong>10,000 scholarships</strong> are given (5,000 for degree and 5,000 for diploma students) in most states, and in some states and union territories, including the North-East and Jammu &amp; Kashmir, <strong>all eligible girls</strong> get it.</p>

        <div class="note"><strong>2026-27 applications closed on 31 December 2026.</strong> The National Scholarship Portal (checked 2 January 2027) shows no extension. If you already applied, ask your college to verify your application by <strong>15 January 2027</strong>, and correct it by then if it was returned as defective. Dates for 2027-28 are not announced yet.</div>

        <h2>Benefits</h2>
        <ul>
          <li><strong>₹50,000 per year</strong>, paid directly to the student's bank account.</li>
          <li>Can be used for college fees, books, a computer, equipment, software and similar study costs.</li>
          <li>Renewed every year of the course on promotion to the next year.</li>
        </ul>

        <h2>Who can apply?</h2>
        <ul>
          <li>Girl students admitted to the <strong>1st year of a degree or diploma</strong> course in an <strong>AICTE-approved</strong> institution, or the <strong>2nd year through lateral entry</strong>.</li>
          <li>Total family income <strong>less than ₹8 lakh per year</strong>.</li>
          <li>A maximum of <strong>two girls per family</strong>.</li>
          <li>Selection is on merit: Class 12 marks for degree, Class 10 marks for diploma.</li>
          <li>Reservation: 15% SC, 7.5% ST and 27% OBC.</li>
        </ul>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Class 10 and/or Class 12 marks memo</li>
          <li>Admission letter and fee receipt</li>
          <li>Income certificate issued by the state government</li>
          <li>Caste certificate (SC/ST/OBC-NCL), if applicable</li>
          <li>Aadhaar and an Aadhaar-seeded bank account in the student's name</li>
          <li>Bonafide certificate from the institution</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Go to the <a href="https://scholarships.gov.in" target="_blank" rel="noopener">National Scholarship Portal (scholarships.gov.in)</a> and register (One Time Registration with Aadhaar).</li>
          <li>Choose the <strong>AICTE Pragati Scholarship</strong> (degree or diploma).</li>
          <li>Fill in the form and upload your documents.</li>
          <li>Your <strong>college verifies</strong> the application, then the state's technical education department checks it.</li>
          <li>Selected students receive the money by DBT. Apply for renewal each year with your promotion certificate.</li>
        </ol>

        <div class="official">
          <strong>Apply at:</strong> <a href="https://scholarships.gov.in" target="_blank" rel="noopener">scholarships.gov.in</a><br>
          <strong>Scheme details:</strong> <a href="https://www.aicte-india.org/schemes/students-development-schemes" target="_blank" rel="noopener">AICTE Student Development Schemes</a>
        </div>
''',
    faqs=[
        ("How much is the Pragati Scholarship?", "₹50,000 per year for each year of the course, paid by DBT."),
        ("What is the last date for Pragati Scholarship 2026-27?", "It was 31 December 2026, so applications are now closed (National Scholarship Portal, checked 2 January 2027). If you applied, your college has to verify the application by 15 January 2027."),
        ("Can two sisters get the Pragati Scholarship?", "Yes. A maximum of two girls per family can get it."),
        ("What is the income limit for Pragati?", "Total family income must be less than ₹8 lakh per year."),
        ("Is Pragati only for engineering?", "It is for girls in AICTE-approved technical degree and diploma courses, such as engineering, pharmacy, architecture and polytechnic diplomas."),
    ],
    sources=[
        ("National Scholarship Portal: 2026-27 schemes and last dates (checked 2 Jan 2027)", "https://scholarships.gov.in/All-Scholarships"),
        ("PIB: Scholarship scheme under AICTE to encourage girl students (Pragati)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1779333"),
        ("AICTE: Pragati – General Instructions", "https://www.aicte-india.org/schemes/students-development-schemes/Pragati/General-Instructions"),
        ("National Scholarship Portal", "https://scholarships.gov.in"),
    ]))

# ---- CBSE Single Girl Child Scholarship
s = BY_SLUG["cbse-single-girl-child-scholarship"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="The CBSE Merit Scholarship for Single Girl Child gives ₹1,000 a month to girls who are the only child of their parents and scored 70% or more in the CBSE Class 10 exam, for their Class 11 and 12 studies.",
    description="CBSE Single Girl Child Scholarship explained: ₹1,000 a month for Class 11-12, 70% in Class 10, only-child rule, fee and income limits, renewal and how to apply.",
    facts=[("Scholarship", "₹1,000 / month"), ("For", "Classes 11 & 12"), ("Class 10 marks", "70% or more"), ("Family income", "Up to ₹8 lakh")],
    body='''
        <h2>What is this scholarship?</h2>
        <p>The Central Board of Secondary Education (CBSE) rewards parents who support their only daughter's education. Every single girl child who meets the conditions gets the scholarship. There is no fixed number of awards.</p>

        <h2>Benefits</h2>
        <ul>
          <li><strong>₹1,000 per month</strong> during Class 11 and Class 12 (up to two years).</li>
          <li>You can also keep other fee concessions from your school or other organisations.</li>
        </ul>

        <h2>Who can apply?</h2>
        <ul>
          <li>A girl who is the <strong>only child</strong> of her parents. Twins or triplets who are all girls are also treated as single girl children.</li>
          <li>Passed the <strong>CBSE Class 10</strong> exam with <strong>70% or more</strong> marks.</li>
          <li>Studying Class 11 and 12 in a <strong>CBSE-affiliated school</strong>.</li>
          <li>Tuition fee: not more than <strong>₹2,500 per month</strong> in Class 10, and not more than <strong>₹3,000 per month</strong> in Class 11 and 12 (₹6,000 for NRI students).</li>
          <li>Gross family income up to <strong>₹8 lakh per year</strong>.</li>
          <li>Indian nationals (NRI students of CBSE can apply).</li>
        </ul>

        <h2>Renewal for Class 12</h2>
        <p>To continue in Class 12, the student must be promoted with <strong>70% or more</strong> marks in Class 11 and apply for renewal. Good conduct and regular attendance are required. Changing school or stream needs CBSE's approval.</p>

        <h2>How to apply</h2>
        <ol>
          <li>Watch for the CBSE notice. Applications usually open a few months after the Class 10 results.</li>
          <li>Apply online on the <a href="https://www.cbse.gov.in/cbsenew/scholar.html" target="_blank" rel="noopener">CBSE scholarship page</a>.</li>
          <li>Upload the affidavit that she is the only child (in the format CBSE gives), the fee certificate, income details and bank details.</li>
          <li>The school verifies the application.</li>
        </ol>
        <div class="note">The marks requirement was raised from 60% to <strong>70%</strong> in recent years. Always check the latest CBSE notice for the current year's rules and dates.</div>

        <div class="official">
          <strong>Official page:</strong> <a href="https://www.cbse.gov.in/cbsenew/scholar.html" target="_blank" rel="noopener">CBSE Scholarships</a><br>
          <strong>Email:</strong> scholarship.cbse@nic.in
        </div>
''',
    faqs=[
        ("How much is the CBSE Single Girl Child Scholarship?", "₹1,000 per month for Class 11 and Class 12."),
        ("How many marks are needed?", "70% or more in the CBSE Class 10 exam, and 70% or more in Class 11 to renew for Class 12."),
        ("Are twin girls eligible?", "Yes. All girl children born together are treated as single girl children of their parents."),
        ("What is the fee limit?", "Tuition fee up to ₹3,000 per month in Class 11 and 12 (₹2,500 in Class 10; ₹6,000 for NRIs)."),
        ("Is there an income limit?", "Yes. Gross family income must be up to ₹8 lakh per year."),
    ],
    sources=[
        ("CBSE: Guidelines for Single Girl Child Merit Scholarship (PDF)", "https://www.cbse.gov.in/cbsenew/scholar/Guidelines_SGC_2025.pdf"),
        ("CBSE Scholarships page", "https://www.cbse.gov.in/cbsenew/scholar.html"),
    ]))

# ---- Lakhpati Didi
s = BY_SLUG["lakhpati-didi"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Lakhpati Didi helps women in rural self-help groups (SHGs) earn at least ₹1 lakh a year for their family, through low-cost loans, training and help to start or grow small businesses. Over 3 crore women had become Lakhpati Didis by May 2026.",
    description="Lakhpati Didi scheme explained: who is a Lakhpati Didi, how SHG women get loans, revolving fund and training, how to join a self-help group, AP and Telangana details.",
    facts=[("Goal", "₹1 lakh+ income / year"), ("For", "Rural SHG women"), ("Achieved", "3.07 crore (May 2026)"), ("Run under", "DAY-NRLM")],
    body='''
        <h2>What is Lakhpati Didi?</h2>
        <p>A <strong>Lakhpati Didi</strong> is a self-help group (SHG) member whose household earns <strong>₹1 lakh or more a year</strong> on a sustained basis. The initiative, started in 2023, works through the government's rural livelihood mission, <strong>DAY-NRLM</strong> (Deendayal Antyodaya Yojana – National Rural Livelihoods Mission). By May 2026, <strong>3.07 crore</strong> rural women had become Lakhpati Didis.</p>

        <h2>What support do women get?</h2>
        <ul>
          <li><strong>Revolving Fund</strong> of ₹20,000–₹30,000 per eligible SHG, to start lending within the group.</li>
          <li><strong>Community Investment Fund</strong> of up to ₹2.5 lakh per SHG, through village and cluster federations, for members' income activities.</li>
          <li><strong>Bank loans</strong> to SHGs at low interest, with interest subvention in many districts.</li>
          <li><strong>Training</strong> in business, money management and digital skills. A National Campaign on Entrepreneurship started in January 2026 to train 50 lakh SHG members.</li>
          <li>Help to start livelihoods such as dairy, poultry, tailoring, food processing, shops, and services like <strong>Drone Didi</strong> (farm drones) and <strong>Bank Sakhi</strong>.</li>
        </ul>

        <h2>Who can join?</h2>
        <ul>
          <li>Women from poor rural households can join a <strong>self-help group</strong> of usually 10–20 women in their village.</li>
          <li>SHG members who are active and want to start or grow an income activity get the Lakhpati Didi support.</li>
        </ul>

        <h2>How to join</h2>
        <ol>
          <li>Ask your village's SHG leader, Village Organisation, or the <strong>Community Resource Person (CRP)</strong> to add you to an SHG.</li>
          <li>Attend weekly meetings, save small amounts regularly and keep records.</li>
          <li>After the SHG is graded, it can get the revolving fund and bank loans.</li>
          <li>Make a simple business plan with the CRP's help to use the loan for an income activity.</li>
        </ol>

        <h3>In Andhra Pradesh and Telangana</h3>
        <ul>
          <li><strong>Andhra Pradesh:</strong> SHGs are supported by SERP (rural) and MEPMA (towns). Ask at your village/ward secretariat.</li>
          <li><strong>Telangana:</strong> SHGs are supported by SERP and MEPMA, and also get interest-free loans up to ₹10 lakh under <a href="/schemes/ts-indira-mahila-shakti/">Indira Mahila Shakti</a>.</li>
        </ul>

        <div class="official">
          <strong>Official:</strong> <a href="https://aajeevika.gov.in" target="_blank" rel="noopener">aajeevika.gov.in</a> (DAY-NRLM, Ministry of Rural Development)
        </div>
''',
    faqs=[
        ("Who is a Lakhpati Didi?", "A self-help group member whose household earns ₹1 lakh or more a year on a sustained basis."),
        ("How many Lakhpati Didis are there?", "Over 3.07 crore rural women had become Lakhpati Didis by May 2026."),
        ("Do I get ₹1 lakh directly from the government?", "No. The scheme helps you earn ₹1 lakh a year through SHG loans, training and business support. It is not a direct cash payment."),
        ("How do I join a self-help group?", "Contact your village SHG leader, Village Organisation or Community Resource Person (CRP), or ask at your village/ward secretariat."),
        ("What businesses can Lakhpati Didis do?", "Dairy, poultry, tailoring, food processing, small shops, services such as drone spraying (Drone Didi) and banking help (Bank Sakhi), and more."),
    ],
    sources=[
        ("PIB: Lakhpati Didi scheme", "https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=152064&ModuleId=3"),
        ("PIB: Key interventions for women's economic advancement (Mar 2026, PDF)", "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/mar/doc202636813101.pdf"),
        ("PIB: Department of Rural Development Year Ender 2025", "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2210378"),
    ]))

# ---- TS: Indira Mahila Shakti
s = BY_SLUG["ts-indira-mahila-shakti"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Indira Mahila Shakti is the Telangana government's programme to make women in self-help groups into business owners. SHGs get interest-free bank loans of up to ₹10 lakh, and help to run businesses like canteens, RTC buses, petrol bunks and solar plants.",
    description="Indira Mahila Shakti (Telangana) explained: interest-free SHG loans up to ₹10 lakh (Vaddi Leni Runalu), women-run canteens, buses, petrol bunks, solar plants, how to join.",
    facts=[("Interest-free loan", "Up to ₹10 lakh / SHG"), ("Women covered", "About 63 lakh"), ("Raised from", "₹5 lakh (May 2026)"), ("Goal", "1 crore women crorepatis")],
    body='''
        <h2>What is Indira Mahila Shakti?</h2>
        <p>Indira Mahila Shakti is the Telangana government's umbrella programme for women's self-help groups (SHGs). Its aim is to turn SHG women into entrepreneurs. The government has said it wants to give <strong>₹1 lakh crore in interest-free loans</strong> to women's groups over five years and make <strong>one crore women "crorepatis."</strong></p>

        <h2>Interest-free loans (Vaddi Leni Runalu)</h2>
        <ul>
          <li>The state government <strong>pays the interest</strong> on bank loans taken by SHGs, so the loan is interest-free for the women.</li>
          <li>In May 2026 the limit was <strong>raised from ₹5 lakh to ₹10 lakh per SHG</strong>. About <strong>63 lakh women</strong> in SHGs are expected to benefit.</li>
          <li>The group must repay the loan on time to keep getting the interest-free benefit.</li>
        </ul>

        <h2>Businesses run by women's groups</h2>
        <p>Under Indira Mahila Shakti, SHGs have been helped to run:</p>
        <ul>
          <li><strong>Indira Mahila Shakti canteens</strong></li>
          <li><strong>RTC buses</strong> hired out to TGSRTC, with the hire charges paid to the women's groups</li>
          <li><strong>Petrol bunks</strong></li>
          <li><strong>Solar power plants</strong></li>
          <li>Dairy and poultry units, Mahila Marts and warehouses</li>
        </ul>

        <h2>Who can benefit?</h2>
        <ul>
          <li>Women who are members of a <strong>self-help group</strong> in Telangana, in villages (SERP) or towns (MEPMA).</li>
          <li>SHGs that save regularly, keep records and repay loans on time.</li>
        </ul>

        <h2>How to join</h2>
        <ol>
          <li>Join or form a self-help group through your village SHG leader, Village Organisation or Community Resource Person.</li>
          <li>In towns, contact the MEPMA staff at your municipality.</li>
          <li>Once your SHG is active, the group can apply for a bank loan through the SHG federation. The interest is reimbursed by the government.</li>
          <li>For business units like canteens or buses, watch for announcements from your district's DRDA/SERP office and apply through your federation.</li>
        </ol>

        <div class="official">
          <strong>Help:</strong> your Village Organisation / Mandal Samakhya (SERP) in villages, MEPMA office in towns<br>
          <strong>Related:</strong> <a href="/schemes/lakhpati-didi/">Lakhpati Didi</a> (central support for SHG women)
        </div>
''',
    faqs=[
        ("What is the interest-free loan limit for SHGs in Telangana?", "Up to ₹10 lakh per SHG. The limit was raised from ₹5 lakh in May 2026, and the government pays the interest."),
        ("Who can get Indira Mahila Shakti benefits?", "Women who are members of active self-help groups in Telangana, through SERP in villages and MEPMA in towns."),
        ("What businesses do women's groups run under Indira Mahila Shakti?", "Canteens, RTC buses hired to TGSRTC, petrol bunks, solar plants, dairy and poultry units, Mahila Marts and warehouses."),
        ("Do individual women get the loan?", "The loan goes to the self-help group, which lends to its members for income activities."),
        ("How do I join a self-help group in Telangana?", "Contact your village SHG leader, Village Organisation or Community Resource Person, or the MEPMA office in your town."),
    ],
    sources=[
        ("The Hans India: State raises interest-free loan limit for SHGs to ₹10 lakh (May 2026)", "https://www.thehansindia.com/telangana/state-govt-raises-interest-free-loan-limit-for-shgs-to-rs-10l-1073333"),
        ("Deccan Chronicle: ₹1 lakh crore interest-free loans to women's groups in five years", "https://www.deccanchronicle.com/southern-states/telangana/govt-to-give-rs1lakh-cr-interest-free-loans-to-womens-groups-in-five-years-bhatti-1833503"),
        ("Deccan Chronicle: Indira Mahila Shakti canteen launched in Hyderabad", "https://www.deccanchronicle.com/southern-states/telangana/ponnam-launches-indira-mahila-shakti-canteen-in-hyderabad-1991183"),
    ]))

# ---- Collection: For girls & women
# Scheme lists for the collection pages (shared by the English and Telugu versions)
COLL = {
    "for-women": [
        ["sukanya-samriddhi-yojana", "cbse-single-girl-child-scholarship", "aicte-pragati-scholarship", "ap-thalliki-vandanam", "ap-fee-reimbursement", "ts-fee-reimbursement"],
        ["lakhpati-didi", "ts-indira-mahila-shakti", "pm-mudra-yojana"],
        ["ts-kalyana-lakshmi-shaadi-mubarak", "ts-mahalakshmi", "ap-stree-shakti", "ap-deepam-2", "ap-ntr-bharosa-pension", "ts-cheyutha-pension", "pm-jan-dhan-yojana", "pm-ujjwala-yojana", "ap-aadabidda-nidhi"],
    ],
    "for-youth": [
        ["pm-internship-scheme", "agnipath-agniveer", "ap-nirudyoga-bhruthi"],
        ["pm-kaushal-vikas-yojana", "aicte-pragati-scholarship", "pm-vidyalaxmi", "ap-fee-reimbursement", "ts-fee-reimbursement"],
        ["pm-mudra-yojana", "pm-vishwakarma", "ts-rajiv-yuva-vikasam"],
        ["pm-jan-dhan-yojana", "atal-pension-yojana", "pm-jeevan-jyoti-bima-yojana", "pm-suraksha-bima-yojana"],
    ],
    "for-men": [
        ["central-sector-scholarship", "pm-vidyalaxmi", "ap-fee-reimbursement", "ts-fee-reimbursement", "pm-kaushal-vikas-yojana", "pm-internship-scheme"],
        ["pm-viksit-bharat-rozgar-yojana", "agnipath-agniveer"],
        ["e-shram-card", "pm-shram-yogi-maandhan", "ts-indiramma-atmiya-bharosa", "atal-pension-yojana", "pm-suraksha-bima-yojana", "pm-jeevan-jyoti-bima-yojana"],
        ["pm-svanidhi", "pm-mudra-yojana", "pm-vishwakarma", "ap-nethanna-sevalo", "ap-matsyakarula-sevalo", "ap-auto-drivers-sevalo", "ts-rajiv-yuva-vikasam"],
        ["pm-kisan", "pm-fasal-bima-yojana", "kisan-credit-card", "pm-kusum", "ap-annadata-sukhibhava", "ts-rythu-bharosa"],
        ["ayushman-bharat-pm-jay", "ap-ntr-vaidya-seva", "ts-rajiv-aarogyasri", "sukanya-samriddhi-yojana", "pm-surya-ghar"],
    ],
}

def coll_group(title, intro, slugs):
    cards = "".join(scheme_card(BY_SLUG[x]) for x in slugs if x in BY_SLUG)
    return f"""
    <section class="group">
      <div class="section-head">
        <h2>{title}</h2>
        <p>{intro}</p>
      </div>
      <div class="grid">
{cards}      </div>
    </section>
"""

write("schemes/for-women/index.html",
    head(page_title("Government Schemes for Women & Girls: AP, TS, Central"),
         "All government schemes for girls and women in one place: scholarships, savings for daughters, self-employment loans, SHG support, free bus travel, gas and pensions. Central, AP and Telangana.",
         "/schemes/for-women/", alternates={"en": "/schemes/for-women/", "te": "/te/schemes/for-women/"},
         image=og_card("for-women", "Schemes for girls & women", "👩", "Collection",
                       [("Includes", "Scholarships, savings, loans"), ("Also", "SHG support, free bus"), ("From", "Central, AP & Telangana")], foot="Simple guides · Central, AP & Telangana"))
    + nav("schemes") + f"""
    <p class="crumbs"><a href="/">Home</a> › <a href="/schemes/">Schemes</a> › For girls &amp; women</p>
    <header class="page-head">
      <h1>Schemes for girls &amp; women</h1>
      <p>Scholarships, savings, business loans and everyday support for girls and women, from the Central Government, Andhra Pradesh and Telangana, all in one place.</p>
      <p class="lang-switch"><a href="/te/schemes/for-women/" lang="te">తెలుగులో చదవండి</a></p>{share_bar("/schemes/for-women/", "Government schemes for girls and women in one place: scholarships, savings, business loans, SHG support and more.")}
    </header>
    <a class="cta" href="/tools/scheme-eligibility-checker/"><div><strong>Find what fits you</strong><br><span class="muted" style="font-size:0.9rem">Answer a few questions in our eligibility checker.</span></div></a>
""" + coll_group("Education", "Help for girls to study, from school to technical degrees.",
        COLL["for-women"][0])
    + coll_group("Self-employment & business", "Loans, training and support for women who want to earn.",
        COLL["for-women"][1])
    + """
    <div class="note"><strong>Being relaunched:</strong> <strong>Stand-Up India</strong> (bank loans of ₹10 lakh–₹1 crore for women and SC/ST entrepreneurs) ended in March 2025 and the government announced in March 2026 that a revamped version is being prepared. <strong>PMEGP</strong> (subsidy for new businesses, with a higher subsidy for women) ran until 31 March 2026, and its extension is under consideration. We will add full guides when the new rules are announced.</div>
""" + coll_group("Everyday support", "Travel, cooking gas, marriage help, pensions and housing support for women and their families.",
        COLL["for-women"][2])
    + """    <div style="height:24px"></div>
""" + FOOTER)

# ---------------------------------------------------------------- youth batch (added 8 Oct 2026)

# ---- PM Internship Scheme
s = BY_SLUG["pm-internship-scheme"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="The PM Internship Scheme gives young people aged 18–25 paid internships in top companies across India. Interns get at least ₹9,000 a month plus a one-time grant of ₹6,000, and since April 2026 final-year degree students can apply too.",
    description="PM Internship Scheme explained: ₹9,000 a month stipend, ₹6,000 one-time grant, age 18–25, who can apply, final-year students, how to apply on pminternship.mca.gov.in.",
    facts=[("Stipend", "₹9,000+ / month"), ("One-time grant", "₹6,000"), ("Age", "18 – 25"), ("Family income", "Up to ₹8 lakh")],
    body='''
        <h2>What is the PM Internship Scheme?</h2>
        <p>The Prime Minister Internship Scheme (PMIS), run by the Ministry of Corporate Affairs, started in October 2024 to give youth real work experience in leading companies. More than 300 companies have taken part, with internships across 25+ sectors in over 730 districts. The pilot phase is in its third round, and companies post new openings on an ongoing basis.</p>

        <h2>Benefits</h2>
        <ul>
          <li>Monthly financial assistance of <strong>at least ₹9,000</strong> (shared by the government and the company).</li>
          <li>A <strong>one-time grant of ₹6,000</strong> for incidental expenses.</li>
          <li>Insurance cover during the internship.</li>
          <li>Real work experience and a certificate from a well-known company.</li>
        </ul>

        <h2>Who can apply?</h2>
        <ul>
          <li>Indian citizens aged <strong>18 to 25</strong>.</li>
          <li>Have passed Class 10, Class 12, ITI, a diploma or a degree.</li>
          <li><strong>Not in a full-time job</strong> and not in a full-time regular course, <strong>except final-year UG and PG students</strong>, who can now apply with a No Objection Certificate (NOC) from their college.</li>
          <li>Family income <strong>not more than ₹8 lakh a year</strong>.</li>
          <li>No family member should be a permanent government employee.</li>
          <li>Graduates of some top institutes and holders of certain professional qualifications are excluded. The portal shows the full list.</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Register on <a href="https://pminternship.mca.gov.in" target="_blank" rel="noopener">pminternship.mca.gov.in</a> with your mobile number and Aadhaar (eKYC). There is also an official PMIS mobile app.</li>
          <li>The portal builds your resume from your details.</li>
          <li>Browse internships by sector, location and qualification, and apply.</li>
          <li>If you are a final-year student, upload the NOC signed by your HoD, Dean, Principal or Training &amp; Placement Officer.</li>
          <li>Companies shortlist candidates, and you accept the offer on the portal.</li>
        </ol>
        <div class="note">Applying is free. There is no single last date: new internships open in rounds through the year, so check the portal regularly.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://pminternship.mca.gov.in" target="_blank" rel="noopener">pminternship.mca.gov.in</a> (Ministry of Corporate Affairs)
        </div>
''',
    faqs=[
        ("How much is the PM Internship Scheme stipend?", "At least ₹9,000 a month, plus a one-time grant of ₹6,000."),
        ("What is the age limit for PM Internship?", "18 to 25 years."),
        ("Can college students apply for the PM Internship Scheme?", "Final-year UG and PG students can apply since April 2026, with a No Objection Certificate from their college."),
        ("Is there an income limit?", "Yes. Family income must not be more than ₹8 lakh a year, and no family member should be a permanent government employee."),
        ("What is the last date for PM Internship?", "There is no single last date. Companies post internships in rounds, so keep checking pminternship.mca.gov.in."),
    ],
    sources=[
        ("PIB: MCA expands PMIS eligibility to final-year students (22 Apr 2026)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2254498"),
        ("PIB: A pathway to professional growth – PM's Internship Scheme", "https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=153275&ModuleId=3"),
        ("PM Internship Scheme portal", "https://pminternship.mca.gov.in"),
    ]))

# ---- PMKVY
s = BY_SLUG["pm-kaushal-vikas-yojana"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Pradhan Mantri Kaushal Vikas Yojana (PMKVY) gives free, short skill-training courses with a government certificate, so young people can get jobs or start working on their own. Anyone aged 15 to 59 can join.",
    description="PM Kaushal Vikas Yojana (PMKVY 4.0) explained: free skill training and certificate, age 15–59, courses, how to find a training centre on Skill India Digital Hub.",
    facts=[("Training fee", "Free"), ("Age", "15 – 59"), ("Certificate", "Govt-recognised (NSQF)"), ("Trained in 2024-25", "20 lakh+")],
    body='''
        <h2>What is PMKVY?</h2>
        <p>PMKVY is the Government of India's flagship skill-training scheme, run by the Ministry of Skill Development and Entrepreneurship. The current version, <strong>PMKVY 4.0</strong>, is part of the <strong>Skill India Programme</strong>, together with apprenticeships (PM-NAPS) and Jan Shikshan Sansthans. Over 20 lakh people were trained under PMKVY in 2024-25, and the Skill India Programme has ₹2,800 crore in the 2026-27 budget.</p>

        <h2>What you get</h2>
        <ul>
          <li><strong>Free short-term training</strong> in job-ready skills, with on-the-job training built into many courses.</li>
          <li>A <strong>government-recognised certificate</strong> (NSQF-aligned, QR-coded and digital) after you pass the assessment.</li>
          <li><strong>Recognition of Prior Learning (RPL):</strong> if you already have skills, for example as an electrician or tailor, you can get them assessed and certified.</li>
          <li>Guidance on jobs, apprenticeships or self-employment after training.</li>
        </ul>

        <h2>Popular course areas</h2>
        <ul>
          <li>Electronics, mobile repair, electrician, plumbing</li>
          <li>IT, data entry, digital skills</li>
          <li>Retail, logistics, hospitality, beauty and wellness</li>
          <li>Healthcare support, tailoring and apparel</li>
          <li>New areas like drones, solar, AI and EV technology</li>
        </ul>

        <h2>Who can join?</h2>
        <ul>
          <li>Indian citizens aged <strong>15 to 59</strong>.</li>
          <li>School or college dropouts, unemployed youth and people who want to reskill can all join.</li>
          <li>Aadhaar is needed for eKYC. Attendance is recorded with face authentication.</li>
        </ul>

        <h2>How to join</h2>
        <ol>
          <li>Go to the <a href="https://www.skillindiadigital.gov.in" target="_blank" rel="noopener">Skill India Digital Hub</a> and register with your mobile number and Aadhaar.</li>
          <li>Search for courses and training centres near you.</li>
          <li>Enrol in a batch at an accredited centre. Training is free under PMKVY.</li>
          <li>Attend classes, complete the assessment and download your digital certificate.</li>
        </ol>
        <div class="note">PMKVY training is free. If a centre asks you to pay a "PMKVY fee," report it on the Skill India Digital Hub. PMKVY 4.0 runs under the Skill India Programme. A new version (PMKVY 5.0) is being discussed, and we will update this page when it is announced.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://www.skillindiadigital.gov.in" target="_blank" rel="noopener">skillindiadigital.gov.in</a> · <a href="https://www.msde.gov.in" target="_blank" rel="noopener">msde.gov.in</a>
        </div>
''',
    faqs=[
        ("Is PMKVY training free?", "Yes. Training under PMKVY is free, and you get a government-recognised certificate after passing the assessment."),
        ("What is the age limit for PMKVY?", "15 to 59 years."),
        ("How do I find a PMKVY training centre near me?", "Register on the Skill India Digital Hub (skillindiadigital.gov.in) and search for courses and centres in your area."),
        ("Does PMKVY give a job?", "PMKVY gives skills and a certificate, and helps connect you to jobs and apprenticeships, but a job is not guaranteed."),
        ("I already know a skill. Can I get certified?", "Yes. Under Recognition of Prior Learning (RPL), your existing skills can be assessed and certified."),
    ],
    sources=[
        ("PIB: Restructuring of the Skill India Programme (Feb 2026)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2222122"),
        ("PIB: 10 years of Pradhan Mantri Kaushal Vikas Yojana", "https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=154880&ModuleId=3"),
        ("MSDE: PMKVY 4.0 guidelines (PDF)", "https://www.msde.gov.in/static/uploads/2024/02/PMKVY-4.0-Guidelines_final-copy.pdf"),
    ]))

# ---- Agnipath
s = BY_SLUG["agnipath-agniveer"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Under the Agnipath scheme, young men and women join the Army, Navy or Air Force as Agniveers for four years. They get a monthly salary of ₹30,000 to ₹40,000, about ₹11.71 lakh tax-free when they leave, and up to 25% are kept on as regular soldiers.",
    description="Agnipath / Agniveer explained: age 17½–21, 4-year service, salary ₹30,000–₹40,000, Seva Nidhi ₹11.71 lakh, retention, insurance, how to apply for Army, Navy and Air Force.",
    facts=[("Service", "4 years"), ("Age", "17½ – 21"), ("Salary", "₹30,000 – ₹40,000 / month"), ("Seva Nidhi", "About ₹11.71 lakh")],
    body='''
        <h2>What is Agnipath?</h2>
        <p>Agnipath is the recruitment scheme for soldiers, sailors and airmen below officer rank in the Indian Army, Navy and Air Force, started in 2022. Recruits are called <strong>Agniveers</strong> and serve for <strong>four years</strong>, including training. The first batch completes its four years in 2026.</p>

        <h2>Pay and benefits</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Year</th><th>Monthly package</th></tr>
          <tr><td>1st year</td><td>₹30,000</td></tr>
          <tr><td>2nd year</td><td>₹33,000</td></tr>
          <tr><td>3rd year</td><td>₹36,500</td></tr>
          <tr><td>4th year</td><td>₹40,000</td></tr>
        </table>
        </div>
        <ul>
          <li>30% of the monthly package goes into a <strong>Seva Nidhi</strong> fund, and the government adds an equal amount.</li>
          <li>On leaving after four years, Agniveers get about <strong>₹11.71 lakh</strong> (with interest), <strong>tax-free</strong>. There is no pension.</li>
          <li><strong>Life insurance</strong> cover during service, without paying a premium.</li>
          <li>A skill certificate and credits that count toward further education.</li>
        </ul>

        <h2>After four years</h2>
        <ul>
          <li>Up to <strong>25%</strong> of each batch are selected to continue as regular soldiers. The armed forces have proposed raising this, and we will update this page if the rule changes.</li>
          <li>Former Agniveers get reservation and age relaxation in recruitment to Central Armed Police Forces and some state police and government jobs.</li>
        </ul>

        <h2>Who can apply?</h2>
        <ul>
          <li>Age <strong>17½ to 21 years</strong> (relaxation is sometimes announced for a particular recruitment year).</li>
          <li>Unmarried men and women (for posts open to women).</li>
          <li>Education: Class 10 or Class 12, depending on the post (for example General Duty, Technical, Clerk, or Navy and Air Force trades), with the minimum marks given in each notification.</li>
          <li>Must meet the medical and physical fitness standards of the service.</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Watch for the recruitment notification of the service you want.</li>
          <li>Apply online on the official site: <a href="https://joinindianarmy.nic.in" target="_blank" rel="noopener">Army</a>, <a href="https://www.joinindiannavy.gov.in" target="_blank" rel="noopener">Navy</a> or <a href="https://agnipathvayu.cdac.in" target="_blank" rel="noopener">Air Force</a>.</li>
          <li>Take the online common entrance exam.</li>
          <li>Selected candidates go through physical tests, document checks and a medical exam.</li>
        </ol>
        <div class="note">Recruitment is free and based only on merit. Anyone promising selection for money is a fraud. Report them to the recruitment office.</div>

        <div class="official">
          <strong>Official sites:</strong> <a href="https://joinindianarmy.nic.in" target="_blank" rel="noopener">joinindianarmy.nic.in</a> · <a href="https://www.joinindiannavy.gov.in" target="_blank" rel="noopener">joinindiannavy.gov.in</a> · <a href="https://agnipathvayu.cdac.in" target="_blank" rel="noopener">agnipathvayu.cdac.in</a>
        </div>
''',
    faqs=[
        ("What is the Agniveer salary?", "₹30,000 a month in the first year, rising to ₹40,000 in the fourth year. Part of it goes into the Seva Nidhi fund."),
        ("How much do Agniveers get after four years?", "About ₹11.71 lakh from the Seva Nidhi, tax-free. There is no pension."),
        ("What is the age limit for Agniveer?", "17½ to 21 years, with relaxation sometimes announced for a particular year."),
        ("How many Agniveers become permanent?", "Up to 25% of each batch are selected as regular soldiers. The armed forces have proposed increasing this."),
        ("Can girls join as Agniveers?", "Yes, in posts that are open to women in the Army, Navy and Air Force."),
    ],
    sources=[
        ("Indian Army: Join Indian Army", "https://joinindianarmy.nic.in"),
        ("Vajiram & Ravi: Forces seek higher Agniveer retention (2026)", "https://vajiramandravi.com/current-affairs/agnipath-scheme-higher-retention-of-agniveers/"),
    ]))

# ---- PM Vishwakarma
s = BY_SLUG["pm-vishwakarma"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM Vishwakarma supports traditional artisans like carpenters, tailors, barbers, potters and goldsmiths. You get free training with ₹500 a day, ₹15,000 for modern tools, and cheap loans of up to ₹3 lakh at 5% interest without collateral.",
    description="PM Vishwakarma explained: 18 trades, ₹15,000 toolkit, ₹500/day training stipend, collateral-free loans ₹1 lakh + ₹2 lakh at 5%, eligibility and how to register at a CSC.",
    facts=[("Loans", "₹1 lakh + ₹2 lakh"), ("Interest", "5%"), ("Toolkit", "₹15,000"), ("Training", "₹500 / day")],
    body='''
        <h2>What is PM Vishwakarma?</h2>
        <p>PM Vishwakarma is a Central Government scheme for artisans and craftspeople who work with their hands and tools, often in a family trade. It was launched on 17 September 2023 and runs until 2027-28. Its target of <strong>30 lakh registrations</strong> has been reached.</p>

        <h2>Benefits</h2>
        <ul>
          <li><strong>PM Vishwakarma certificate and ID card.</strong></li>
          <li><strong>Training:</strong> basic training of 5–7 days and advanced training of 15 days or more, with a <strong>stipend of ₹500 per day</strong>.</li>
          <li><strong>Toolkit incentive</strong> of up to <strong>₹15,000</strong> (e-voucher) to buy modern tools.</li>
          <li><strong>Collateral-free loans:</strong> up to <strong>₹1 lakh</strong> first (repay in 18 months), then up to <strong>₹2 lakh</strong> (repay in 30 months), at just <strong>5% interest</strong>. The government pays up to 8% of the interest.</li>
          <li>Incentives for digital payments, and help with marketing your products.</li>
        </ul>

        <h2>The 18 trades covered</h2>
        <p>Carpenter, boat maker, armourer, blacksmith, hammer and tool kit maker, locksmith, goldsmith, potter, sculptor / stone carver / stone breaker, cobbler (cobbler / shoe-smith / footwear artisan), mason, basket / mat / broom maker and coir weaver, traditional doll and toy maker, barber, garland maker, washerman, tailor, and fishing net maker.</p>

        <h2>Who can apply?</h2>
        <ul>
          <li>Age <strong>18 or above</strong>, working with hands and tools in one of the 18 trades on a self-employed basis.</li>
          <li><strong>One member per family</strong> can register.</li>
          <li>Should not have taken a loan under a similar central or state self-employment scheme (such as PMEGP, PM SVANidhi or Mudra) in the last five years, unless it has been fully repaid.</li>
          <li>People in government service and their family members are not eligible.</li>
        </ul>

        <h2>How to register</h2>
        <ol>
          <li>Visit your nearest <strong>Common Service Centre (CSC)</strong> with Aadhaar, your mobile number and bank details.</li>
          <li>Register on the PM Vishwakarma portal through the CSC (Aadhaar-based eKYC).</li>
          <li>Your application is verified by the gram panchayat or urban local body, then by the district committee.</li>
          <li>After approval, you get your certificate and ID, and can attend training and apply for the toolkit and loan.</li>
        </ol>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://pmvishwakarma.gov.in" target="_blank" rel="noopener">pmvishwakarma.gov.in</a> (Ministry of MSME)
        </div>
''',
    faqs=[
        ("How much loan do I get under PM Vishwakarma?", "Up to ₹3 lakh without collateral: ₹1 lakh first and then ₹2 lakh, at 5% interest."),
        ("Which trades are covered?", "18 traditional trades, including carpenter, tailor, barber, goldsmith, potter, mason, cobbler, blacksmith, washerman and garland maker."),
        ("How much is the PM Vishwakarma toolkit amount?", "Up to ₹15,000 as an e-voucher to buy modern tools."),
        ("Do I get paid during training?", "Yes. Trainees get a stipend of ₹500 per day."),
        ("Where do I register for PM Vishwakarma?", "At your nearest Common Service Centre (CSC) with Aadhaar, mobile number and bank details."),
    ],
    sources=[
        ("PIB: Union Cabinet approves PM Vishwakarma (Aug 2023)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1949411"),
        ("PIB: PM Vishwakarma Scheme – honouring heritage", "https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=155216&ModuleId=3"),
        ("PM Vishwakarma scheme document (PDF)", "https://pmvishwakarma.gov.in/CDN/MiscFiles/PM_Vishwakarma_Scheme.pdf"),
    ]))

# ---- TS: Rajiv Yuva Vikasam
s = BY_SLUG["ts-rajiv-yuva-vikasam"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Rajiv Yuva Vikasam is a Telangana scheme announced in 2025 to give SC, ST, BC and minority youth ₹50,000 to ₹4 lakh with a large subsidy to start their own business. About 16 lakh people applied. Nothing has been paid yet: the first phase was planned from 19 November 2026, but we found no confirmation that it started.",
    description="Rajiv Yuva Vikasam (Telangana) explained: self-employment support ₹50,000–₹4 lakh, subsidy slabs, eligibility, and why the first phase planned for 19 November 2026 is not confirmed.",
    facts=[("Support", "₹50,000 – ₹4 lakh"), ("Subsidy", "70% – 100%"), ("Applications", "About 16 lakh"), ("1st phase", "Start not confirmed")],
    body='''
        <h2>What is Rajiv Yuva Vikasam?</h2>
        <p>Rajiv Yuva Vikasam was announced by the Telangana government in 2025 to help unemployed youth from SC, ST, BC and minority communities set up self-employment units, with the government paying most of the cost.</p>

        <div class="note"><strong>Current status (17 December 2026):</strong> About <strong>16 lakh</strong> applications were received. Sanction letters were announced for June 2025 but the rollout was stopped after complaints about ineligible names in the list, and in April 2026 the scheme had still <strong>not been implemented</strong>. In September 2026 the Deputy Chief Minister said the <strong>first phase</strong>, for units costing <strong>up to ₹1 lakh</strong>, will start on <strong>19 November 2026</strong>, with beneficiaries selected under the District Collector. <strong>No money has been paid yet</strong>, and the final list has not been published. <strong>Update, 30 November 2026:</strong> we found no news confirming that sanction letters or money began on 19 November; a Telangana Today report on 23 November says the scheme is still not implemented. Larger units (₹1–4 lakh) have no date.</div>

        <h2>Support that was announced</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Unit cost</th><th>Subsidy</th></tr>
          <tr><td>Up to ₹50,000</td><td>100%</td></tr>
          <tr><td>Up to ₹1 lakh</td><td>90%</td></tr>
          <tr><td>Up to ₹2 lakh</td><td>80%</td></tr>
          <tr><td>Up to ₹4 lakh</td><td>70%</td></tr>
        </table>
        </div>
        <p>The rest of the unit cost was to be covered by a bank loan.</p>

        <h2>Who was eligible?</h2>
        <ul>
          <li>Unemployed youth from <strong>SC, ST, BC and minority</strong> communities in Telangana.</li>
          <li>Annual family income below <strong>₹1.5 lakh in rural areas</strong> and <strong>₹2 lakh in urban areas</strong>.</li>
          <li>Age <strong>21 to 55</strong> for non-agricultural units (up to 60 for agriculture-related units).</li>
        </ul>

        <h2>What applicants can do now</h2>
        <ul>
          <li>Keep your application number and acknowledgement safe.</li>
          <li>Watch for official announcements from the Telangana government and your district's SC/ST/BC/Minority welfare offices.</li>
          <li>Never pay anyone who promises to get your unit sanctioned.</li>
          <li>Meanwhile, look at schemes that are open now: <a href="/schemes/pm-mudra-yojana/">PM Mudra loans</a>, <a href="/schemes/pm-vishwakarma/">PM Vishwakarma</a> (for traditional trades) and <a href="/schemes/pm-kaushal-vikas-yojana/">free skill training under PMKVY</a>.</li>
        </ul>

        <div class="official">
          <strong>Help:</strong> your district SC / ST / BC / Minority welfare office
        </div>
''',
    faqs=[
        ("Has Rajiv Yuva Vikasam started?", "Not yet. About 16 lakh people applied. In September 2026 the Deputy Chief Minister said the first phase, for units up to ₹1 lakh, will start on 19 November 2026. We found no confirmation that payments began on 19 November, and a 23 November news report says it is still not implemented (checked 17 December 2026)."),
        ("Will everyone who applied get Rajiv Yuva Vikasam?", "No. Applying does not mean you are selected. Beneficiaries are chosen after verification under the District Collector, and the first phase covers only units up to ₹1 lakh."),
        ("How much support was announced under Rajiv Yuva Vikasam?", "₹50,000 to ₹4 lakh per unit, with a subsidy of 100% for units up to ₹50,000, falling to 70% for units up to ₹4 lakh."),
        ("Who could apply for Rajiv Yuva Vikasam?", "Unemployed SC, ST, BC and minority youth in Telangana with family income below ₹1.5 lakh (rural) or ₹2 lakh (urban), aged 21 to 55."),
        ("What can I do while waiting?", "Keep your application number safe, and consider schemes open now such as PM Mudra loans, PM Vishwakarma and free PMKVY skill training."),
    ],
    sources=[
        ("Telangana Today: One year on, Rajiv Yuva Vikasam yet to take off (Apr 2026)", "https://telanganatoday.com/one-year-on-rajiv-yuva-vikasam-scheme-yet-to-take-off-in-telangana"),
        ("The Hans India: First phase of Rajiv Yuva Vikasam to start on 19 November (15 Sep 2026)", "https://www.thehansindia.com/telangana/telangana-dy-cm-bhatti-vikramarka-emphasises-focus-on-sc-and-st-welfare-1122177"),
        ("Andhra Jyothy: ₹1 lakh aid from 19 November, Adilabad applications (22 Sep 2026)", "https://www.andhrajyothy.com/2026/telangana/adilabad/rajiv-yuva-vikasam-30022-applications-received-in-district-1560281.html"),
        ("Kamareddy district (telangana.gov.in): Rajiv Yuva Vikasam Scheme", "https://kamareddy.telangana.gov.in/scheme/rajiv-yuva-vikasam-scheme/"),
        ("Telangana Today: Uncertainty grows over implementation of Rajiv Yuva Vikasam (23 Nov 2026)", "https://telanganatoday.com/uncertainty-grows-over-implementation-of-rajiv-yuva-vikasam-in-telangana"),
    ]))

# ---- Collection: For youth
write("schemes/for-youth/index.html",
    head(page_title("Government Schemes for Youth: Jobs, Internships, Skills"),
         "Government opportunities for young men and women: paid internships, Agniveer jobs, free skill training, artisan and business loans, plus savings and insurance. Central, AP and Telangana.",
         "/schemes/for-youth/", alternates={"en": "/schemes/for-youth/", "te": "/te/schemes/for-youth/"},
         image=og_card("for-youth", "Opportunities for youth", "🧑‍💼", "Collection",
                       [("Includes", "Paid internships, Agniveer"), ("Also", "Free skill training"), ("From", "Central, AP & Telangana")], foot="Simple guides · Central, AP & Telangana"))
    + nav("schemes") + f"""
    <p class="crumbs"><a href="/">Home</a> › <a href="/schemes/">Schemes</a> › For youth</p>
    <header class="page-head">
      <h1>Opportunities for youth</h1>
      <p>Paid internships, defence jobs, free skill training and help to start your own work: government opportunities for young people, all in one place.</p>
      <p class="lang-switch"><a href="/te/schemes/for-youth/" lang="te">తెలుగులో చదవండి</a></p>{share_bar("/schemes/for-youth/", "Government opportunities for young people: paid internships, Agniveer, free skill training and business loans.")}
    </header>
    <a class="cta" href="/tools/scheme-eligibility-checker/"><div><strong>Find what fits you</strong><br><span class="muted" style="font-size:0.9rem">Answer a few questions in our eligibility checker.</span></div></a>
""" + coll_group("Jobs & internships", "Earn while you learn, or serve the country.",
        COLL["for-youth"][0])
    + coll_group("Skills & education", "Free training and scholarships to build your career.",
        COLL["for-youth"][1])
    + coll_group("Start your own work", "Loans and support for your own business or trade.",
        COLL["for-youth"][2])
    + """
    <div class="note"><strong>Being relaunched:</strong> <strong>Stand-Up India</strong> and <strong>PMEGP</strong> (subsidised loans for new businesses) are being renewed by the government. We will add guides when the new rules are announced. <a href="/schemes/for-women/">See schemes for girls &amp; women</a></div>
""" + coll_group("Secure your future", "Low-cost savings, pension and insurance to start early.",
        COLL["for-youth"][3])
    + """    <div style="height:24px"></div>
""" + FOOTER)

# ---------------------------------------------------------------- boys & men batch (added 13 Oct 2026)

# ---- Central Sector Scholarship (CSSS / PM-USP)
s = BY_SLUG["central-sector-scholarship"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="The Central Sector Scholarship gives college students ₹12,000 a year (₹20,000 in PG and later years of technical courses) if they scored in the top 20% of their Class 12 board and their family earns up to ₹4.5 lakh a year. Half of the scholarships go to boys and half to girls.",
    description="Central Sector Scholarship (CSSS / PM-USP) explained: ₹12,000–₹20,000 a year for college students, 80th percentile in Class 12, income up to ₹4.5 lakh, how to apply on NSP, 2026-27 last date.",
    facts=[("Degree (yrs 1–3)", "₹12,000 / year"), ("PG / later tech years", "₹20,000 / year"), ("Family income", "Up to ₹4.5 lakh"), ("2026-27 applications", "Closed 31 December 2026")],
    body='''
        <h2>What is this scholarship?</h2>
        <p>The <strong>Central Sector Scheme of Scholarship for College and University Students</strong> (now under PM-USP, the Pradhan Mantri Uchchatar Shiksha Protsahan Yojana) is a merit-cum-means scholarship run by the Ministry of Education since 2008. It helps bright students from lower-income families continue to college.</p>

        <div class="note"><strong>2026-27 applications closed on 31 December 2026.</strong> The National Scholarship Portal (checked 2 January 2027) shows no extension. If you already applied, ask your college to verify your application by <strong>15 January 2027</strong>, and correct it by then if it was returned as defective. Dates for 2027-28 are not announced yet.</div>

        <h2>How much?</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Course stage</th><th>Scholarship</th></tr>
          <tr><td>Degree, years 1 to 3</td><td>₹12,000 per year</td></tr>
          <tr><td>Post-graduation</td><td>₹20,000 per year</td></tr>
          <tr><td>Technical courses, 4th and 5th year</td><td>₹20,000 per year</td></tr>
          <tr><td>B.Tech / BE</td><td>₹12,000 for years 1–3, ₹20,000 in year 4</td></tr>
        </table>
        </div>
        <p>The total period is up to 5 years. Money is paid directly to the student's bank account.</p>

        <h2>Who can apply?</h2>
        <ul>
          <li>Scored <strong>above the 80th percentile</strong> of successful students in your stream in your <strong>Class 12 board</strong> exam.</li>
          <li>Family income <strong>up to ₹4.5 lakh per year</strong>.</li>
          <li>Studying a <strong>regular degree course</strong> (not distance or correspondence, and not a diploma) at a recognised college.</li>
          <li>Not getting another scholarship, state scholarship, fee waiver or fee reimbursement (check the current guidelines, as the wording varies).</li>
        </ul>
        <p>Selection is <strong>50% boys and 50% girls</strong>, with reservation of 15% SC, 7.5% ST, 27% OBC and 5% for students with disabilities.</p>

        <h2>Renewal every year</h2>
        <ul>
          <li>Get at least <strong>50% marks</strong> and keep <strong>75% attendance</strong>.</li>
          <li>Apply for renewal on NSP each year. If you miss one year, you can apply for renewal the next year.</li>
        </ul>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Class 12 marks memo</li>
          <li>Income certificate (fresh applicants)</li>
          <li>Caste certificate, if applicable</li>
          <li>Aadhaar and an Aadhaar-seeded bank account in the student's name</li>
          <li>College admission details / bonafide certificate</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Register on the <a href="https://scholarships.gov.in" target="_blank" rel="noopener">National Scholarship Portal</a> with One Time Registration (Aadhaar).</li>
          <li>Choose the <strong>PM-USP Central Sector Scheme of Scholarship (CSSS)</strong>.</li>
          <li>Fill in the form and upload documents before the last date (for 2026-27 it was 31 December 2026, now closed).</li>
          <li>Your college verifies it, then the state board/department checks it.</li>
        </ol>

        <div class="official">
          <strong>Apply at:</strong> <a href="https://scholarships.gov.in" target="_blank" rel="noopener">scholarships.gov.in</a><br>
          <strong>Scheme page:</strong> <a href="https://www.education.gov.in/en/central-sector-scheme-scholarship-college-and-university-students" target="_blank" rel="noopener">Ministry of Education</a>
        </div>
''',
    faqs=[
        ("How much is the Central Sector Scholarship?", "₹12,000 a year for the first three years of a degree, and ₹20,000 a year at PG level and in the 4th and 5th years of technical courses."),
        ("What marks are needed?", "You must be above the 80th percentile of successful students in your stream in your Class 12 board exam."),
        ("What is the income limit?", "Family income up to ₹4.5 lakh a year."),
        ("What is the last date for 2026-27?", "It was 31 December 2026, so applications are now closed (National Scholarship Portal, checked 2 January 2027). If you applied, your college has to verify the application by 15 January 2027."),
        ("Is it only for boys?", "No. Scholarships are split equally, 50% for boys and 50% for girls."),
    ],
    sources=[
        ("National Scholarship Portal: 2026-27 schemes and last dates (checked 2 Jan 2027)", "https://scholarships.gov.in/All-Scholarships"),
        ("Ministry of Education: CSSS scheme page", "https://www.education.gov.in/en/central-sector-scheme-scholarship-college-and-university-students"),
        ("NSP: CSSS FAQ (PDF)", "https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf"),
        ("NSP: PM-USP guidelines (PDF)", "https://scholarships.gov.in/public/schemeGuidelines/Guidelines_DOHE_CSSS.pdf"),
    ]))

# ---- PM Viksit Bharat Rozgar Yojana
s = BY_SLUG["pm-viksit-bharat-rozgar-yojana"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM Viksit Bharat Rozgar Yojana rewards young people who get their first formal job with PF (EPFO). First-time employees get up to ₹15,000 (one month's PF wage) in two instalments, straight to their bank account, with no separate application.",
    description="PM Viksit Bharat Rozgar Yojana (PM-VBRY) explained: up to ₹15,000 for first-time EPFO employees, who qualifies, UAN face authentication, instalments, how to get paid.",
    facts=[("Incentive", "Up to ₹15,000"), ("Paid in", "2 instalments"), ("Jobs joined", "1 Aug 2025 – 31 Jul 2027"), ("Wage limit", "Up to ₹1 lakh / month")],
    body='''
        <h2>What is PM-VBRY?</h2>
        <p>The Pradhan Mantri Viksit Bharat Rozgar Yojana is the Government of India's employment-linked incentive scheme, run through EPFO. It started on <strong>1 August 2025</strong> and covers jobs created up to <strong>31 July 2027</strong>. Part A rewards <strong>first-time employees</strong>; Part B rewards employers who create new jobs.</p>

        <h2>Latest update</h2>
        <p>On <strong>19 June 2026</strong>, about <strong>₹2,400 crore</strong> was released under the scheme. According to an August 2026 government release, over 72 lakh first-time employees have joined the formal workforce since August 2025, and more than 15 lakh have already received the incentive.</p>

        <h2>How much do first-time employees get?</h2>
        <ul>
          <li><strong>One month's EPF wage, up to ₹15,000.</strong></li>
          <li><strong>1st instalment</strong> (up to ₹7,500): after <strong>6 months</strong> of continuous work.</li>
          <li><strong>2nd instalment:</strong> after <strong>12 months</strong> of work <strong>and</strong> completing a short Financial Literacy Programme.</li>
          <li>A part of the incentive may be kept in a savings instrument for a fixed period, which you can withdraw later.</li>
        </ul>

        <h2>Who qualifies?</h2>
        <ul>
          <li>Your <strong>first ever</strong> PF contribution is for <strong>August 2025 or later</strong> (you were never an EPF member before).</li>
          <li>You joined between <strong>1 August 2025 and 31 July 2027</strong>.</li>
          <li>Gross wage at joining <strong>up to ₹1 lakh a month</strong>.</li>
          <li>You complete <strong>6 months with the same employer</strong>.</li>
        </ul>

        <h2>What you must do to get paid</h2>
        <ol>
          <li><strong>No application needed.</strong> The incentive is based on the PF returns your employer files every month.</li>
          <li><strong>Verify your UAN with Face Authentication</strong> in the <strong>UMANG app</strong>. Without this, no payment is processed.</li>
          <li><strong>Link Aadhaar to your bank account and enable DBT.</strong> Payment is made through the Aadhaar Payment Bridge.</li>
          <li>Stay with the same employer for 6 months, and make sure your employer files PF returns on time.</li>
          <li>If face authentication fails, visit your nearest <strong>EPFO regional office</strong>.</li>
        </ol>
        <div class="note">There is no fee and no agent involved. Payment comes only from the government to your Aadhaar-linked bank account.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://pmvbry.epfindia.gov.in" target="_blank" rel="noopener">pmvbry.epfindia.gov.in</a> (EPFO, Ministry of Labour &amp; Employment)
        </div>
''',
    faqs=[
        ("How much do first-time employees get under PM-VBRY?", "One month's EPF wage, up to ₹15,000, in two instalments: after 6 months and after 12 months plus a financial literacy course."),
        ("Do I need to apply for PM Viksit Bharat Rozgar Yojana?", "No. It is based on your employer's PF filings. You must complete UAN face authentication in the UMANG app and have an Aadhaar-linked, DBT-enabled bank account."),
        ("Who is a first-time employee?", "Someone whose first EPF contribution is for August 2025 or later, who joined between 1 August 2025 and 31 July 2027, with gross wage up to ₹1 lakh a month."),
        ("What if I change jobs before 6 months?", "The 6 months must be with the same employer for the first instalment."),
        ("Where do I get help?", "Ask your employer's HR or payroll team, check pmvbry.epfindia.gov.in, or visit the nearest EPFO regional office."),
    ],
    sources=[
        ("PIB: PM-VBRY to come into effect from 1 August 2025", "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2148270"),
        ("PIB: PM disburses ₹2,400 crore under PM-VBRY (June 2026)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2275419"),
        ("PIB: PM-VBRY (Aug 2026)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2292862"),
        ("PM-VBRY portal and FAQ", "https://pmvbry.epfindia.gov.in/faq/"),
    ]))

# ---- e-Shram
s = BY_SLUG["e-shram-card"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="The e-Shram card is a free national ID for unorganised workers: daily-wage labourers, construction workers, drivers, vendors, gig and platform workers, farm workers and more. Registering puts you in the government's database so you can reach social security schemes more easily.",
    description="e-Shram card explained: free registration for unorganised workers aged 16–59, benefits, accident cover, linked schemes, documents and how to register on eshram.gov.in.",
    facts=[("Cost", "Free"), ("Age", "16 – 59"), ("Registered", "31 crore+ workers"), ("Renewal", "Not needed")],
    body='''
        <h2>What is e-Shram?</h2>
        <p>e-Shram is the Ministry of Labour &amp; Employment's national database of unorganised workers. Each registered worker gets an <strong>e-Shram card</strong> with a <strong>Universal Account Number (UAN)</strong> that works across India. More than <strong>31 crore</strong> workers had registered by January 2026.</p>

        <h2>Benefits</h2>
        <ul>
          <li>A <strong>one-stop link</strong> to social security and welfare schemes. Many central schemes are linked to the portal, such as <a href="/schemes/pm-shram-yogi-maandhan/">PM Shram Yogi Maandhan pension</a>, <a href="/schemes/pm-suraksha-bima-yojana/">PMSBY accident insurance</a>, <a href="/schemes/pm-svanidhi/">PM SVANidhi</a> and more.</li>
          <li><strong>Accident cover:</strong> through PMSBY, ₹2 lakh for accidental death or permanent disability and ₹1 lakh for partial disability. The portal also handles ex-gratia claims for eligible accident cases. Check the current terms on the portal before claiming.</li>
          <li>Helps the government reach workers quickly during emergencies and with new schemes, including social security for <strong>gig and platform workers</strong> under the Code on Social Security (in force from 21 November 2025).</li>
          <li>The card has <strong>no expiry</strong>. Keep your details (mobile, occupation, bank) updated.</li>
        </ul>

        <h2>Who can register?</h2>
        <ul>
          <li>Age <strong>16 to 59</strong>.</li>
          <li>Working in the <strong>unorganised sector</strong>: self-employed, daily-wage, home-based, gig or platform worker, agricultural labourer, domestic worker, construction worker, driver, vendor and similar.</li>
          <li><strong>Not</strong> a member of EPFO or ESIC, and not in the government-funded NPS.</li>
        </ul>

        <h2>Documents needed</h2>
        <ul>
          <li>Aadhaar card</li>
          <li>Mobile number linked to Aadhaar</li>
          <li>Bank account details</li>
        </ul>

        <h2>How to register (free)</h2>
        <ol>
          <li>Go to <a href="https://eshram.gov.in" target="_blank" rel="noopener">eshram.gov.in</a> and choose <strong>Register on e-Shram</strong>, or use the <strong>UMANG app</strong>.</li>
          <li>Enter your Aadhaar-linked mobile number and verify with OTP.</li>
          <li>Fill in your address, education, occupation and bank details.</li>
          <li>Download your e-Shram card.</li>
        </ol>
        <p>If you don't have an Aadhaar-linked mobile, register at a <strong>Common Service Centre (CSC)</strong> with fingerprint authentication.</p>
        <div class="note">Registration is completely free. Don't pay anyone who offers an "e-Shram card for money," and be careful of messages promising cash payments for registering.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://eshram.gov.in" target="_blank" rel="noopener">eshram.gov.in</a> (Ministry of Labour &amp; Employment)
        </div>
''',
    faqs=[
        ("Is the e-Shram card free?", "Yes. Registration on eshram.gov.in, the UMANG app or at a CSC is free."),
        ("Who can get an e-Shram card?", "Unorganised workers aged 16 to 59 who are not EPFO, ESIC or government NPS members."),
        ("Does the e-Shram card give money every month?", "No. It is a registration and ID that links you to social security schemes. Be careful of messages promising monthly cash for e-Shram."),
        ("Does the e-Shram card expire?", "No, but keep your mobile, occupation and bank details updated."),
        ("What accident cover is linked to e-Shram?", "Accident insurance through PMSBY: ₹2 lakh for death or permanent disability and ₹1 lakh for partial disability. Check the current terms on the portal."),
    ],
    sources=[
        ("PIB: Benefits under e-Shram card", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2079858"),
        ("PIB: e-Shram cards for unorganised workers (2026)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2222263"),
        ("e-Shram FAQs", "https://eshram.gov.in/faqs"),
    ]))

# ---- PM Shram Yogi Maandhan
PMSYM_ROWS = [(18, 55), (20, 61), (25, 80), (30, 105), (35, 150), (40, 200)]
pmsym_table = "\n".join(f"          <tr><td>{a} years</td><td>₹{c}</td><td>₹{c}</td><td>₹{2*c}</td></tr>" for a, c in PMSYM_ROWS)
s = BY_SLUG["pm-shram-yogi-maandhan"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM Shram Yogi Maandhan is a pension scheme for unorganised workers earning up to ₹15,000 a month. You pay a small amount every month from age 18–40, the government adds the same amount, and you get a guaranteed pension of ₹3,000 a month after 60.",
    description="PM Shram Yogi Maandhan (PM-SYM) explained: ₹3,000 monthly pension at 60 for unorganised workers, age 18–40, income up to ₹15,000, contribution chart, how to join at a CSC.",
    facts=[("Pension", "₹3,000 / month"), ("Join at age", "18 – 40"), ("Income limit", "₹15,000 / month"), ("Govt adds", "Equal amount")],
    body=f'''
        <h2>What is PM-SYM?</h2>
        <p>Pradhan Mantri Shram Yogi Maan-dhan (PM-SYM) is a voluntary, contributory pension scheme of the Ministry of Labour &amp; Employment, started in February 2019. Over <strong>54 lakh</strong> workers had enrolled by July 2026.</p>

        <h2>Benefits</h2>
        <ul>
          <li>A guaranteed pension of <strong>₹3,000 per month</strong> from age 60.</li>
          <li>The <strong>Central Government matches</strong> your contribution rupee for rupee.</li>
          <li>If the pensioner dies, the <strong>spouse gets 50%</strong> of the pension as family pension.</li>
        </ul>

        <h2>Who can join?</h2>
        <ul>
          <li>Unorganised workers aged <strong>18 to 40</strong> (for example daily-wage workers, drivers, vendors, domestic workers, construction and farm workers).</li>
          <li>Monthly income <strong>₹15,000 or less</strong>.</li>
          <li><strong>Not</strong> covered by EPF, ESIC or NPS, <strong>not</strong> an income-tax payer, and not getting another government pension.</li>
        </ul>

        <h2>How much do you pay?</h2>
        <p>You pay the same amount every month until 60. Some examples from the official chart:</p>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Age when joining</th><th>You pay / month</th><th>Govt adds</th><th>Total</th></tr>
{pmsym_table}
        </table>
        </div>
        <p>Payment is usually by monthly auto-debit from your savings or Jan Dhan account. If you miss payments, you can bring the account up to date by paying the dues with a small penalty.</p>

        <h2>Documents needed</h2>
        <ul>
          <li>Aadhaar card</li>
          <li>Savings bank or Jan Dhan account (with IFSC)</li>
          <li>Mobile number</li>
        </ul>

        <h2>How to join</h2>
        <ol>
          <li>Visit your nearest <strong>Common Service Centre (CSC)</strong> with Aadhaar and bank details, or enrol yourself on <a href="https://maandhan.in" target="_blank" rel="noopener">maandhan.in</a>.</li>
          <li>Pay the first contribution in cash at the CSC; later payments are auto-debited.</li>
          <li>You get a <strong>Shram Yogi card</strong> with your pension account number.</li>
        </ol>
        <p>The portal also shows your account statement and claim status. Being registered on <a href="/schemes/e-shram-card/">e-Shram</a> helps too.</p>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://maandhan.in" target="_blank" rel="noopener">maandhan.in</a> (Ministry of Labour &amp; Employment)
        </div>
''',
    faqs=[
        ("How much pension does PM Shram Yogi Maandhan give?", "₹3,000 a month from age 60, with 50% family pension for the spouse."),
        ("How much do I have to pay?", "₹55 a month if you join at 18, up to ₹200 a month if you join at 40. The government adds the same amount."),
        ("Who can join PM-SYM?", "Unorganised workers aged 18–40 with monthly income up to ₹15,000, who are not EPF/ESIC/NPS members or income-tax payers."),
        ("Where do I join?", "At a Common Service Centre with Aadhaar and a savings or Jan Dhan account, or on maandhan.in."),
        ("Is PM-SYM the same as Atal Pension Yojana?", "No. PM-SYM is for unorganised workers earning up to ₹15,000 and gives a fixed ₹3,000; APY lets you choose ₹1,000–₹5,000 and is open to anyone 18–40 who is not an income-tax payer."),
    ],
    sources=[
        ("PIB: Pradhan Mantri Shram Yogi Maandhan (2026)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2293891"),
        ("PIB: PM-SYM details", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2108082"),
        ("Maandhan portal: PM-SYM", "https://maandhan.in/scheme/pmsym"),
    ]))

# ---- PM SVANidhi
s = BY_SLUG["pm-svanidhi"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM SVANidhi gives street vendors small working-capital loans without collateral: ₹15,000 first, then ₹25,000 and ₹50,000 as you repay, with a 7% interest subsidy and cashback for digital payments. The scheme has been extended until March 2030.",
    description="PM SVANidhi explained: collateral-free loans ₹15,000, ₹25,000 and ₹50,000 for street vendors, 7% interest subsidy, UPI-linked RuPay credit card, eligibility and how to apply.",
    facts=[("1st loan", "₹15,000"), ("2nd loan", "₹25,000"), ("3rd loan", "₹50,000"), ("Open until", "31 March 2030")],
    body='''
        <h2>What is PM SVANidhi?</h2>
        <p>PM Street Vendor's AtmaNirbhar Nidhi (PM SVANidhi) is run by the Ministry of Housing and Urban Affairs. In August 2025 the Union Cabinet restructured it and <strong>extended lending until 31 March 2030</strong>, with bigger loans and a new credit card.</p>

        <h2>Benefits</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Loan</th><th>Amount</th><th>When</th></tr>
          <tr><td>1st</td><td>Up to ₹15,000</td><td>Any eligible vendor</td></tr>
          <tr><td>2nd</td><td>Up to ₹25,000</td><td>After repaying the 1st loan</td></tr>
          <tr><td>3rd</td><td>Up to ₹50,000</td><td>After repaying the 2nd loan</td></tr>
        </table>
        </div>
        <ul>
          <li><strong>No collateral</strong> needed.</li>
          <li><strong>7% interest subsidy</strong> for paying on time or early.</li>
          <li><strong>Cashback</strong> for using digital (UPI) payments in your business.</li>
          <li>A <strong>UPI-linked RuPay credit card</strong> for vendors who have repaid the 2nd loan (launched January 2026).</li>
        </ul>

        <h2>Who can apply?</h2>
        <ul>
          <li><strong>Street vendors</strong> selling goods or services in towns and cities, including seasonal and mobile vendors. Coverage is being extended to census towns and peri-urban areas.</li>
          <li>Should have a <strong>Certificate of Vending / ID card</strong> from the urban local body (municipality), or a <strong>Letter of Recommendation</strong> from the municipality or Town Vending Committee if not yet identified.</li>
        </ul>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Aadhaar (linked to mobile)</li>
          <li>Vending certificate / ID card, or Letter of Recommendation</li>
          <li>Bank account details</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Apply online on the <a href="https://pmsvanidhi.mohua.gov.in" target="_blank" rel="noopener">PM SVANidhi portal</a>, or at a CSC, or through your municipality office.</li>
          <li>Choose a bank or lender and submit the application with Aadhaar eKYC.</li>
          <li>After approval, the loan is credited to your account. Repay in monthly instalments to unlock the next, bigger loan.</li>
        </ol>
        <div class="note">Applying is free. Don't pay agents. Repaying on time gets you the interest subsidy and the next loan.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://pmsvanidhi.mohua.gov.in" target="_blank" rel="noopener">pmsvanidhi.mohua.gov.in</a> (Ministry of Housing and Urban Affairs)
        </div>
''',
    faqs=[
        ("How much loan does PM SVANidhi give?", "₹15,000 first, then ₹25,000 after repaying, and then ₹50,000. No collateral is needed."),
        ("Is PM SVANidhi still open?", "Yes. In August 2025 it was extended until 31 March 2030."),
        ("What is the interest subsidy?", "7% interest subsidy for vendors who repay on time or early."),
        ("Who can apply for PM SVANidhi?", "Street vendors in urban areas with a vending certificate or ID from the municipality, or a Letter of Recommendation."),
        ("What is the SVANidhi credit card?", "A UPI-linked RuPay credit card for vendors who have repaid their second loan, launched in January 2026."),
    ],
    sources=[
        ("PIB: PM SVANidhi – advancing financial inclusion (May 2026, PDF)", "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/may/doc2026530879701.pdf"),
        ("PIB: Improvement under PM SVANidhi", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2225510"),
        ("MoHUA: PM SVANidhi guidelines (2026, PDF)", "https://www.mohua.gov.in/static/uploads/2026/01/bde957bc3a87fb001c05ddd09484edda.pdf"),
    ]))

# ---- AP: Auto Drivers Sevalo
s = BY_SLUG["ap-auto-drivers-sevalo"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Auto Drivers Sevalo is an Andhra Pradesh scheme that gives ₹15,000 a year to auto-rickshaw, taxi (motor cab) and maxi-cab drivers who own and drive their own vehicle. It was started in October 2025 to support drivers after free bus travel for women began.",
    description="Auto Drivers Sevalo (Andhra Pradesh) explained: ₹15,000 a year for auto, taxi and maxi-cab owner-drivers, eligibility, and 2026-27 status.",
    facts=[("Per year", "₹15,000"), ("Launched", "4 October 2025"), ("Drivers paid (2025)", "About 2.9 lakh"), ("2026-27 money", "From 10 Jan 2027 (planned, reported)")],
    body='''
        <h2>What is Auto Drivers Sevalo?</h2>
        <p>The Andhra Pradesh government launched <strong>Auto Drivers Sevalo</strong> on <strong>4 October 2025</strong> in Vijayawada. About <strong>2.9 lakh drivers</strong> received <strong>₹15,000 each</strong> (about ₹436 crore in total) directly in their bank accounts. The government said the scheme supports drivers whose income was affected by <a href="/schemes/ap-stree-shakti/">Stree Shakti</a> free bus travel for women.</p>

        <div class="note"><strong>2026-27 status (28 December 2026):</strong> new applications closed on 24 December; we found no report of an extension. If you applied, complete your <strong>e-KYC between 1 and 5 January 2027</strong>. Background: an order (G.O.Rt.No.142, dated 17 November 2026) released <strong>₹231.13 crore</strong> for the second year, ₹15,000 per driver. On 16 December the Transport Minister announced this plan (news reports): <strong>new applications from 17 to 24 December 2026</strong>, checking of applications till 27 December, data verification 28 to 31 December, <strong>e-KYC for eligible drivers 1 to 5 January 2027</strong>, final list 6 to 7 January, and <strong>launch of the scheme on 10 January 2027</strong>. Ask at your village or ward secretariat how to apply and whether last year's beneficiaries must apply again; reports do not say. The 10 January date is a plan, not a confirmed payment. Applying is free: never pay anyone or share your OTP.</div>

        <h2>Who is eligible?</h2>
        <ul>
          <li>Drivers of <strong>auto-rickshaws, motor cabs (taxis) and maxi cabs</strong>.</li>
          <li>You must <strong>own the vehicle and drive it yourself</strong>.</li>
          <li>A valid <strong>driving licence</strong> and <strong>vehicle registration in Andhra Pradesh</strong>.</li>
          <li>Other welfare conditions set by the government apply (for example household and income checks done by the secretariat).</li>
        </ul>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Driving licence</li>
          <li>Vehicle RC (registration certificate) in your name</li>
          <li>Aadhaar and an Aadhaar-linked bank account</li>
          <li>Rice card / household details, if asked</li>
        </ul>

        <h2>Missed the payment?</h2>
        <p>Eligible drivers who did not get the money were told they could apply, and the government would check their eligibility. Contact your <strong>village or ward secretariat</strong> with your licence, RC and Aadhaar.</p>

        <div class="official">
          <strong>Help:</strong> your village/ward secretariat or the district transport office<br>
          <strong>Official state portal:</strong> <a href="https://www.ap.gov.in" target="_blank" rel="noopener">ap.gov.in</a>
        </div>
''',
    faqs=[
        ("How much do auto drivers get in Andhra Pradesh?", "₹15,000 a year under Auto Drivers Sevalo, paid directly to the bank account."),
        ("Who is eligible for Auto Drivers Sevalo?", "Auto, taxi and maxi-cab drivers who own and drive their own vehicle, with a valid licence and AP registration."),
        ("When will the 2026 Auto Drivers Sevalo money come?", "News reports of 16 December 2026 say the scheme for 2026-27 will be launched on 10 January 2027, after new applications (17 to 24 December), verification and e-KYC (1 to 5 January). ₹231.13 crore was released by an order dated 17 November. The payment is not yet confirmed."),
        ("Can I apply if I drive someone else's auto?", "According to the government's clarification, the scheme is only for drivers who own and personally drive their vehicle."),
        ("I didn't get the money last year. What can I do?", "Contact your village or ward secretariat with your licence, RC and Aadhaar to have your eligibility checked."),
    ],
    sources=[
        ("Deccan Chronicle: AP CM to distribute ₹15,000 each to 2.90 lakh auto drivers (Oct 2025)", "https://www.deccanchronicle.com/southern-states/andhra-pradesh/driver-sevalo-ap-cm-to-distribute-rs-15000-each-to-290-lakh-auto-drivers-today-1907860"),
        ("The Hans India: AP govt launches Auto Drivers Sevalo", "https://www.thehansindia.com/andhra-pradesh/ap-govt-launches-auto-drivers-sevalo-scheme-1011877"),
        ("Siasat: Andhra cabinet approves ₹15,000 aid for auto, cab drivers", "https://www.siasat.com/andhra-cabinet-approves-rs-15000-financial-aid-for-auto-cab-drivers-3279468/"),
        ("The Hans India: Welfare and development balanced (2026-27 allocations)", "https://www.thehansindia.com/andhra-pradesh/welfare-development-balanced-amid-fiscal-challenges-ramanaidu-1062119"),
        ("Deccan Chronicle: AP to launch Auto Driver Sevalo scheme on January 10 (16 Dec 2026)", "https://www.deccanchronicle.com/southern-states/andhra-pradesh/ap-to-launch-auto-driver-sevalo-scheme-on-january-10-2014654"),
        ("The Hans India: AP govt to implement Auto-Driver Sevalo scheme (16 Dec 2026)", "https://www.thehansindia.com/andhra-pradesh/ap-govt-to-implement-auto-driver-sevalo-scheme-for-auto-drivers-1152186"),
    ]))

# ---------------------------------------------------------------- batch A: weavers, fishermen, marriage aid, crop insurance (added 15 Oct 2026)

# ---- AP: Nethanna Sevalo (handloom weavers)
s = BY_SLUG["ap-nethanna-sevalo"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Nethanna Sevalo (also written Nethannala Sevalo) is the Andhra Pradesh government's support for handloom weavers. The head of every eligible weaver family that owns a handloom gets ₹25,000 a year, paid directly into the bank account.",
    description="Nethanna Sevalo (Andhra Pradesh) explained: ₹25,000 a year for handloom weaver families, who is eligible under GO 187, how beneficiaries are selected, and the 2nd phase status.",
    facts=[("Per family / year", "₹25,000"), ("For", "BPL handloom weaver families"), ("Launched", "7 August 2026"), ("2nd phase", "Payment pending")],
    body='''
        <h2>What is Nethanna Sevalo?</h2>
        <p>The Andhra Pradesh government started <strong>Nethanna Sevalo</strong> on <strong>7 August 2026</strong> (National Handloom Day) at Chirala in Bapatla district. It gives <strong>₹25,000 a year</strong> to each eligible handloom weaver family, up from ₹24,000 under the earlier Nethanna Nestham scheme. The rules are in <strong>G.O.Ms.No.187</strong> (29 July 2026) of the Industries and Commerce (Handlooms and Textiles) Department.</p>

        <h2>Latest update</h2>
        <ul>
          <li><strong>1st phase:</strong> on 7 August 2026 the government released about <strong>₹179 crore</strong> for <strong>71,536 handloom families</strong>.</li>
          <li><strong>2nd phase:</strong> <strong>36,632 applications</strong> were received from weavers left out of the first list. Handloom officials are checking them with home visits, and the deadline for finalising the list was extended to <strong>3 October 2026</strong>.</li>
        </ul>
        <div class="note"><strong>2nd phase payment: date not announced (24 October 2026).</strong> The Handlooms Minister has said it will be paid "shortly" to all eligible weavers. We will update this page when the money is released.</div>

        <h2>Who is eligible?</h2>
        <p>According to G.O.Ms.No.187:</p>
        <ul>
          <li>The money goes to the <strong>head of the weaver family who owns a handloom</strong>, <strong>whatever their age</strong>.</li>
          <li><strong>One benefit per family</strong>, however many looms the family owns.</li>
          <li>The family must be <strong>below the poverty line (BPL)</strong>, usually a rice card family.</li>
          <li>The family must <strong>actually weave on the handloom for a living</strong> and be in the Handlooms Department's database.</li>
          <li>You must live in Andhra Pradesh.</li>
        </ul>

        <h2>How are weavers selected?</h2>
        <ol>
          <li>The Handlooms and Textiles Department prepares the list from its weaver database, re-verified through the village and ward secretariats.</li>
          <li>The list is displayed at your <strong>Swarna Grama / Swarna Ward secretariat</strong> for a social audit, so you can check your name.</li>
          <li>If your name is missing or wrong, ask at the secretariat or the Assistant Director (Handlooms and Textiles) office. Officials may visit your home to see your loom.</li>
          <li>After the District Collector approves the final list, ₹25,000 is credited by DBT to your Aadhaar-linked bank account.</li>
        </ol>

        <h2>Keep these ready</h2>
        <ul>
          <li>Aadhaar card and rice card</li>
          <li>Bank account linked with Aadhaar (and NPCI-mapped for DBT)</li>
          <li>Your loom: officials check that it is a working handloom in your house</li>
        </ul>
        <div class="note">No one needs to pay any fee or "commission" to be added to the list. Report anyone asking for money to your secretariat.</div>

        <h2>Other help for weavers</h2>
        <ul>
          <li><strong>Free power:</strong> 200 units a month for handloom families and 500 units for power loom units, announced at the launch.</li>
          <li><strong>Pension:</strong> weavers can also get the ₹4,000 monthly <a href="/schemes/ap-ntr-bharosa-pension/">NTR Bharosa pension</a> (age and other rules apply).</li>
          <li><strong>Loans and tools:</strong> see <a href="/schemes/pm-vishwakarma/">PM Vishwakarma</a> and <a href="/schemes/pm-mudra-yojana/">PM Mudra Yojana</a>.</li>
        </ul>

        <div class="official">
          <strong>Help:</strong> your village or ward secretariat, or the Assistant Director (Handlooms and Textiles) office in your district<br>
          <strong>Official state portal:</strong> <a href="https://www.ap.gov.in" target="_blank" rel="noopener">ap.gov.in</a>
        </div>
''',
    faqs=[
        ("How much do weavers get under Nethanna Sevalo?", "₹25,000 a year for each eligible handloom weaver family, paid to the head of the family by DBT."),
        ("Who is eligible for Nethanna Sevalo?", "BPL handloom weaver families in Andhra Pradesh who own a handloom, actually weave for a living and are in the Handlooms Department database. There is no age limit."),
        ("Do families with more than one loom get more money?", "No. Each weaver family gets only one benefit, however many looms it owns."),
        ("When will the 2nd phase of Nethanna Sevalo be paid?", "No date has been announced as of 24 October 2026. 36,632 applications were received and the list was to be finalised by 3 October."),
        ("Is Nethanna Sevalo for power loom weavers?", "The ₹25,000 is for handloom weavers who own a handloom. Power loom units get separate free power support."),
    ],
    sources=[
        ("AP Handlooms Dept: G.O.Ms.No.187 guidelines (29 Jul 2026), via GSWS Info", "https://www.gsws.info/2026/07/ap-nethannala-sevalo-scheme-rs25000.html"),
        ("Deccan Chronicle: Naidu launches Nethanna Sevalo, ₹25,000 to handloom families (7 Aug 2026)", "https://www.deccanchronicle.com/amp/southern-states/andhra-pradesh/naidu-launches-nethanna-sevalo-scheme-offering-rs25000-to-handloom-families-1977332"),
        ("Telangana Today: AP weavers get ₹25,000 aid (7 Aug 2026)", "https://telanganatoday.com/ap-weavers-get-rs-25000-aid-as-naidu-launches-nethanna-sevalo-scheme"),
        ("Deccan Chronicle: one member per family, loom owners only (Jul 2026)", "https://www.deccanchronicle.com/amp/southern-states/andhra-pradesh/ap-govt-to-roll-out-nethanna-bharosa-scheme-for-weavers-on-august-7-1971325"),
        ("Deccan Chronicle: Nethannala Sevalo 2nd phase deadline extended to 3 Oct (1 Oct 2026)", "https://www.deccanchronicle.com/amp/southern-states/andhra-pradesh/nethannala-sevalo-deadline-extended-to-oct-3-1992349"),
    ]))

# ---- AP: Matsyakarula Sevalo (fishermen, fishing ban relief)
s = BY_SLUG["ap-matsyakarula-sevalo"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Matsyakarula Sevalo is the Andhra Pradesh government's support for sea fishermen families. Each eligible family gets ₹20,000 a year to make up for lost income during the 61-day sea fishing ban from 15 April to 14 June.",
    description="Matsyakarula Sevalo (Andhra Pradesh) explained: ₹20,000 fishing ban relief for sea fishermen families, 2026 payment, who is eligible, how the list is made and other help.",
    facts=[("Per family / year", "₹20,000"), ("For", "Fishing ban, 15 Apr–14 Jun"), ("2026 paid", "19 May 2026"), ("Families (2026)", "1,34,298")],
    body='''
        <h2>What is Matsyakarula Sevalo?</h2>
        <p>Every year, fishing in the sea is banned for <strong>61 days, from 15 April to 14 June</strong>, so that fish can breed. Fishermen families lose their income during this time. Under <strong>Matsyakarula Sevalo</strong> (the fishing ban relief, earlier called Matsyakara Bharosa), the Andhra Pradesh government pays <strong>₹20,000</strong> to each eligible family. The amount was ₹10,000 under the previous government and was doubled by the present government.</p>

        <h2>Latest update</h2>
        <ul>
          <li>On <strong>19 May 2026</strong>, at Thummalapenta in Kavali (Nellore district), the Chief Minister released <strong>₹261.50 crore</strong> for <strong>1,30,796 fishermen families</strong>.</li>
          <li>On <strong>14 July 2026</strong>, another <strong>5,910 families</strong> who were left out for technical reasons got ₹20,000 each (₹11.82 crore).</li>
          <li>In total, <strong>1,34,298 families</strong> received ₹268.59 crore for 2026-27.</li>
        </ul>
        <p>The next payment is for the 2027 fishing ban. It is usually paid during the ban period, but the date is announced by the government each year.</p>

        <h2>Who is eligible?</h2>
        <p>The Fisheries Department decides eligibility. In general:</p>
        <ul>
          <li>Fishermen families in Andhra Pradesh who <strong>depend on sea fishing</strong> for a living.</li>
          <li>You should be registered with the <strong>Fisheries Department</strong>, as a boat owner or as a worker on a mechanised, motorised or traditional boat.</li>
          <li>People with a government job, a regular salary or a pension are generally not eligible.</li>
          <li>An Aadhaar-linked bank account is needed for the payment.</li>
        </ul>

        <h2>How the list is made</h2>
        <ol>
          <li>Fisheries Department staff check applications in the field and identify eligible families.</li>
          <li>The list of selected families is displayed at the <strong>village or ward secretariat</strong>.</li>
          <li>If your name is missing, contact the <strong>Fisheries Development Officer</strong> or your secretariat with your Aadhaar, boat or fishing details and bank passbook.</li>
          <li>After the final list is approved, ₹20,000 is credited to the bank account.</li>
        </ol>
        <div class="note">No one needs to pay any fee to be added to the list. Report anyone asking for money to the Fisheries Department or your secretariat.</div>

        <h2>Other help for fishermen</h2>
        <ul>
          <li><strong>Diesel subsidy</strong> for motorised boats (₹50 crore in the 2026-27 budget).</li>
          <li><strong>Mechanised boats:</strong> 200 boats to be sanctioned with a <strong>60% subsidy</strong> and the rest as a bank loan (announced May 2026).</li>
          <li><strong>Pension:</strong> fishermen can also get the ₹4,000 monthly <a href="/schemes/ap-ntr-bharosa-pension/">NTR Bharosa pension</a> (age and other rules apply).</li>
          <li><strong>Accident cover:</strong> <a href="/schemes/pm-suraksha-bima-yojana/">PMSBY</a> gives ₹2 lakh accident insurance for ₹20 a year.</li>
        </ul>

        <div class="official">
          <strong>Help:</strong> Fisheries Development Officer, district Fisheries office, or your village/ward secretariat<br>
          <strong>Official state portal:</strong> <a href="https://www.ap.gov.in" target="_blank" rel="noopener">ap.gov.in</a>
        </div>
''',
    faqs=[
        ("How much do fishermen get during the fishing ban in AP?", "₹20,000 per eligible fishermen family under Matsyakarula Sevalo, for the ban from 15 April to 14 June."),
        ("When was Matsyakarula Sevalo 2026 paid?", "On 19 May 2026 for 1,30,796 families, and on 14 July 2026 for 5,910 more families who were left out."),
        ("Who is eligible for Matsyakarula Sevalo?", "Sea fishermen families registered with the Fisheries Department who depend on fishing. People with government jobs, regular salaries or pensions are generally not eligible."),
        ("My name is not in the list. What should I do?", "Contact the Fisheries Development Officer or your village/ward secretariat with your Aadhaar, fishing details and bank passbook."),
        ("When will the next Matsyakarula Sevalo payment come?", "The next payment is for the 2027 fishing ban (15 April to 14 June 2027). The date will be announced by the government."),
    ],
    sources=[
        ("UNI: AP govt releases ₹261.5 crore aid to fishermen families (19 May 2026)", "https://test.uniindia.com/ap-govt-releases-rs-261-5-crore-aid-to-fishermen-families-during-fishing-ban/south/news/3848680.html"),
        ("Andhra Jyothy: CM's announcements for fishermen at Thummalapenta (May 2026)", "https://www.andhrajyothy.com/2026/andhra-pradesh/chandrababu-warns-against-illegal-fishing-boats-announces-subsidy-scheme-and-satellite-surveillance-in-andhra-pradesh-1524875.html"),
        ("Oneindia Telugu: ₹20,000 each to 5,910 more fishermen (14 Jul 2026)", "https://telugu.oneindia.com/news/andhra-pradesh/ap-govt-good-news-released-rs-20-000-each-to-5-910-fishermen-under-matsyakara-sevalo-scheme-2026-497015.html"),
        ("Deccan Chronicle: AP imposes seasonal marine fishing ban", "https://www.deccanchronicle.com/southern-states/andhra-pradesh/andhra-government-imposes-seasonal-marine-fishing-ban-for-resource-conservation-1950199"),
    ]))

# ---- TS: Kalyana Lakshmi / Shaadi Mubarak
s = BY_SLUG["ts-kalyana-lakshmi-shaadi-mubarak"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Kalyana Lakshmi and Shaadi Mubarak are Telangana government schemes that give ₹1,00,116 once for the marriage of a girl from a poor family. Kalyana Lakshmi is for SC, ST, BC and EBC families, and Shaadi Mubarak is for minority families. The money is paid to the bride's mother's bank account.",
    description="Kalyana Lakshmi and Shaadi Mubarak (Telangana) explained: ₹1,00,116 marriage help, income limits, bride's age, how to apply on ePASS, documents, status check, the 2026 court case and the tola gold promise.",
    facts=[("One-time help", "₹1,00,116"), ("Bride's age", "18+ at marriage"), ("Income limit", "₹2 lakh (BC/EBC village ₹1.5 lakh)"), ("Apply on", "Telangana ePASS")],
    body='''
        <h2>What are Kalyana Lakshmi and Shaadi Mubarak?</h2>
        <p>Telangana started these schemes on 2 October 2014 so that poor families don't fall into debt for a daughter's wedding. Both give the same amount, <strong>₹1,00,116</strong>, once per bride:</p>
        <ul>
          <li><strong>Kalyana Lakshmi</strong>: for brides from <strong>SC, ST, BC and EBC</strong> families.</li>
          <li><strong>Shaadi Mubarak</strong>: for brides from <strong>minority</strong> families.</li>
        </ul>
        <p>As per the latest government order, the money is credited to the <strong>bride's mother's bank account</strong>.</p>

        <h2>Latest update (2026)</h2>
        <ul>
          <li>In August 2026, a single judge of the Telangana High Court put the schemes on hold on a petition questioning them. On <strong>1 September 2026</strong>, a Division Bench headed by the Chief Justice <strong>stayed that order</strong>, so the schemes <strong>continue</strong>.</li>
          <li>MLAs were still handing over Kalyana Lakshmi and Shaadi Mubarak cheques in October 2026, but many families report long waits. Opposition leaders say about two lakh applications are pending; the government has not given an official figure.</li>
        </ul>
        <div class="note"><strong>About "1 tola gold":</strong> before the 2023 elections, Congress promised one tola of gold to brides along with Kalyana Lakshmi. As of October 2026, this <strong>has not been implemented</strong>, and there is no government order for it. Don't pay anyone who offers to "register" you for the gold.</div>

        <h2>Who is eligible?</h2>
        <ul>
          <li>The bride's family must live in Telangana.</li>
          <li>The bride must be <strong>18 or older on the wedding day</strong> (the groom 21 or older).</li>
          <li>It is for the bride's <strong>first marriage</strong>, and each bride can get it only once.</li>
          <li>Family income limits, from the official ePASS portal:</li>
        </ul>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Scheme</th><th>Community</th><th>Family income per year</th></tr>
          <tr><td>Kalyana Lakshmi</td><td>SC, ST</td><td>Up to ₹2,00,000</td></tr>
          <tr><td>Kalyana Lakshmi</td><td>BC, EBC</td><td>Towns: up to ₹2,00,000 · Villages: up to ₹1,50,000</td></tr>
          <tr><td>Shaadi Mubarak</td><td>Minorities</td><td>Up to ₹2,00,000</td></tr>
        </table>
        </div>

        <h2>How to apply</h2>
        <ol>
          <li>Open the official <a href="https://telanganaepass.cgg.gov.in" target="_blank" rel="noopener">Telangana ePASS portal</a> and choose <strong>Kalyana Lakshmi / Shaadi Mubarak</strong>.</li>
          <li>Click <strong>Registration</strong> under your scheme, fill in the bride's, mother's and marriage details, and upload the documents.</li>
          <li>Enter the <strong>bride's mother's bank account</strong> details correctly (Aadhaar-linked). If you applied earlier, use the <strong>Edit/Uploads</strong> link to update them.</li>
          <li>Print the application and submit it with the original documents as instructed, usually at your <strong>Tahsildar (MRO) office</strong>.</li>
          <li>Revenue officials verify the details (sometimes with a home visit), and the RDO sanctions the amount.</li>
          <li>Check progress any time with <strong>Print/Status</strong> on the ePASS page.</li>
        </ol>
        <p><strong>Apply soon after the wedding.</strong> Late applications are often rejected; ask your Tahsildar office about the current time limit.</p>

        <h2>Documents usually needed</h2>
        <ul>
          <li>Aadhaar of the bride, her mother and the groom</li>
          <li>Caste certificate (Kalyana Lakshmi) or minority proof (Shaadi Mubarak)</li>
          <li>Income certificate from MeeSeva, within the limit and not expired</li>
          <li>Bride's age proof: SSC certificate or birth certificate</li>
          <li>Marriage proof: wedding card and photo, and a marriage certificate or certificate from the VRO / Panchayat Secretary</li>
          <li>Bank passbook of the bride's mother, linked with Aadhaar</li>
        </ul>
        <div class="note">Applying is free. Kramavriddhi is not a government website. Apply only on telanganaepass.cgg.gov.in or through your Tahsildar office, and never pay an agent.</div>

        <div class="official">
          <strong>Apply / check status:</strong> <a href="https://telanganaepass.cgg.gov.in" target="_blank" rel="noopener">telanganaepass.cgg.gov.in</a> → Kalyana Lakshmi Shaadi Mubarak<br>
          <strong>Technical help:</strong> 040-23120311 (10:30 am – 5 pm, working days) · <strong>Verification:</strong> your Tahsildar (MRO) office
        </div>
''',
    faqs=[
        ("How much is Kalyana Lakshmi in Telangana?", "₹1,00,116, given once for the marriage of an eligible bride. Shaadi Mubarak gives the same amount for minority brides."),
        ("What is the income limit for Kalyana Lakshmi?", "₹2 lakh a year for SC and ST families and for BC/EBC families in towns; ₹1.5 lakh for BC/EBC families in villages. Shaadi Mubarak's limit is ₹2 lakh."),
        ("Whose account gets the Kalyana Lakshmi money?", "As per the latest government order, the amount is credited to the bride's mother's bank account."),
        ("Is the 1 tola gold given with Kalyana Lakshmi?", "No. The promise of one tola gold has not been implemented as of October 2026, and there is no government order for it."),
        ("Are Kalyana Lakshmi and Shaadi Mubarak stopped by the High Court?", "No. A single judge's order in August 2026 put them on hold, but the Division Bench stayed that order on 1 September 2026, so the schemes continue."),
    ],
    sources=[
        ("Telangana ePASS: Kalyana Lakshmi & Shaadi Mubarak services and income limits (official)", "https://telanganaepass.cgg.gov.in"),
        ("Telangana Today: HC stays single judge order halting the schemes (2 Sep 2026)", "https://telanganatoday.com/telangana-hc-stays-single-judge-order-halting-kalyana-lakshmi-shaadi-mubarak-schemes"),
        ("UNI: High Court vacates stay on Kalyana Lakshmi, Shaadi Mubarak (1 Sep 2026)", "https://test.uniindia.com/telangana-high-court-vacates-stay-on-kalyana-lakshmi-shaadi-mubarak-schemes/south/news/3960941.html"),
        ("Telangana Today: Harish Rao demands clearance of pending applications (Oct 2026)", "https://telanganatoday.com/harish-rao-demands-clearance-of-pending-kalyana-lakshmi-applications"),
        ("The Hans India: MLA distributes Kalyana Lakshmi cheques (Oct 2026)", "https://www.thehansindia.com/telangana/veerlapalli-distributes-kalyana-lakshmi-cheques-to-beneficiaries-1129654"),
    ]))

# ---- PM Fasal Bima Yojana (crop insurance)
s = BY_SLUG["pm-fasal-bima-yojana"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM Fasal Bima Yojana (PMFBY) is the Central Government's crop insurance scheme. If your crop is damaged by drought, flood, cyclone, unseasonal rain, pests or disease, you get compensation. Farmers pay a small premium, at most 1.5% of the sum insured for Rabi food and oilseed crops, and the governments pay the rest.",
    description="PM Fasal Bima Yojana explained: premium (1.5% Rabi, 2% Kharif, 5% commercial), what is covered, how to enrol, claims, and Rabi 2026-27 last dates in Andhra Pradesh and Telangana status.",
    facts=[("Your premium", "1.5% Rabi · 2% Kharif"), ("Commercial / horticulture", "Up to 5%"), ("AP Rabi 2026-27", "Enrolment closed"), ("Helpline", "14447")],
    body='''
        <h2>What is PM Fasal Bima Yojana?</h2>
        <p>PMFBY was launched on 18 February 2016. It protects farmers against crop loss from natural calamities, pests and diseases, from sowing to just after harvest. The Centre has allocated <strong>₹12,200 crore</strong> for it in 2026-27, and it is run by 25 states and union territories. Claims are paid directly into the farmer's bank account.</p>

        <h2>Latest update: Rabi 2026-27</h2>
        <ul>
          <li><strong>Andhra Pradesh</strong> is continuing PMFBY (and the weather-based scheme RWBCIS) for Kharif 2026 and <strong>Rabi 2026-27</strong>. Enrolment has closed:
            <ul>
              <li>Rabi crops other than paddy: <strong>closed on 15 December 2026</strong> (we found no official extension)</li>
              <li>Paddy: <strong>closed on 31 December 2026</strong> (we found no official extension as of 2 January 2027; ask your Rythu Seva Kendram)</li>
              <li>RWBCIS: cashew (15 November) and tomato (15 December) dates have passed</li>
            </ul>
          </li>
          <li>In AP the state paid the full premium for farmers in 2023 and 2024, but stopped this in 2025. Farmers now pay their own small share.</li>
          <li><strong>Telangana</strong> left PMFBY in 2019-20. In late September 2026 the state said it plans to bring back crop insurance from the <strong>Yasangi 2026-27</strong> season, but no official notification with dates has been issued yet (24 October 2026). Check with your Agriculture Extension Officer before relying on it.</li>
        </ul>
        <div class="note"><strong>Don't wait for the last week.</strong> If you miss the cut-off date, your crop is not covered for the whole season.</div>

        <h2>How much is the premium?</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Crop</th><th>Farmer pays (maximum)</th></tr>
          <tr><td>Kharif food grains and oilseeds</td><td>2% of the sum insured</td></tr>
          <tr><td>Rabi food grains and oilseeds</td><td>1.5% of the sum insured</td></tr>
          <tr><td>Commercial and horticulture crops</td><td>5% of the sum insured</td></tr>
        </table>
        </div>
        <p>The rest of the premium is paid by the Central and State governments, 50:50. Example: if the sum insured for your crop is ₹50,000 per hectare, your Rabi premium is at most ₹750 per hectare.</p>

        <h2>What is covered?</h2>
        <ul>
          <li><strong>Yield loss</strong> in standing crops from drought, dry spells, floods, inundation, cyclones, hailstorms, lightning, pests and diseases (assessed for your notified area).</li>
          <li><strong>Prevented sowing</strong>: if bad weather stops you from sowing after spending money, up to 25% of the sum insured.</li>
          <li><strong>Post-harvest loss</strong>: crops left to dry in the field are covered for up to 14 days after harvest against cyclones and unseasonal rain.</li>
          <li><strong>Localised calamities</strong> on your own field: hailstorm, landslide, inundation, cloudburst and natural fire.</li>
        </ul>
        <p><strong>Not covered:</strong> war, nuclear risks, riots, theft, and losses that could have been prevented, or crops and areas that are not notified.</p>

        <h2>Who can enrol?</h2>
        <ul>
          <li>All farmers growing <strong>notified crops in notified areas</strong>, including <strong>tenant farmers and sharecroppers</strong> with the documents the state asks for.</li>
          <li><strong>Loanee farmers</strong> (with a crop loan or KCC) are enrolled by the bank, and the premium is deducted from the loan. In AP you can opt out by giving a declaration at least 7 days before the cut-off date.</li>
          <li><strong>Non-loanee farmers</strong> can join voluntarily.</li>
        </ul>

        <h2>How to enrol</h2>
        <ol>
          <li>Go to your <strong>bank branch</strong> or PACS, a <strong>Common Service Centre (CSC)</strong> (no extra fee), or use the farmer corner on <a href="https://pmfby.gov.in" target="_blank" rel="noopener">pmfby.gov.in</a> or the Crop Insurance app.</li>
          <li>Give your land record (pattadar passbook / 1-B / Adangal) or tenancy agreement or sowing certificate, Aadhaar, bank passbook and the crop you have sown.</li>
          <li>In AP, a valid <strong>Agristack farmer ID</strong> is also required.</li>
          <li>Pay your premium share and keep the receipt or application number. You can check it on pmfby.gov.in.</li>
        </ol>

        <h2>If your crop is damaged</h2>
        <ul>
          <li>For damage to your own field (hailstorm, inundation, post-harvest rain), report it <strong>within 72 hours</strong> to the insurance company through the helpline <strong>14447</strong>, the Crop Insurance app, your bank or the agriculture officer.</li>
          <li>For widespread loss, claims are worked out from crop cutting experiments and yield data for your area, and paid to your bank account.</li>
        </ul>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://pmfby.gov.in" target="_blank" rel="noopener">pmfby.gov.in</a> · <strong>Helpline:</strong> 14447 (Krishi Rakshak)<br>
          <strong>Help:</strong> your bank, CSC, Rythu Seva Kendram (AP) or Agriculture Extension Officer (Telangana)
        </div>
''',
    faqs=[
        ("How much premium do farmers pay under PMFBY?", "At most 2% of the sum insured for Kharif food and oilseed crops, 1.5% for Rabi food and oilseed crops, and 5% for commercial and horticulture crops."),
        ("What is the last date for PMFBY Rabi 2026-27 in Andhra Pradesh?", "It has passed: paddy closed on 31 December 2026 and other notified Rabi crops on 15 December 2026. We found no official extension as of 2 January 2027."),
        ("Is PM Fasal Bima Yojana available in Telangana?", "Telangana left PMFBY in 2019-20. In September 2026 it said it plans to bring back crop insurance from Yasangi 2026-27, but no official notification had been issued as of 24 October 2026."),
        ("Can tenant farmers get crop insurance?", "Yes. Tenant farmers and sharecroppers can enrol with the documents the state asks for, such as a tenancy agreement or sowing certificate."),
        ("How do I report crop damage?", "For damage on your own field, report within 72 hours to the insurance company through helpline 14447, the Crop Insurance app, your bank or the agriculture officer."),
    ],
    sources=[
        ("PIB: Pradhan Mantri Fasal Bima Yojana, affordable crop insurance (29 Aug 2026)", "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/aug/doc_9735_20260829_18493301.pdf"),
        ("PMFBY official portal", "https://pmfby.gov.in"),
        ("The Hans India: AP extends PMFBY and RWBCIS by one year, Rabi dates (8 Jul 2026)", "https://www.thehansindia.com/andhra-pradesh/two-crop-insurance-schemes-extended-by-one-year-1094903"),
        ("Eenadu: Telangana to bring crop insurance from Yasangi (29 Sep 2026)", "https://www.eenadu.net/telugu-news/telangana/general/1899/126176012"),
    ]))

# ---------------------------------------------------------------- batch D: fee reimbursement, NTR Vaidya Seva, promised AP schemes (added 15 Oct 2026)

# ---- AP: Fee reimbursement & post-matric scholarships
s = BY_SLUG["ap-fee-reimbursement"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="In Andhra Pradesh, college students from poorer families can get their full tuition fee paid by the government (RTF) and a yearly maintenance grant for food and hostel costs (MTF). Applications go through the Jnanabhumi portal with the help of your college.",
    description="AP fee reimbursement (RTF) and post-matric scholarship (MTF) explained: full tuition fee, ₹10,000–₹20,000 maintenance, ₹2.5 lakh income limit, land rules, Jnanabhumi, 2026 status.",
    facts=[("Tuition (RTF)", "Full fee, paid to college"), ("Maintenance (MTF)", "₹10,000 – ₹20,000 / year"), ("Family income", "Up to ₹2.5 lakh"), ("Apply through", "Jnanabhumi + college")],
    body='''
        <h2>What is fee reimbursement in AP?</h2>
        <p>Andhra Pradesh runs two kinds of post-matric support for students after Class 10, in ITI, polytechnic, degree, engineering, medicine, PG and similar courses:</p>
        <ul>
          <li><strong>RTF (Reimbursement of Tuition Fee):</strong> full fee reimbursement, covering tuition, special fees, other fees and exam fees fixed by the competent authority.</li>
          <li><strong>MTF (Maintenance):</strong> a yearly grant for food and hostel costs: <strong>₹10,000</strong> for ITI, <strong>₹15,000</strong> for polytechnic and <strong>₹20,000</strong> for degree and higher courses. It is credited to the <strong>mother's</strong> bank account.</li>
        </ul>
        <p>Earlier these were called Jagananna Vidya Deevena and Vasathi Deevena. Applications and payments are handled through the <strong>Jnanabhumi</strong> portal.</p>

        <h2>Latest update</h2>
        <ul>
          <li>On <strong>10 February 2026</strong> the state released about <strong>₹1,200 crore</strong> for fee reimbursement and scholarships of the <strong>2024-25</strong> academic year (₹736 crore for BC students, ₹365 crore for EWS and ₹99 crore for minority students).</li>
          <li>The present government pays the tuition fee to the <strong>college managements</strong> instead of to students' mothers, as the earlier government did.</li>
          <li>Dates for 2026-27 applications are announced through colleges and the Jnanabhumi portal. Ask your college's scholarship section.</li>
        </ul>

        <h2>Who is eligible?</h2>
        <p>According to the government order and the Jnanabhumi portal, for SC, ST, BC, EBC/EWS, Kapu, minority and differently-abled students:</p>
        <ul>
          <li>Total family income <strong>₹2.5 lakh a year or less</strong>.</li>
          <li>Family land below <strong>10 acres of wet land</strong>, or <strong>25 acres of dry land</strong>, or 25 acres of wet and dry together.</li>
          <li>No family member is a <strong>government employee or pensioner</strong> (sanitary workers are eligible) or an <strong>income-tax payer</strong>.</li>
          <li>No family member owns a <strong>four-wheeler</strong> (taxi, tractor and auto are allowed).</li>
          <li>In towns, the family owns no property or less than <strong>1,500 sq ft</strong> of built-up area.</li>
          <li>At least <strong>75% attendance</strong> is needed for the money to be released.</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>After admission, give your details to your <strong>college's scholarship section</strong>. The college registers eligible students on <a href="https://jnanabhumi.ap.gov.in" target="_blank" rel="noopener">jnanabhumi.ap.gov.in</a>.</li>
          <li>Keep ready: Aadhaar, rice card / income certificate, caste certificate, previous marks memos, the mother's Aadhaar-linked bank account, and admission details.</li>
          <li>Your details are verified by the welfare department and the village/ward secretariat (household data).</li>
          <li>Check your status on the Jnanabhumi portal or at your secretariat.</li>
        </ol>
        <div class="note">There is no fee for fee reimbursement. Never pay anyone to "get your fee reimbursement sanctioned." If your college refuses admission or certificates because of pending reimbursement, complain to the welfare department or the district collector.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://jnanabhumi.ap.gov.in" target="_blank" rel="noopener">jnanabhumi.ap.gov.in</a><br>
          <strong>Help:</strong> your college scholarship section, the district Social / BC / Minority welfare office, or your village/ward secretariat
        </div>
''',
    faqs=[
        ("What is the income limit for fee reimbursement in AP?", "Total family income of ₹2.5 lakh a year or less, plus land and other conditions."),
        ("How much is the MTF (maintenance) amount in AP?", "₹10,000 a year for ITI, ₹15,000 for polytechnic and ₹20,000 for degree and higher courses, credited to the mother's account."),
        ("Is fee reimbursement paid to the college or to the mother?", "The present government pays the tuition fee (RTF) to the college. The maintenance grant (MTF) goes to the mother's account."),
        ("When was AP fee reimbursement last released?", "On 10 February 2026, about ₹1,200 crore was released for the 2024-25 academic year."),
        ("Where do I apply for AP fee reimbursement?", "Through your college, which registers eligible students on the Jnanabhumi portal (jnanabhumi.ap.gov.in)."),
    ],
    sources=[
        ("Jnanabhumi portal (Government of Andhra Pradesh)", "https://jnanabhumi.ap.gov.in"),
        ("Govt of AP: Post-matric scholarships eligibility (via APDASCAC)", "https://apdascac.ap.gov.in/assets/doc/Schemes/Scholarships.pdf"),
        ("The South First: AP releases ₹1,200 crore for fee reimbursement (11 Feb 2026)", "https://thesouthfirst.com/andhrapradesh/andhra-pradesh-releases-rs-1200-crore-for-fee-reimbursement-scholarships/"),
        ("Telugu360: Fee reimbursement now paid to colleges (Feb 2026)", "https://www.telugu360.com/andhra-pradesh-releases-%E2%82%B91200-crore-for-fee-reimbursement-lokesh-assures-students-of-continued-support/"),
    ]))

# ---- TS: Fee reimbursement & post-matric scholarships
s = BY_SLUG["ts-fee-reimbursement"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="In Telangana, SC, ST, BC, EBC, minority and disabled students in colleges can get their tuition fee reimbursed and a monthly maintenance allowance through the ePASS portal. From 2026-27, the government says it will pay the money directly into students' bank accounts.",
    description="Telangana fee reimbursement and post-matric scholarship (ePASS) explained: official income limits, who is not eligible, 2026-27 direct payment to students, documents and how to apply.",
    facts=[("SC family income", "Up to ₹2.5 lakh"), ("ST family income", "Up to ₹2 lakh"), ("BC/EBC/Minority", "₹1.5 lakh village · ₹2 lakh town"), ("Apply on", "Telangana ePASS")],
    body='''
        <h2>What is fee reimbursement in Telangana?</h2>
        <p>Under the post-matric scholarship schemes, the Telangana government reimburses the <strong>tuition fee</strong> of eligible students in courses after Class 10 (Intermediate, degree, engineering, pharmacy, PG and others) and pays a <strong>maintenance allowance</strong>. Everything is handled on the <strong>ePASS</strong> portal of the welfare departments.</p>

        <h2>Latest update (2026-27)</h2>
        <ul>
          <li>Through <strong>G.O. No. 9</strong> (June 2026), the government decided to credit the fee reimbursement <strong>directly to students' Aadhaar-linked bank accounts</strong>; students then pay their colleges.</li>
          <li>Private colleges challenged parts of this order. In July 2026 the High Court said colleges must admit students for 2026-27 <strong>without asking for fees upfront</strong>, and may collect fees directly only if the government misses its payment deadlines. The case is still in court.</li>
          <li>Colleges say about ₹2,800 crore of older reimbursement is still pending. There have been repeated college bandhs over these dues since 2024.</li>
        </ul>

        <h2>Who is eligible?</h2>
        <p>From the official ePASS portal:</p>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>Category</th><th>Annual family income</th></tr>
          <tr><td>SC</td><td>₹2,50,000 or less</td></tr>
          <tr><td>ST</td><td>₹2,00,000 or less</td></tr>
          <tr><td>BC, EBC and Minority (village)</td><td>₹1,50,000 or less</td></tr>
          <tr><td>BC, EBC and Minority (town)</td><td>₹2,00,000 or less</td></tr>
          <tr><td>Disabled (DW)</td><td>₹1,00,000 or less (parents' income)</td></tr>
        </table>
        </div>
        <ul>
          <li>For renewal: <strong>75% attendance</strong> at the end of each quarter and promotion to the next year.</li>
        </ul>
        <h3>Who is not eligible?</h3>
        <ul>
          <li>Part-time, online and correspondence courses.</li>
          <li>Sponsored seats, management quota seats and spot admissions.</li>
          <li>Students already getting a stipend or scholarship under another scheme.</li>
          <li>BC, EBC and disabled students in open university / distance courses or category-B seats in MBBS and BDS.</li>
          <li>Students studying a course at the same level again.</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Go to <a href="https://telanganaepass.cgg.gov.in" target="_blank" rel="noopener">telanganaepass.cgg.gov.in</a> and choose the post-matric scholarship <strong>fresh registration</strong> (or <strong>renewal</strong>) for your category.</li>
          <li>Fill in your personal, course and family income details and upload documents. Note your application ID.</li>
          <li>Complete <strong>biometric (Aadhaar) authentication</strong> at a MeeSeva centre if asked, and submit the printout and documents to your college.</li>
          <li>Your college and the welfare officer verify the application. Track it with "Know Your Application Status" on the portal.</li>
        </ol>
        <h3>Documents usually needed</h3>
        <ul>
          <li>Aadhaar (your name must match your SSC certificate exactly)</li>
          <li>Income certificate and caste certificate from MeeSeva (a fresh income certificate for the year)</li>
          <li>SSC / Intermediate marks memos and study (bonafide) certificates</li>
          <li>Aadhaar-seeded bank account in your name</li>
          <li>Admission or allotment order (for EAMCET, ECET and other CET seats)</li>
        </ul>
        <div class="note">Applying on ePASS is free. Keep your bank account Aadhaar-seeded, because from 2026-27 the money is meant to come to your account. If a college stops your admission or certificates over fees, contact the district welfare officer.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://telanganaepass.cgg.gov.in" target="_blank" rel="noopener">telanganaepass.cgg.gov.in</a> · <strong>Technical help:</strong> 040-23120311<br>
          <strong>Help:</strong> your college, or the district SC / ST / BC / Minority welfare office
        </div>
''',
    faqs=[
        ("What is the income limit for fee reimbursement in Telangana?", "₹2.5 lakh for SC, ₹2 lakh for ST, ₹1.5 lakh (village) or ₹2 lakh (town) for BC, EBC and minority students, and ₹1 lakh for disabled students, as per the ePASS portal."),
        ("Is fee reimbursement paid to students or colleges in Telangana from 2026-27?", "The government's G.O. No. 9 (June 2026) says it will be credited to students' Aadhaar-linked bank accounts, and students pay their colleges. Parts of the order are being heard in the High Court."),
        ("Can colleges ask for fees upfront in 2026-27?", "In July 2026 the High Court said colleges must admit students without demanding fees upfront, and can collect fees directly only if the government misses its deadlines."),
        ("Are management quota students eligible?", "No. Sponsored seats, management quota seats and spot admissions are not eligible."),
        ("Where do I apply?", "On telanganaepass.cgg.gov.in, then submit the printout and documents to your college for verification."),
    ],
    sources=[
        ("Telangana ePASS: Who are eligible (official)", "https://telanganaepass.cgg.gov.in"),
        ("Manabadi: Telangana fee reimbursement 2026, G.O. 9 and High Court orders (Jul 2026)", "https://www.manabadi.co.in/entrance-exams/telangana-fee-reimbursement-scholarship-2026/"),
        ("Telangana Today: Private degree colleges bandh over fee reimbursement dues", "https://telanganatoday.com/telangana-private-degree-colleges-announce-indefinite-bandh-boycott-exams-over-fee-reimbursement-dues"),
    ]))

# ---- AP: Dr NTR Vaidya Seva
s = BY_SLUG["ap-ntr-vaidya-seva"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Dr NTR Vaidya Seva (earlier Dr YSR Aarogyasri) is Andhra Pradesh's free health scheme. Eligible poor families get cashless treatment for serious illnesses and surgeries at network hospitals, with cover of up to ₹25 lakh per family per year.",
    description="Dr NTR Vaidya Seva (Andhra Pradesh) explained: free treatment up to ₹25 lakh per family, 3,257 procedures, who is eligible, the new universal health policy and its status, how to get treatment.",
    facts=[("Cover", "Up to ₹25 lakh / family / year"), ("Procedures", "3,257"), ("For", "BPL (rice card) families"), ("Helpline", "104")],
    body='''
        <h2>What is Dr NTR Vaidya Seva?</h2>
        <p>Dr NTR Vaidya Seva is run by the Dr NTR Vaidya Seva Trust of the Andhra Pradesh government. It was renamed from Dr YSR Aarogyasri in 2024. Cover was raised to <strong>₹25 lakh per family per year</strong> from December 2023. Treatment is <strong>cashless</strong>: the family does not pay for covered procedures at network (empanelled) hospitals. It works together with the Centre's <a href="/schemes/ayushman-bharat-pm-jay/">Ayushman Bharat PM-JAY</a>.</p>

        <h2>New universal health policy: approved, start not confirmed</h2>
        <ul>
          <li>In <strong>September 2025</strong> the State Cabinet approved a <strong>universal health policy</strong>: an insurance company would pay the first <strong>₹2.5 lakh</strong> of treatment, and the NTR Vaidya Seva Trust would pay from ₹2.5 lakh up to <strong>₹25 lakh</strong>, for <strong>3,257</strong> procedures, with approvals within six hours of admission.</li>
          <li>The Chief Minister said it would start on <strong>1 April 2026</strong>. As of 24 October 2026 we could not find an official confirmation that the new insurance system has started. Private hospitals have also protested over pending dues and have at times suspended services.</li>
          <li>Until the new system is confirmed, use your existing health card and the network hospital's Aarogyamitra desk.</li>
        </ul>

        <h2>Who is eligible?</h2>
        <ul>
          <li>Poor (BPL) families in Andhra Pradesh, generally <strong>rice card</strong> families with a Vaidya Seva / health card.</li>
          <li>The universal policy is meant to cover about <strong>5 crore people</strong> in the state once it starts; check with your secretariat for current enrolment.</li>
        </ul>

        <h2>How to get treatment</h2>
        <ol>
          <li>Go to a <strong>network hospital</strong> (government or empanelled private) with your health card or Aadhaar and rice card.</li>
          <li>Meet the <strong>Aarogyamitra</strong> at the hospital's NTR Vaidya Seva desk. They register you and send the request for approval.</li>
          <li>After approval, treatment, medicines and stay for the covered procedure are free.</li>
          <li>If a hospital asks you to pay for a covered procedure, call <strong>104</strong> or complain to the Trust.</li>
        </ol>
        <div class="note">You don't need to pay anyone to get a health card or treatment approved. Beware of agents.</div>

        <div class="official">
          <strong>Official site:</strong> <a href="https://drntrvaidyaseva.ap.gov.in" target="_blank" rel="noopener">drntrvaidyaseva.ap.gov.in</a> · <strong>Helpline:</strong> 104<br>
          <strong>Help:</strong> your village/ward secretariat or the Aarogyamitra at a network hospital
        </div>
''',
    faqs=[
        ("How much cover does NTR Vaidya Seva give?", "Up to ₹25 lakh per family per year for covered treatments at network hospitals, cashless."),
        ("Is NTR Vaidya Seva the same as Aarogyasri?", "Yes. Dr YSR Aarogyasri was renamed Dr NTR Vaidya Seva in 2024."),
        ("Has the AP universal health policy started?", "It was approved in September 2025 with a planned start of 1 April 2026, but as of 24 October 2026 we could not find official confirmation that the new insurance system has started."),
        ("Who is eligible for NTR Vaidya Seva?", "Poor (BPL) families in Andhra Pradesh, generally rice card families with a health card."),
        ("What should I do if a hospital asks for money?", "For covered procedures treatment is free. Call 104 or complain to the NTR Vaidya Seva Trust."),
    ],
    sources=[
        ("Dr NTR Vaidya Seva Trust (official)", "https://drntrvaidyaseva.ap.gov.in"),
        ("The Hans India: Cabinet okays universal health policy (5 Sep 2025)", "https://www.thehansindia.com/andhra-pradesh/cabinet-okays-universal-health-policy-to-provide-free-treatment-1003520"),
        ("Business Standard: Andhra cabinet clears universal health policy up to ₹25 lakh (Sep 2025)", "https://www.business-standard.com/india-news/andhra-cabinet-clears-universal-health-policy-offering-cover-up-to-25-lakh-125090401659_1.html"),
        ("The News Minute: Aarogyasri cover raised to ₹25 lakh (Dec 2023)", "https://www.thenewsminute.com/andhra-pradesh/andhra-govt-enhances-insurance-coverage-under-aarogyasri-scheme-to-rs-25-lakh"),
        ("The Hans India: Specialty hospitals to suspend NTR Vaidya Seva over dues", "https://www.thehansindia.com/andhra-pradesh/specialty-hospitals-to-suspend-ntr-vaidya-seva-from-oct-10-1009583"),
    ]))

# ---- AP: Aadabidda Nidhi (promised, not started)
s = BY_SLUG["ap-aadabidda-nidhi"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Aadabidda Nidhi is the ₹1,500 a month for women aged 18 and above that was promised in the 2024 Super Six. As of October 2026 it has not started: there is no government order, no application and no payment.",
    description="Aadabidda Nidhi (Andhra Pradesh) status: ₹1,500 a month promised for women 18+, not started as of October 2026, what the government said, and how to avoid fake registration sites.",
    facts=[("Promised", "₹1,500 / month"), ("For", "Women aged 18+"), ("Status (Oct 2026)", "Not started"), ("Applications", "None open")],
    body='''
        <div class="note"><strong>Status: not started (24 October 2026).</strong> There is no government order, no official application and no payment for Aadabidda Nidhi yet. Any website or person "registering" you for it is not official.</div>

        <h2>What was promised?</h2>
        <p>In the 2024 election manifesto (Super Six), the TDP-led alliance promised <strong>₹1,500 per month</strong> to every woman aged <strong>18 and above</strong> in Andhra Pradesh, under the name Aadabidda Nidhi.</p>

        <h2>What has happened so far</h2>
        <ul>
          <li>On <strong>25 February 2026</strong>, Minister Kondapalli Srinivas told the Legislative Council that the scheme is <strong>under the government's consideration</strong>. No start date was given.</li>
          <li>The <strong>2026-27 state budget</strong> (February 2026) made no announcement for Aadabidda Nidhi, while increasing funds for other Super Six schemes like Thalliki Vandanam, Annadata Sukhibhava, Stree Shakti and NTR Bharosa pensions.</li>
          <li>Opposition parties have demanded its implementation. We will update this page if the government issues an order.</li>
        </ul>

        <h2>Help for women that is running now</h2>
        <ul>
          <li><a href="/schemes/ap-stree-shakti/">Stree Shakti</a>: free APSRTC bus travel for women.</li>
          <li><a href="/schemes/ap-deepam-2/">Deepam-2</a>: three free gas cylinders a year.</li>
          <li><a href="/schemes/ap-thalliki-vandanam/">Thalliki Vandanam</a>: ₹13,000 per school child to the mother.</li>
          <li><a href="/schemes/ap-ntr-bharosa-pension/">NTR Bharosa pension</a> for widows and single women.</li>
          <li><a href="/schemes/lakhpati-didi/">Lakhpati Didi</a> loans and training for SHG women.</li>
        </ul>
        <div class="note">Never share your Aadhaar, bank details or OTP on sites that claim to register you for Aadabidda Nidhi. When the scheme starts, it will be announced by the government and handled through your village/ward secretariat.</div>
''',
    faqs=[
        ("Has Aadabidda Nidhi started in Andhra Pradesh?", "No. As of 24 October 2026 there is no government order, application or payment. In February 2026 the minister said the scheme is under consideration."),
        ("How much is Aadabidda Nidhi?", "₹1,500 per month was promised for women aged 18 and above in the 2024 Super Six manifesto."),
        ("Where can I apply for Aadabidda Nidhi?", "Nowhere yet. There is no official application. Don't trust websites asking you to register or pay."),
        ("Was Aadabidda Nidhi in the 2026-27 budget?", "No announcement was made for it in the February 2026 budget."),
    ],
    sources=[
        ("Andhra Jyothy: Minister's reply on Aadabidda Nidhi in the Legislative Council (26 Feb 2026)", "https://www.andhrajyothy.com/2026/andhra-pradesh/minister-kondapalli-srinivas-clarifies-on-aadabidda-nidhi-scheme-in-legislative-council-1498461.html"),
        ("Oneindia Telugu: Pending promises not in the 2026-27 budget (14 Feb 2026)", "https://telugu.oneindia.com/news/andhra-pradesh/ap-govt-no-mention-over-pending-assurances-for-women-youth-in-budget-2026-27-details-here-472977.html"),
        ("Deccan Herald: NDA manifesto promises, Super Six (2024)", "https://www.deccanherald.com/amp/story/elections%2Fandhra-pradesh%2Fandhra-assembly-elections-2024-nda-manifestopromises-super-six-3001476"),
    ]))

# ---- AP: Nirudyoga Bhruthi (promised, not started)
s = BY_SLUG["ap-nirudyoga-bhruthi"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Nirudyoga Bhruthi is the ₹3,000 a month unemployment allowance for jobless youth that was promised in the 2024 Super Six. As of October 2026 it has not started: there is no government order, no application and no payment.",
    description="Nirudyoga Bhruthi (AP unemployment allowance) status: ₹3,000 a month promised for unemployed youth, not started as of October 2026, and job and skill schemes you can use now.",
    facts=[("Promised", "₹3,000 / month"), ("For", "Unemployed youth"), ("Status (Oct 2026)", "Not started"), ("Applications", "None open")],
    body='''
        <div class="note"><strong>Status: not started (24 October 2026).</strong> There is no government order, official website or application for Nirudyoga Bhruthi yet. Sites asking you to "apply now" are not official.</div>

        <h2>What was promised?</h2>
        <p>In the 2024 Super Six manifesto, the TDP-led alliance promised an unemployment allowance (Nirudyoga Bhruthi) of <strong>₹3,000 per month</strong> to unemployed youth until they find a job.</p>

        <h2>What has happened so far</h2>
        <ul>
          <li>The <strong>2026-27 state budget</strong> (February 2026) gave no clarity on Nirudyoga Bhruthi.</li>
          <li>No eligibility rules (age, education, income) have been officially announced. Numbers you see on other websites are guesses.</li>
          <li>We will update this page if the government issues an order.</li>
        </ul>

        <h2>What you can use now</h2>
        <ul>
          <li><a href="/schemes/pm-internship-scheme/">PM Internship Scheme</a>: at least ₹9,000 a month for ages 18–25.</li>
          <li><a href="/schemes/pm-kaushal-vikas-yojana/">PMKVY</a>: free skill training with a certificate.</li>
          <li><a href="/schemes/pm-viksit-bharat-rozgar-yojana/">PM Viksit Bharat Rozgar Yojana</a>: up to ₹15,000 for your first job with PF.</li>
          <li><a href="/schemes/agnipath-agniveer/">Agniveer</a> and <a href="/schemes/pm-mudra-yojana/">Mudra loans</a> to start your own work.</li>
        </ul>
        <div class="note">Never pay or share your Aadhaar, bank details or OTP with anyone offering to register you for Nirudyoga Bhruthi.</div>
''',
    faqs=[
        ("Has Nirudyoga Bhruthi started in AP?", "No. As of 24 October 2026 there is no government order, official website, application or payment."),
        ("How much is the AP unemployment allowance?", "₹3,000 per month was promised in the 2024 Super Six manifesto. The rules have not been announced."),
        ("What is the age limit for Nirudyoga Bhruthi?", "No official rules have been announced yet. Age limits shown on other websites are not official."),
        ("What can unemployed youth use now?", "PM Internship Scheme, free PMKVY training, PM Viksit Bharat Rozgar Yojana for first jobs, Agniveer recruitment and Mudra loans."),
    ],
    sources=[
        ("Oneindia Telugu: Pending promises not in the 2026-27 budget (14 Feb 2026)", "https://telugu.oneindia.com/news/andhra-pradesh/ap-govt-no-mention-over-pending-assurances-for-women-youth-in-budget-2026-27-details-here-472977.html"),
        ("Deccan Herald: NDA manifesto promises, Super Six (2024)", "https://www.deccanherald.com/amp/story/elections%2Fandhra-pradesh%2Fandhra-assembly-elections-2024-nda-manifestopromises-super-six-3001476"),
    ]))

# ---------------------------------------------------------------- batch E: Ujjwala, Surya Ghar, Kisan Credit Card (added 18 Oct 2026)

# ---- PM Ujjwala Yojana
s = BY_SLUG["pm-ujjwala-yojana"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM Ujjwala Yojana gives women from poor families a free LPG gas connection, with the first refill and a stove free under Ujjwala 2.0. Ujjwala customers also get a ₹300 subsidy per cylinder, but since June 2026 only on 4 refills a year.",
    description="PM Ujjwala Yojana explained: free LPG connection for poor women, ₹300 subsidy now on 4 refills a year (June 2026), who is eligible, documents and how to apply on pmuy.gov.in.",
    facts=[("Connection", "Free (deposit-free)"), ("Subsidy", "₹300 / cylinder"), ("Subsidised refills", "4 a year (from June 2026)"), ("For", "Adult women, poor families")],
    body='''
        <h2>What is PM Ujjwala Yojana?</h2>
        <p>Pradhan Mantri Ujjwala Yojana (PMUY), run by the Ministry of Petroleum and Natural Gas since 2016, gives deposit-free LPG connections in the name of women from poor households, so families can cook with clean gas instead of wood or coal. Under <strong>Ujjwala 2.0</strong>, the first refill and a gas stove are also given free.</p>

        <h2>Latest update: subsidy now on 4 refills a year</h2>
        <ul>
          <li>Ujjwala customers get a subsidy of <strong>₹300 per 14.2 kg cylinder</strong>, credited to the bank account.</li>
          <li>In <strong>June 2026</strong> the government cut the number of subsidised refills from <strong>9 to 4 a year</strong>, citing high global LPG prices. That means up to <strong>₹1,200 a year</strong> per household. Refills after the fourth are at the normal price.</li>
          <li>In AP and Telangana you may also get state help: <a href="/schemes/ap-deepam-2/">Deepam-2</a> (three free cylinders a year in AP) and the ₹500 cylinder under <a href="/schemes/ts-mahalakshmi/">Mahalakshmi</a> (Telangana).</li>
        </ul>

        <h2>Who is eligible?</h2>
        <ul>
          <li>A woman aged <strong>18 or above</strong> from a poor household.</li>
          <li><strong>No LPG connection</strong> in the same household already.</li>
          <li>The household should fall in a listed category, such as SC/ST households, PMAY-Gramin beneficiaries, Antyodaya (AAY) card holders, forest dwellers, most backward classes, tea and ex-tea garden tribes, island and river-island residents, or a poor family that gives a self-declaration (deprivation declaration) as per the scheme.</li>
          <li>Migrant families can apply with a self-declaration of address.</li>
        </ul>

        <h2>Documents needed</h2>
        <ul>
          <li>Aadhaar of the applicant woman (and of adult family members as asked)</li>
          <li>Ration card or other document showing family members</li>
          <li>Bank account details (Aadhaar-seeded) for the subsidy</li>
          <li>Address proof (or self-declaration for migrants)</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Apply online at <a href="https://www.pmuy.gov.in" target="_blank" rel="noopener">pmuy.gov.in</a> by choosing your oil company (Indane, Bharat Gas or HP Gas) and distributor, or visit your nearest LPG distributor.</li>
          <li>Submit the KYC form with your documents. The distributor checks your details.</li>
          <li>After approval you get the connection, cylinder and stove. Do your <strong>Aadhaar eKYC</strong> with the distributor when asked, so the ₹300 subsidy keeps coming.</li>
        </ol>
        <div class="note">The Ujjwala connection is free. Don't pay agents for a "free gas connection." Pay only the official price for refills at your distributor.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://www.pmuy.gov.in" target="_blank" rel="noopener">pmuy.gov.in</a> · <strong>LPG helpline:</strong> 1906 (emergency) / your distributor
        </div>
''',
    faqs=[
        ("How many Ujjwala cylinders get the ₹300 subsidy now?", "Since June 2026, only the first 4 refills in a year get the ₹300 subsidy, up to ₹1,200 a year. Earlier it was 9."),
        ("Is the Ujjwala gas connection free?", "Yes. The connection is deposit-free, and under Ujjwala 2.0 the first refill and a stove are also free."),
        ("Who can get an Ujjwala connection?", "A woman aged 18+ from a poor household that has no LPG connection, in one of the listed categories or with a deprivation self-declaration."),
        ("How do I apply for PM Ujjwala Yojana?", "Online on pmuy.gov.in or at your nearest Indane, Bharat Gas or HP Gas distributor with Aadhaar, ration card and bank details."),
        ("Can I get Ujjwala and Deepam-2 together in AP?", "Deepam-2 is a separate AP scheme for rice card families. Ask your distributor how the two apply to your connection."),
    ],
    sources=[
        ("PM Ujjwala Yojana official portal", "https://www.pmuy.gov.in"),
        ("ThePrint: Govt cuts subsidised LPG cylinders to Ujjwala beneficiaries to 4 (Jun 2026)", "https://theprint.in/economy/govt-cuts-subsidised-lpg-cylinders-to-ujjwala-beneficiaries-to-4/2954319/"),
        ("The Wire: Subsidised Ujjwala refills cut from nine to four (Jun 2026)", "https://m.thewire.in/article/energy/union-govt-cuts-subsidised-lpg-refills-under-ujjwala-scheme-from-nine-to-four"),
        ("PMIndia: Cabinet approves ₹300 targeted subsidy for Ujjwala, 2025-26", "https://www.pmindia.gov.in/en/news_updates/cabinet-approves-continuation-of-targeted-subsidy-for-pradhan-mantri-ujjwala-yojana-consumers-for-2025-26-at-rs-12000-crore/"),
    ]))

# ---- PM Surya Ghar Muft Bijli Yojana
s = BY_SLUG["pm-surya-ghar"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM Surya Ghar Muft Bijli Yojana helps families put solar panels on their own roof. The Central Government gives a subsidy of up to ₹78,000, so a home can get up to 300 units of electricity a month from the sun and cut its power bill.",
    description="PM Surya Ghar Muft Bijli Yojana explained: rooftop solar subsidy ₹30,000 per kW up to ₹78,000, up to 300 free units, who is eligible, loans, how to apply on pmsuryaghar.gov.in.",
    facts=[("Subsidy", "Up to ₹78,000"), ("Per kW", "₹30,000 (1st & 2nd kW)"), ("Free power", "Up to 300 units / month"), ("Runs till", "March 2027")],
    body='''
        <h2>What is PM Surya Ghar?</h2>
        <p>The Union Cabinet approved PM Surya Ghar: Muft Bijli Yojana on <strong>29 February 2024</strong> with ₹75,021 crore, to put rooftop solar on <strong>1 crore homes</strong> by <strong>March 2027</strong>. It is run by the Ministry of New and Renewable Energy (MNRE) with your electricity distribution company (DISCOM). By July 2026 more than <strong>50 lakh</strong> homes had installed rooftop solar under it.</p>

        <h2>How much subsidy?</h2>
        <div class="table-wrap">
        <table class="simple">
          <tr><th>System size</th><th>Central subsidy</th></tr>
          <tr><td>1 kW</td><td>₹30,000</td></tr>
          <tr><td>2 kW</td><td>₹60,000</td></tr>
          <tr><td>3 kW or more</td><td>₹78,000 (maximum)</td></tr>
        </table>
        </div>
        <p>That is ₹30,000 per kW for the first 2 kW and ₹18,000 for the third kW. Housing societies / RWAs get ₹18,000 per kW for common facilities. Some states add their own top-up. A 1–2 kW system usually suits homes using up to 150 units a month; 2–3 kW suits 150–300 units.</p>

        <h2>Who is eligible?</h2>
        <ul>
          <li>An Indian household that <strong>owns a house</strong> with a roof suitable for solar panels.</li>
          <li>A valid <strong>electricity connection</strong> in the household's name.</li>
          <li>The household should not have taken any other subsidy for solar panels.</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Register on <a href="https://pmsuryaghar.gov.in" target="_blank" rel="noopener">pmsuryaghar.gov.in</a> (or the PM Surya Ghar app) with your state, DISCOM, electricity consumer number and mobile number.</li>
          <li>Apply for rooftop solar and get feasibility approval from your DISCOM.</li>
          <li>Get the system installed by a <strong>registered vendor</strong> listed on the portal.</li>
          <li>Apply for net metering. After the DISCOM inspects and commissions it, submit your bank details and the commissioning report on the portal.</li>
          <li>The subsidy is credited to your bank account.</li>
        </ol>
        <p><strong>Loans:</strong> collateral-free loans at low interest (around 7%) are available from public sector banks for systems up to 3 kW. Apply through the portal or your bank.</p>
        <div class="note">Applying is free. Use only vendors registered on the portal, and don't pay anyone who promises "free solar" in exchange for your electricity bill or Aadhaar details.</div>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://pmsuryaghar.gov.in" target="_blank" rel="noopener">pmsuryaghar.gov.in</a> · <strong>Helpline:</strong> 15555<br>
          <strong>Help:</strong> your DISCOM (APSPDCL, APEPDCL, APCPDCL in AP; TGSPDCL, TGNPDCL in Telangana)
        </div>
''',
    faqs=[
        ("How much subsidy does PM Surya Ghar give?", "₹30,000 for 1 kW, ₹60,000 for 2 kW and ₹78,000 (maximum) for 3 kW or more."),
        ("Is electricity really free under PM Surya Ghar?", "The rooftop system can produce up to 300 units a month for a typical home, which can cut your bill to near zero depending on your use."),
        ("Who can apply for PM Surya Ghar?", "Households that own a house with a suitable roof and a valid electricity connection, and haven't taken another solar subsidy."),
        ("Can I get a loan for rooftop solar?", "Yes. Public sector banks give collateral-free loans at low interest for systems up to 3 kW."),
        ("Till when is PM Surya Ghar open?", "The scheme runs till FY 2026-27, that is March 2027."),
    ],
    sources=[
        ("PM Surya Ghar official portal (MNRE)", "https://pmsuryaghar.gov.in"),
        ("PIB: PM Surya Ghar, India's solar revolution", "https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2111106&reg=48&lang=2"),
        ("SolarQuarter: PM Surya Ghar crosses 50 lakh installations (Aug 2026)", "https://solarquarter.com/2026/08/07/pm-surya-ghar-scheme-crosses-50-lakh-rooftop-solar-installations-adds-record-5-06-lakh-homes-in-july-2026/"),
    ]))

# ---- Kisan Credit Card
s = BY_SLUG["kisan-credit-card"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="The Kisan Credit Card (KCC) gives farmers, fish farmers and livestock farmers a crop loan from the bank at low interest: 7% a year, which comes down to 4% if you repay on time. Loans up to ₹2 lakh need no collateral.",
    description="Kisan Credit Card explained: crop loans at 7% interest, 4% on prompt repayment, ₹2 lakh without collateral, ₹5 lakh limit announced, KCC for fisheries and animal husbandry, how to apply.",
    facts=[("Interest", "7% (4% if repaid on time)"), ("No collateral", "Up to ₹2 lakh"), ("Subsidised limit", "₹3 lakh (₹5 lakh announced)"), ("Card valid", "5 years")],
    body='''
        <h2>What is the Kisan Credit Card?</h2>
        <p>The KCC is a credit card and loan account from banks for farmers' short-term needs: seeds, fertiliser, pesticides, labour and post-harvest costs, plus some household needs. Since 2018-19 it also covers <strong>animal husbandry</strong> (dairy, poultry, goats) and <strong>fisheries</strong>. You get a RuPay card and can withdraw as needed up to your limit.</p>

        <h2>Interest and limits</h2>
        <ul>
          <li>Under the government's <strong>Modified Interest Subvention Scheme (MISS)</strong>, short-term loans up to <strong>₹3 lakh</strong> are given at <strong>7% interest</strong>.</li>
          <li>If you repay on time, you get a <strong>3% prompt repayment incentive</strong>, so the effective interest is <strong>4%</strong>.</li>
          <li>For animal husbandry and fisheries, the subsidised interest applies up to ₹2 lakh.</li>
          <li>The <strong>Union Budget 2025-26</strong> announced raising the MISS limit from ₹3 lakh to <strong>₹5 lakh</strong>. Ask your bank how much of your loan currently gets the subsidised rate.</li>
          <li>From 1 January 2025, banks can give farm loans up to <strong>₹2 lakh without collateral</strong> (no land mortgage or guarantor).</li>
        </ul>

        <h2>Who can get a KCC?</h2>
        <ul>
          <li>Farmers who own land, and also <strong>tenant farmers, oral lessees and sharecroppers</strong>.</li>
          <li>Self-help groups and joint liability groups of farmers.</li>
          <li>Fish farmers, fishermen and livestock / poultry farmers.</li>
          <li><a href="/schemes/pm-kisan/">PM-KISAN</a> beneficiaries can get a KCC more easily, as banks hold special KCC drives for them.</li>
        </ul>

        <h2>Documents usually needed</h2>
        <ul>
          <li>KCC application form (from the bank or PM-KISAN portal)</li>
          <li>Aadhaar and a photo</li>
          <li>Land records (pattadar passbook / 1-B / Adangal) or tenancy agreement / CCRC (AP) for tenants</li>
          <li>Crop details, or details of animals / fish ponds for allied activities</li>
        </ul>

        <h2>How to apply</h2>
        <ol>
          <li>Visit your bank branch (public, private, regional rural or cooperative bank), or download the KCC form from the <a href="https://pmkisan.gov.in" target="_blank" rel="noopener">PM-KISAN portal</a>.</li>
          <li>Submit the form with your documents. Banks are expected to decide within about 14 days.</li>
          <li>The bank fixes your limit based on your crops and land, and gives you a RuPay KCC. The card is valid for 5 years and is reviewed every year.</li>
          <li>Repay on or before the due date to get the 4% rate and keep your limit active.</li>
        </ol>
        <p>Crops financed through a KCC loan are covered under <a href="/schemes/pm-fasal-bima-yojana/">PM Fasal Bima Yojana</a> where the state runs it, unless you opt out.</p>
        <div class="note">There are no processing fees for KCC loans up to ₹3 lakh at most banks. Don't pay agents to "get your KCC sanctioned."</div>

        <div class="official">
          <strong>Apply at:</strong> your bank branch · KCC form on <a href="https://pmkisan.gov.in" target="_blank" rel="noopener">pmkisan.gov.in</a><br>
          <strong>Help:</strong> Rythu Seva Kendram (AP) or Agriculture Extension Officer (Telangana)
        </div>
''',
    faqs=[
        ("What is the Kisan Credit Card interest rate?", "7% a year on loans up to ₹3 lakh, reduced to an effective 4% if you repay on time."),
        ("How much KCC loan can I get without collateral?", "Up to ₹2 lakh from 1 January 2025."),
        ("Has the KCC limit been raised to ₹5 lakh?", "The Union Budget 2025-26 announced raising the subsidised-interest limit from ₹3 lakh to ₹5 lakh. Ask your bank how much of your loan gets the 7% / 4% rate now."),
        ("Can tenant farmers get a Kisan Credit Card?", "Yes. Tenant farmers, oral lessees and sharecroppers are eligible."),
        ("Is KCC available for dairy and fisheries?", "Yes. Since 2018-19, KCC also covers animal husbandry and fisheries, with subsidised interest up to ₹2 lakh."),
    ],
    sources=[
        ("PIB: Cabinet approves continuation of MISS for 2025-26 (28 May 2025)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2131988"),
        ("The Tribune: KCC interest subvention limit to be raised to ₹5 lakh (Budget 2025-26)", "https://www.tribuneindia.com/news/business/kisan-credit-card-interest-subvention-scheme-limit-to-be-raised-to-rs-5-lakh-sitharaman"),
        ("PM-KISAN portal: KCC form", "https://pmkisan.gov.in"),
    ]))

# ---- Batch F (added 24 Oct 2026): PM Vidyalaxmi, PM-KUSUM, TS Indiramma Atmiya Bharosa
s = BY_SLUG["pm-vidyalaxmi"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM Vidyalaxmi helps students who get admission in India's top colleges take an education loan with no collateral and no guarantor. If your family earns up to ₹8 lakh a year, the government also pays 3% of the interest on loans up to ₹10 lakh while you study.",
    description="PM Vidyalaxmi education loan explained: collateral-free, guarantor-free loans for top NIRF colleges, 75% government guarantee up to ₹7.5 lakh, 3% interest help for family income up to ₹8 lakh, how to apply.",
    facts=[("Loan", "No collateral, no guarantor"), ("Interest help", "3% on up to ₹10 lakh"), ("Income limit", "₹8 lakh / year (for 3%)"), ("Colleges", "Top NIRF institutions")],
    body='''
        <h2>What is PM Vidyalaxmi?</h2>
        <p>PM Vidyalaxmi is a central scheme approved by the Union Cabinet on <strong>6 November 2024</strong>. It makes banks give education loans to students who get a seat in a <strong>quality higher education institution (QHEI)</strong>, covering the <strong>full tuition fee and other course costs</strong>, without asking for property or a guarantor.</p>

        <h2>Benefits</h2>
        <ul>
          <li><strong>Collateral-free, guarantor-free loan</strong> from banks and financial institutions for the full course cost.</li>
          <li>For loans up to <strong>₹7.5 lakh</strong>, the Government of India gives the bank a <strong>75% credit guarantee</strong>. This makes banks more willing to lend.</li>
          <li>If your <strong>family income is up to ₹8 lakh a year</strong> and you don't get any other government scholarship or interest scheme, the government pays <strong>3% interest subvention</strong> on loans up to <strong>₹10 lakh</strong> during the moratorium period (course period plus the grace period). This is given to <strong>1 lakh students a year</strong>, with preference for students in government institutions and technical or professional courses.</li>
          <li>Families earning up to <strong>₹4.5 lakh</strong> a year in technical or professional courses already get <strong>full interest</strong> paid during the moratorium under the older CSIS scheme (PM-USP).</li>
        </ul>

        <h2>Which colleges are covered?</h2>
        <ul>
          <li>All government and private institutions ranked in the <strong>top 100 of NIRF</strong> (overall, category or subject rankings).</li>
          <li><strong>State government</strong> institutions ranked <strong>101–200</strong> in NIRF.</li>
          <li>All institutions run by the <strong>central government</strong> (IITs, NITs, IIMs, central universities and others).</li>
        </ul>
        <p>The list started with <strong>860 institutions</strong> and is updated every year with the latest NIRF ranking. Check whether your college is in the list on the PM-Vidyalaxmi portal.</p>

        <h2>How to apply</h2>
        <ol>
          <li>Get admission in an eligible institution.</li>
          <li>Register on the <strong>PM-Vidyalaxmi portal</strong> (<a href="https://www.pmvidyalaxmi.co.in" target="_blank" rel="noopener">pmvidyalaxmi.co.in</a>) and fill one common education loan application.</li>
          <li>Choose up to three banks, upload admission letter, fee details, Aadhaar, PAN and income certificate.</li>
          <li>Apply for the interest subvention on the same portal if your family income is up to ₹8 lakh.</li>
          <li>Track your application on the portal. The interest help is paid through e-vouchers and CBDC (digital rupee) wallets.</li>
        </ol>
        <div class="note">Applying on the portal is free. Don't pay agents or "loan consultants" who promise a sanctioned loan. Banks decide on the loan; the guarantee only makes it easier.</div>
        <p>Also see: <a href="/schemes/central-sector-scholarship/">Central Sector Scholarship</a>, <a href="/schemes/aicte-pragati-scholarship/">Pragati Scholarship for girls</a>, and fee reimbursement in <a href="/schemes/ap-fee-reimbursement/">AP</a> and <a href="/schemes/ts-fee-reimbursement/">Telangana</a>.</p>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://www.pmvidyalaxmi.co.in" target="_blank" rel="noopener">pmvidyalaxmi.co.in</a><br>
          <strong>Run by:</strong> Department of Higher Education, Ministry of Education
        </div>
''',
    faqs=[
        ("Who can get a PM Vidyalaxmi loan?", "Any student who gets admission in an eligible quality institution: NIRF top 100, state government institutions ranked 101–200, and all central government institutions."),
        ("Is any collateral or guarantor needed?", "No. The scheme is for collateral-free, guarantor-free education loans. For loans up to ₹7.5 lakh the government gives banks a 75% guarantee."),
        ("Who gets the 3% interest subvention?", "Students with family income up to ₹8 lakh a year who don't get another government scholarship or interest scheme, on loans up to ₹10 lakh, during the moratorium. It is given to 1 lakh students a year."),
        ("What if my family income is below ₹4.5 lakh?", "Students in technical or professional courses with family income up to ₹4.5 lakh get full interest paid during the moratorium under the CSIS scheme."),
        ("Where do I apply?", "On the PM-Vidyalaxmi portal, pmvidyalaxmi.co.in, with one common form for all banks."),
    ],
    sources=[
        ("PM India: Cabinet approves PM-Vidyalaxmi scheme (6 Nov 2024)", "https://www.pmindia.gov.in/en/news_updates/cabinet-approves-pm-vidyalaxmi-scheme-to-provide-financial-support-to-meritorious-students-so-that-financial-constraints-do-not-prevent-any-youth-of-india-from-pursuing-quality-higher-education/"),
        ("PM-Vidyalaxmi portal", "https://www.pmvidyalaxmi.co.in"),
    ]))

s = BY_SLUG["pm-kusum"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="PM-KUSUM helps farmers replace diesel and electric pumps with solar. The central government pays up to 30% of the cost of a solar pump (50% in hill and North-East states), the state usually adds its own share, and farmers can also earn by setting up small solar plants on unused land.",
    description="PM-KUSUM solar pump scheme explained: up to 30% central subsidy (50% in NE and hill states), standalone solar pumps, solarising grid pumps, solar plants on fallow land, status in 2026, fake website warning, how to apply in AP and Telangana.",
    facts=[("Central subsidy", "Up to 30% (50% in NE / hill states)"), ("Solar plant", "Up to 2 MW on fallow land"), ("Apply through", "State nodal agency"), ("Toll free", "1800-180-3333")],
    body='''
        <h2>What is PM-KUSUM?</h2>
        <p>PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan) is run by the <strong>Ministry of New and Renewable Energy (MNRE)</strong>. It aims to stop diesel use on farms and raise farmers' income through solar power. It is implemented by <strong>departments of each state government</strong>, not directly by the centre.</p>

        <h2>The three parts of the scheme</h2>
        <ul>
          <li><strong>Component A:</strong> farmers, groups of farmers, FPOs, cooperatives and panchayats can set up grid-connected solar power plants of up to <strong>2 MW</strong> on barren or fallow land and <strong>sell the power to the DISCOM</strong> at a tariff fixed by the state regulator.</li>
          <li><strong>Component B:</strong> <strong>standalone (off-grid) solar pumps</strong> for farmers, mainly where there is no grid power or where diesel pumps are used.</li>
          <li><strong>Component C:</strong> <strong>solarising existing grid-connected pumps</strong>, either one pump at a time (IPS) or a whole agricultural feeder (FLS). Extra power can be sold to the DISCOM.</li>
        </ul>

        <h2>How much subsidy?</h2>
        <ul>
          <li>The central government gives <strong>up to 30%</strong> of the cost for standalone solar pumps and pump solarisation, and <strong>up to 50%</strong> in North-East, hill and island states and UTs.</li>
          <li>The <strong>state government usually adds its own subsidy</strong>, and the farmer pays the rest. Part of the farmer's share can often be a bank loan.</li>
          <li>The exact share, pump sizes (HP) and price are fixed by your state. Check the state-wise vendor list and rate card on the PM-KUSUM portal.</li>
        </ul>

        <h2>Status in 2026</h2>
        <div class="note"><strong>Check with your state before you pay anything (24 October 2026).</strong> The scheme's main period ran to 31 March 2026. MNRE has since issued orders extending the time to finish projects that were already sanctioned. A new phase ("PM-KUSUM 2.0") has been reported in the news, but we have not found an official notification of it yet. Whether new solar pumps are being sanctioned in your district depends on your state's remaining target.</div>

        <h2>How to apply</h2>
        <ol>
          <li>Contact your <strong>state nodal agency</strong>: <strong>NREDCAP</strong> in Andhra Pradesh, <strong>TGREDCO</strong> in Telangana, or your district agriculture or horticulture office. Links to state portals are on <a href="https://pmkusum.mnre.gov.in" target="_blank" rel="noopener">pmkusum.mnre.gov.in</a>.</li>
          <li>Apply when the state opens applications. Usually you need Aadhaar, land records (pattadar passbook), bank details and a photo.</li>
          <li>After approval, pay only your share, and only to the state agency or the empanelled vendor named by it.</li>
        </ol>
        <div class="note"><strong>Beware of fake PM-KUSUM websites.</strong> MNRE warns that fake websites and apps ask farmers for "registration fees" and pump money online. Examples it names: kusumyojanaonline.in.net, pmkisankusumyojana.co.in, onlinekusamyojana.org.in and pmkisankusumyojana.com. Don't pay on any such site. Call the MNRE toll-free number <strong>1800-180-3333</strong> if in doubt.</div>
        <p>Also see: <a href="/schemes/pm-surya-ghar/">PM Surya Ghar</a> (rooftop solar for homes), <a href="/schemes/kisan-credit-card/">Kisan Credit Card</a> and <a href="/schemes/pm-kisan/">PM-KISAN</a>.</p>

        <div class="official">
          <strong>Official portal:</strong> <a href="https://pmkusum.mnre.gov.in" target="_blank" rel="noopener">pmkusum.mnre.gov.in</a> · <a href="https://mnre.gov.in" target="_blank" rel="noopener">mnre.gov.in</a><br>
          <strong>Toll free:</strong> 1800-180-3333
        </div>
''',
    faqs=[
        ("How much subsidy is given for a solar pump under PM-KUSUM?", "The centre gives up to 30% of the cost (50% in North-East, hill and island states). The state usually adds its own share and the farmer pays the rest."),
        ("Where do I apply for PM-KUSUM?", "Through your state's nodal agency (NREDCAP in AP, TGREDCO in Telangana) or the district agriculture office. Not on private websites."),
        ("Is PM-KUSUM still open in 2026?", "MNRE has extended the time to complete projects already sanctioned. A new phase has been reported but not officially notified as of 24 October 2026. Ask your state agency whether new pumps are being sanctioned."),
        ("Can I earn money from PM-KUSUM?", "Yes. Under Component A you can set up a solar plant of up to 2 MW on barren land and sell power to the DISCOM, and under Component C you can sell extra power from a solarised pump."),
        ("A website is asking for a PM-KUSUM registration fee. Is it real?", "No. MNRE has warned about fake PM-KUSUM websites. Don't pay; call 1800-180-3333."),
    ],
    sources=[
        ("PM-KUSUM national portal (MNRE): scheme details, subsidy, fake website warning", "https://pmkusum.mnre.gov.in"),
        ("Ministry of New and Renewable Energy", "https://mnre.gov.in"),
    ]))

s = BY_SLUG["ts-indiramma-atmiya-bharosa"]
write(f"schemes/{s['slug']}/index.html", article(s,
    lede="Indiramma Atmiya Bharosa is Telangana's scheme to give ₹12,000 a year to landless farm labour families. It started on 26 January 2025, but only part of the first ₹6,000 instalment was paid before it stopped, and we have not found any confirmed payment since.",
    description="Indiramma Atmiya Bharosa (Telangana) explained: ₹12,000 a year in two instalments for landless farm labour families with an MGNREGA job card, who is eligible, what was paid in 2025, and its status in December 2026.",
    facts=[("Amount", "₹12,000 / year (2 × ₹6,000)"), ("For", "Landless farm labour families"), ("Paid so far", "Part of 1st instalment (2025)"), ("Status (Dec 2026)", "No confirmed payment since")],
    body='''
        <div class="note"><strong>Status: stalled (28 December 2026).</strong> Only part of the first instalment was paid in January–February 2025. We have not found any official order or report of further payments since then. On 23 December 2026, Minister Seethakka told the Assembly that the State Cabinet will discuss the scheme and finalise how it will be implemented; no date was given (news reports). We will update this page when the government releases money.</div>

        <h2>What is the scheme?</h2>
        <p>Indiramma Atmiya Bharosa gives <strong>₹12,000 a year</strong> to landless agricultural labour families in Telangana, in <strong>two instalments of ₹6,000</strong>, paid by DBT to the bank account of the head of the family. It was launched on <strong>26 January 2025</strong>, along with Rythu Bharosa, Indiramma Indlu and new ration cards. The Panchayat Raj and Rural Development department runs it.</p>

        <h2>Who is eligible?</h2>
        <ul>
          <li>Families with <strong>no agricultural land</strong>. If any family member holds agricultural patta land, the family is not eligible.</li>
          <li>The family must have an <strong>MGNREGA job card</strong> and must have done <strong>at least 20 days of work</strong> under MGNREGA in <strong>2023-24</strong>.</li>
          <li>The family is the unit, identified through Aadhaar and the ration card.</li>
        </ul>

        <h2>What has been paid</h2>
        <ul>
          <li>On <strong>26 January 2025</strong>, the first ₹6,000 was paid to families in one village per mandal.</li>
          <li>Payments then stopped because of the MLC election code. On <strong>26 February 2025</strong>, ₹39.98 crore more was paid to labourers in the erstwhile Ranga Reddy and Mahabubnagar districts, where the code was not in force.</li>
          <li>News reports put the total at about <strong>83,420 families and ₹50.88 crore</strong> by the end of February 2025.</li>
          <li>We have not found any official report of payments to the remaining families, or of a second instalment, as of 28 December 2026.</li>
        </ul>

        <h2>What you can do</h2>
        <ul>
          <li>Make sure your <strong>Aadhaar, job card and bank account</strong> details match and are linked; mismatches kept many families out in 2025.</li>
          <li>Ask at your <strong>gram panchayat</strong> or <strong>MPDO office</strong> whether your name is on the beneficiary list.</li>
          <li>Register on <a href="/schemes/e-shram-card/">e-Shram</a> and see <a href="/schemes/pm-shram-yogi-maandhan/">PM Shram Yogi Maandhan</a> for a pension.</li>
        </ul>
        <div class="note">There is no online application or fee for this scheme. Don't share your Aadhaar, bank details or OTP with anyone who offers to "add your name" for money.</div>
''',
    faqs=[
        ("How much is Indiramma Atmiya Bharosa?", "₹12,000 a year, paid in two instalments of ₹6,000 to the head of the family."),
        ("Who is eligible for Indiramma Atmiya Bharosa?", "Landless agricultural labour families with an MGNREGA job card who did at least 20 days of MGNREGA work in 2023-24. Families with any agricultural land are not eligible."),
        ("Has the money been paid?", "Partly. About 83,420 families got the first ₹6,000 in January–February 2025. As of 28 December 2026 we have found no confirmed payment since then."),
        ("How do I apply?", "There is no online application. Beneficiaries were identified from MGNREGA records and gram sabhas. Ask your gram panchayat or MPDO office."),
    ],
    sources=[
        ("The Hindu (via KhanList): Govt to soon finalise modalities for Indiramma Atmiya Bharosa (23 Dec 2026)", "https://khanlist.com/story/govt-to-soon-finalise-modalities-for-indiramma-atmiya-3da959d4"),
        ("IND Today: Telangana Assembly debate over Atmiya Bharosa (23 Dec 2026)", "https://indtoday.com/telangana-assembly-debate-over-atmiya-bharosa/"),
        ("V6 Velugu: Indiramma Atmiya Bharosa guidelines, two instalments (14 Jan 2025)", "https://www.v6velugu.com/telangana-govt-unveils-indiramma-atmiya-bharosa-schemes-for-farmers"),
        ("Andhra Jyothy: ₹39.98 crore released for Atmiya Bharosa (27 Feb 2025)", "https://www.andhrajyothy.com/2025/telangana/tg-govt-releases-3998-crore-for-indiramma-atmeya-bharosa-scheme-1375744.html"),
        ("Deccan Chronicle: Telangana releases Atmiya Bharosa funds", "https://deccanchronicle.com/southern-states/telangana/telangana-releases-rs39-crore-atmiya-bharosa-funds-1863687"),
    ]))

# ---- Collection: For boys & men
write("schemes/for-men/index.html",
    head(page_title("Government Schemes for Men: Scholarships, Jobs, Loans"),
         "Government schemes useful for boys and men: college scholarships, first-job incentive, internships, Agniveer, e-Shram, pension for workers, street vendor loans, artisan support, and AP driver support.",
         "/schemes/for-men/", alternates={"en": "/schemes/for-men/", "te": "/te/schemes/for-men/"},
         image=og_card("for-men", "Schemes for boys & men", "👨", "Collection",
                       [("Studies", "Scholarships, skills"), ("Work", "First job, e-Shram, pension"), ("Business", "Vendor & artisan loans")], foot="Simple guides · Central, AP & Telangana"))
    + nav("schemes") + f"""
    <p class="crumbs"><a href="/">Home</a> › <a href="/schemes/">Schemes</a> › For boys &amp; men</p>
    <header class="page-head">
      <h1>Schemes for boys &amp; men</h1>
      <p>Most government schemes are open to everyone. This page brings together the ones most useful for boys and men at each stage of life: studies, first job, work, business and family.</p>
      <p class="lang-switch"><a href="/te/schemes/for-men/" lang="te">తెలుగులో చదవండి</a></p>{share_bar("/schemes/for-men/", "Government schemes for boys and men: college scholarships, first-job reward, workers' pension, vendor loans and more.")}
    </header>
    <a class="cta" href="/tools/scheme-eligibility-checker/"><div><strong>Find what fits you</strong><br><span class="muted" style="font-size:0.9rem">Answer a few questions in our eligibility checker.</span></div></a>
""" + coll_group("Studies & skills", "Scholarships and free training for students and young people.",
        COLL["for-men"][0])
    + coll_group("First job & career", "Paid internships, first-job rewards and defence careers.",
        COLL["for-men"][1])
    + coll_group("Workers & labourers", "Registration, pension and insurance for daily-wage and unorganised workers.",
        COLL["for-men"][2])
    + coll_group("Own business, trades & drivers", "Loans and support for vendors, artisans, weavers, fishermen, drivers and small business owners.",
        COLL["for-men"][3])
    + coll_group("Farmers", "Income support and crop insurance for farmer families.",
        COLL["for-men"][4])
    + coll_group("Health & family", "Free treatment and savings for your family.",
        COLL["for-men"][5])
    + """    <p style="margin:8px 0 40px">See also: <a href="/schemes/for-youth/">Opportunities for youth</a> · <a href="/schemes/for-women/">Schemes for girls &amp; women</a></p>
""" + FOOTER)

# ---- state hub pages
def state_hub(key, intro, slug):
    items = [x for x in DISPLAY if st(x) == key]
    label = STATES[key]["label"]
    write(f"schemes/{slug}/index.html",
        head(page_title(f"{label} Schemes 2026: Simple Guides"),
             f"Simple guides to {label} government schemes: eligibility, benefits, documents and how to apply. Updated regularly.",
             f"/schemes/{slug}/")
        + nav("schemes") + f"""
    <p class="crumbs"><a href="/">Home</a> › <a href="/schemes/">Schemes</a> › {label}</p>
    <header class="page-head">
      <h1>{label} government schemes</h1>
      <p>{intro}</p>
      <p class="lang-switch"><a href="/te/schemes/" lang="te">తెలుగులో పథకాలు చదవండి</a></p>{share_bar(f"/schemes/{slug}/", f"{label} government schemes explained simply: who can apply, benefits and how to apply.")}
    </header>
    <div class="grid">
{"".join(scheme_card(x) for x in items)}    </div>
    <div class="note" style="margin-top:32px">State schemes change often. Each guide shows when it was last updated. Always confirm details at your village/ward secretariat or on the official portal before applying.</div>
    <p style="margin:24px 0 48px">Looking for central schemes too? <a href="/schemes/?state=central">See all central government schemes</a></p>
""" + FOOTER)

state_hub("ap", "Guides to Andhra Pradesh state schemes for farmers, pensioners, mothers and students, explained in simple language.", "andhra-pradesh")
state_hub("ts", "Guides to Telangana state schemes for farmers, women and families, explained in simple language.", "telangana")

# ---------------------------------------------------------------- tools
# Official APY monthly contribution chart (jansuraksha.gov.in APY.pdf, Annex-1)
# entry age: [[monthly, quarterly, half-yearly] for ₹1000, ₹2000, ₹3000, ₹4000, ₹5000]
APY_CHART = {
    18: [[42, 125, 248], [84, 250, 496], [126, 376, 744], [168, 501, 991], [210, 626, 1239]],
    19: [[46, 137, 271], [92, 274, 543], [138, 411, 814], [183, 545, 1080], [228, 679, 1346]],
    20: [[50, 149, 295], [100, 298, 590], [150, 447, 885], [198, 590, 1169], [248, 739, 1464]],
    21: [[54, 161, 319], [108, 322, 637], [162, 483, 956], [215, 641, 1269], [269, 802, 1588]],
    22: [[59, 176, 348], [117, 349, 690], [177, 527, 1045], [234, 697, 1381], [292, 870, 1723]],
    23: [[64, 191, 378], [127, 378, 749], [192, 572, 1133], [254, 757, 1499], [318, 948, 1877]],
    24: [[70, 209, 413], [139, 414, 820], [208, 620, 1228], [277, 826, 1635], [346, 1031, 2042]],
    25: [[76, 226, 449], [151, 450, 891], [226, 674, 1334], [301, 897, 1776], [376, 1121, 2219]],
    26: [[82, 244, 484], [164, 489, 968], [246, 733, 1452], [327, 975, 1930], [409, 1219, 2414]],
    27: [[90, 268, 531], [178, 530, 1050], [268, 799, 1582], [356, 1061, 2101], [446, 1329, 2632]],
    28: [[97, 289, 572], [194, 578, 1145], [292, 870, 1723], [388, 1156, 2290], [485, 1445, 2862]],
    29: [[106, 316, 626], [212, 632, 1251], [318, 948, 1877], [423, 1261, 2496], [529, 1577, 3122]],
    30: [[116, 346, 685], [231, 688, 1363], [347, 1034, 2048], [462, 1377, 2727], [577, 1720, 3405]],
    31: [[126, 376, 744], [252, 751, 1487], [379, 1129, 2237], [504, 1502, 2974], [630, 1878, 3718]],
    32: [[138, 411, 814], [276, 823, 1629], [414, 1234, 2443], [551, 1642, 3252], [689, 2053, 4066]],
    33: [[151, 450, 891], [302, 900, 1782], [453, 1350, 2673], [602, 1794, 3553], [752, 2241, 4438]],
    34: [[165, 492, 974], [330, 983, 1948], [495, 1475, 2921], [659, 1964, 3889], [824, 2456, 4863]],
    35: [[181, 539, 1068], [362, 1079, 2136], [543, 1618, 3205], [722, 2152, 4261], [902, 2688, 5323]],
    36: [[198, 590, 1169], [396, 1180, 2337], [594, 1770, 3506], [792, 2360, 4674], [990, 2950, 5843]],
    37: [[218, 650, 1287], [436, 1299, 2573], [654, 1949, 3860], [870, 2593, 5134], [1087, 3239, 6415]],
    38: [[240, 715, 1416], [480, 1430, 2833], [720, 2146, 4249], [957, 2852, 5648], [1196, 3564, 7058]],
    39: [[264, 787, 1558], [528, 1574, 3116], [792, 2360, 4674], [1054, 3141, 6220], [1318, 3928, 7778]],
    40: [[291, 867, 1717], [582, 1734, 3435], [873, 2602, 5152], [1164, 3469, 6869], [1454, 4333, 8581]],
}

TOOLS = [
    dict(slug="atal-pension-calculator", name="Atal Pension Yojana Calculator", icon="👴",
         summary="Enter your age and see how much you need to pay each month for a ₹1,000 to ₹5,000 pension."),
    dict(slug="sukanya-samriddhi-calculator", name="Sukanya Samriddhi Calculator", icon="👧",
         summary="See how much your daughter's SSY account could grow to by maturity, year by year."),
]

def tool_card(t):
    return f'''        <a class="card" href="/tools/{t["slug"]}/">

          <h3>{t["name"]}</h3>
          <p>{t["summary"]}</p>
          <span class="tag">Calculator</span>
        </a>
'''

# ---------------------------------------------------------------- eligibility checker (English + Telugu)
TOOLS.insert(0, dict(slug="scheme-eligibility-checker", name="Which Schemes Am I Eligible For?", icon="✅",
    summary="Answer a few simple questions and see the central, Andhra Pradesh and Telangana schemes that may suit you."))

CHECKER_TEXT = {
    "en": dict(
        path="/tools/scheme-eligibility-checker/",
        title=page_title("Scheme Eligibility Checker: Which Schemes Can I Get?"),
        desc="Free scheme eligibility checker: answer a few questions to find central, Andhra Pradesh and Telangana government schemes that may suit you, with simple guides.",
        crumbs='<a href="/">Home</a> › <a href="/tools/">Tools</a> › Scheme Eligibility Checker',
        eyebrow="Free tool", h1="Which schemes am I eligible for?",
        lede="Answer a few simple questions to see which government schemes may suit you. It takes less than a minute, and nothing you enter leaves your phone or computer.",
        switch='<a href="/te/tools/scheme-eligibility-checker/" lang="te">తెలుగులో చూడండి</a>',
        q_state="Where do you live?", states=[("ap", "Andhra Pradesh"), ("ts", "Telangana"), ("other", "Another state")],
        q_area="Village or town?", areas=[("rural", "Village (rural)"), ("urban", "Town or city (urban)")],
        q_age="Your age",
        q_gender="You are", genders=[("f", "Woman / girl"), ("m", "Man / boy"), ("t", "Transgender person")],
        q_income="Family income per year", incomes=[("1", "Up to ₹2 lakh"), ("3", "₹2 – 3 lakh"), ("6", "₹3 – 6 lakh"), ("9", "₹6 – 9 lakh"), ("99", "More than ₹9 lakh")],
        q_checks="Tick everything that applies to you",
        checks=[
            ("ration", "Our family has a ration card (white / rice / BPL card)"),
            ("farmland", "Our family owns farm land"),
            ("bank", "I have a bank or post office account"),
            ("incometax", "I or my family pay income tax"),
            ("govtjob", "Someone in the family is a government employee or pensioner"),
            ("pucca", "Our family already owns a pucca (concrete) house"),
            ("lpg", "We have an LPG gas connection"),
            ("daughter", "I have a daughter below 10 years"),
            ("school", "We have children studying in Classes 1–12"),
            ("techstudent", "I am in (or joining) a degree or diploma course like engineering, pharmacy or polytechnic"),
            ("business", "I want a loan to start or grow a small business"),
            ("artisan", "I work in a traditional trade (tailor, carpenter, barber, potter, mason, goldsmith…)"),
            ("nojob", "I am looking for a job or internship"),
            ("college", "I am in (or joining) a college degree course"),
            ("firstjob", "I got my first job with PF (EPFO) after August 2025"),
            ("labourer", "I work as a daily-wage, gig or other unorganised worker"),
            ("vendor", "I am a street vendor"),
            ("driver", "I own and drive an auto, taxi or maxi-cab"),
            ("weaver", "I am a handloom weaver and own a loom"),
            ("fisher", "Our family lives by sea fishing"),
            ("marriage", "A daughter in our family (18+) is getting married or married recently"),
            ("widow", "I am a widow or single woman"),
            ("disabled", "I or a family member have a disability"),
        ],
        button="Show my schemes",
        note="This checker gives a <strong>first idea only</strong>, based on the main rules of each scheme. Every scheme has more detailed conditions, so open each guide and confirm on the official portal, or at your village/ward secretariat, before applying. Kramavriddhi is not a government website and never asks for your Aadhaar, bank details or any fee.",
        none='<strong>No matches from our guides yet.</strong><p>Try changing your answers, or <a href="/schemes/">browse all schemes</a>. We add new guides every week.</p>',
        count_one="scheme may suit you", count_many="schemes may suit you",
        open_each="Open each guide to check the full rules and how to apply.", why="Why:",
        tags={"central": "Central", "ap": "Andhra Pradesh", "ts": "Telangana"},
        W=dict(
            kisan="Your family owns farm land and doesn't pay income tax.",
            jay70="Everyone aged 70 or above gets ₹5 lakh health cover, whatever their income.",
            jayPoor="Families with a BPL / ration card are often covered. Check your name on the official site.",
            ssy="You have a daughter below 10 years.",
            pmayu="You live in a town, don't own a pucca house, and your income is within ₹9 lakh.",
            pmayg="You live in a village and don't own a pucca house.",
            mudra="You want a loan for a small business. Mudra gives up to ₹20 lakh without collateral.",
            apy="You are 18–40 and don't pay income tax, so you can join for a pension after 60.",
            jdy="You don't have a bank account yet. Open a zero-balance account.",
            pmjjby="You are 18–50: ₹2 lakh life cover for ₹436 a year.",
            pmsby="You are 18–70: ₹2 lakh accident cover for ₹20 a year.",
            apAnnadata="AP farmer family: ₹20,000 a year with PM-KISAN.",
            apNtr60="You are 60+ with a rice card.",
            apNtrDis="Your family has a person with disability and a rice card.",
            apNtrWidow="You are a widow or single woman with a rice card.",
            apThalliki="You have school-going children and a rice card: ₹15,000 per child per year.",
            apDeepam="Rice card and LPG connection: three free cylinders a year.",
            apStree="Free travel in APSRTC ordinary and express buses.",
            tsRythu="Telangana farmer: ₹12,000 per acre per year.",
            tsMahaBus="Free TGSRTC bus travel.",
            tsMahaBusGas="Free TGSRTC bus travel, and ₹500 gas cylinders for your family.",
            tsMahaGas="₹500 gas cylinders for white ration card families with LPG.",
            tsIndiramma="White ration card, income under ₹2 lakh and no pucca house: up to ₹5 lakh to build.",
            tsGruha="White ration card families get a zero bill up to 200 units a month.",
            tsAarogya="White ration card families get health cover up to ₹10 lakh a year.",
            tsCheyDis="Persons with disabilities from white ration card families can get a monthly pension.",
            tsCheyWidow="Widows and single women from white ration card families can get a monthly pension.",
            tsCheyOld="Elderly people from white ration card families get a monthly pension (new enrolment for seniors was not open in 2026).",
            pragati="Girls in AICTE degree or diploma courses with family income below ₹8 lakh can get ₹50,000 a year. 2026-27 applications closed on 31 December 2026.",
            lakhpati="Women in rural self-help groups get low-cost loans and training to earn ₹1 lakh+ a year.",
            tsMahilaShakti="Telangana SHG women get interest-free loans up to ₹10 lakh per group.",
            pmis="You are 18–25 and looking for work: paid internships with at least ₹9,000 a month.",
            agnipath="You are 17½–21: join the Army, Navy or Air Force as an Agniveer for four years.",
            pmkvy="Free skill training with a government certificate to help you get a job.",
            vishwakarma="Traditional artisans get paid training, a ₹15,000 toolkit and loans up to ₹3 lakh at 5%.",
            csss="College students in the top 20% of their Class 12 board with family income up to ₹4.5 lakh get ₹12,000–₹20,000 a year. 2026-27 applications closed on 31 December 2026.",
            pmvbry="First-time PF employees get up to ₹15,000. Complete UAN face authentication in the UMANG app.",
            eshram="Free e-Shram card for unorganised workers aged 16–59, linking you to welfare schemes.",
            pmsym="Workers earning up to ₹15,000 a month can get a ₹3,000 pension at 60; the government matches your payment.",
            svanidhi="Street vendors get collateral-free loans of ₹15,000, ₹25,000 and ₹50,000 with a 7% interest subsidy.",
            apAuto="AP auto, taxi and maxi-cab owner-drivers get ₹15,000 a year (2026-27: new applications closed on 24 Dec 2026; e-KYC 1–5 Jan, launch planned 10 Jan 2027, reported).",
            pmfby="Farmers can insure notified crops for a small premium: at most 1.5% for Rabi food and oilseed crops.",
            pmfbyAp="AP Rabi 2026-27 insurance has closed (paddy on 31 December, other crops on 15 December).",
            pmfbyTs="Telangana plans crop insurance from Yasangi 2026-27, but it is not notified yet. Ask your AEO.",
            apNethanna="BPL handloom weaver families who own a loom get ₹25,000 a year.",
            apMatsya="Sea fishermen families get ₹20,000 during the April–June fishing ban.",
            tsKalyana="₹1,00,116 for the marriage of a girl from a poor SC, ST, BC, EBC or minority family (income limit ₹2 lakh; BC/EBC in villages ₹1.5 lakh).",
            apFee="College students from families earning up to ₹2.5 lakh can get full tuition fee and a yearly maintenance grant.",
            tsFee="SC, ST, BC, EBC, minority and disabled college students within the income limits can get tuition fee and maintenance through ePASS.",
            apVaidya="Rice card families get cashless treatment up to ₹25 lakh a year at network hospitals.",
            ujjwala="Women from poor families with no LPG connection can get a free connection and ₹300 subsidy on 4 refills a year.",
            suryaghar="You own a house: get up to ₹78,000 subsidy for rooftop solar and up to 300 units a month.",
            kcc="Farmers, fish farmers and livestock farmers can get crop loans at 7%, or 4% if repaid on time.",
            kusum="You own farm land: a solar pump with up to 30% central subsidy plus the state's share. Apply only through your state agency.",
            vidyalaxmi="You're in or joining college: education loans with no collateral at top institutions, and 3% interest help if family income is up to ₹8 lakh.",
            tsAtmiya="Landless labour families with an MGNREGA job card were promised ₹12,000 a year, but payments have stalled since 2025.",
        ),
    ),
    "te": dict(
        path="/te/tools/scheme-eligibility-checker/",
        title=page_title("నాకు ఏ ప్రభుత్వ పథకాలు వర్తిస్తాయి? ఉచిత చెకర్"),
        desc="ఉచిత పథకాల అర్హత చెకర్: కొన్ని ప్రశ్నలకు సమాధానం ఇచ్చి మీకు వర్తించే కేంద్ర, ఆంధ్రప్రదేశ్, తెలంగాణ ప్రభుత్వ పథకాలు తెలుసుకోండి.",
        crumbs='<a href="/">హోమ్</a> › <a href="/te/schemes/">తెలుగు పథకాలు</a> › అర్హత చెకర్',
        eyebrow="ఉచిత సాధనం", h1="నాకు ఏ పథకాలు వర్తిస్తాయి?",
        lede="కొన్ని సులభమైన ప్రశ్నలకు సమాధానం ఇవ్వండి, మీకు ఏ ప్రభుత్వ పథకాలు సరిపోతాయో చూడండి. ఒక నిమిషం కూడా పట్టదు. మీరు ఇచ్చే సమాచారం మీ ఫోన్ లేదా కంప్యూటర్ దాటి ఎక్కడికీ వెళ్ళదు.",
        switch='<a href="/tools/scheme-eligibility-checker/" lang="en">Use in English</a>',
        q_state="మీరు ఎక్కడ నివసిస్తున్నారు?", states=[("ap", "ఆంధ్రప్రదేశ్"), ("ts", "తెలంగాణ"), ("other", "ఇతర రాష్ట్రం")],
        q_area="గ్రామమా, పట్టణమా?", areas=[("rural", "గ్రామం"), ("urban", "పట్టణం / నగరం")],
        q_age="మీ వయసు",
        q_gender="మీరు", genders=[("f", "మహిళ / బాలిక"), ("m", "పురుషుడు / బాలుడు"), ("t", "ట్రాన్స్‌జెండర్")],
        q_income="కుటుంబ వార్షిక ఆదాయం", incomes=[("1", "₹2 లక్షల వరకు"), ("3", "₹2 – 3 లక్షలు"), ("6", "₹3 – 6 లక్షలు"), ("9", "₹6 – 9 లక్షలు"), ("99", "₹9 లక్షల కంటే ఎక్కువ")],
        q_checks="మీకు వర్తించే వాటన్నింటినీ టిక్ చేయండి",
        checks=[
            ("ration", "మా కుటుంబానికి రేషన్ కార్డు ఉంది (తెల్ల / బియ్యం / BPL కార్డు)"),
            ("farmland", "మా కుటుంబానికి వ్యవసాయ భూమి ఉంది"),
            ("bank", "నాకు బ్యాంకు లేదా పోస్టాఫీసు ఖాతా ఉంది"),
            ("incometax", "నేను లేదా మా కుటుంబం ఆదాయపు పన్ను కడతాం"),
            ("govtjob", "మా కుటుంబంలో ఎవరైనా ప్రభుత్వ ఉద్యోగి లేదా పింఛనుదారు"),
            ("pucca", "మా కుటుంబానికి ఇప్పటికే పక్కా (కాంక్రీటు) ఇల్లు ఉంది"),
            ("lpg", "మాకు ఎల్పీజీ గ్యాస్ కనెక్షన్ ఉంది"),
            ("daughter", "నాకు 10 ఏళ్ళ లోపు కూతురు ఉంది"),
            ("school", "మా పిల్లలు 1–12 తరగతుల్లో చదువుతున్నారు"),
            ("techstudent", "నేను ఇంజినీరింగ్, ఫార్మసీ, పాలిటెక్నిక్ వంటి డిగ్రీ లేదా డిప్లొమా కోర్సులో చదువుతున్నాను (లేదా చేరబోతున్నాను)"),
            ("business", "చిన్న వ్యాపారం ప్రారంభించడానికి లేదా పెంచడానికి నాకు రుణం కావాలి"),
            ("artisan", "నేను సంప్రదాయ వృత్తిలో పనిచేస్తాను (దర్జీ, వడ్రంగి, క్షురకుడు, కుమ్మరి, మేస్త్రీ, స్వర్ణకారుడు…)"),
            ("nojob", "నేను ఉద్యోగం లేదా ఇంటర్న్‌షిప్ కోసం చూస్తున్నాను"),
            ("college", "నేను కాలేజీ డిగ్రీ కోర్సులో చదువుతున్నాను (లేదా చేరబోతున్నాను)"),
            ("firstjob", "ఆగస్టు 2025 తర్వాత PF (EPFO) ఉన్న నా మొదటి ఉద్యోగంలో చేరాను"),
            ("labourer", "నేను రోజువారీ కూలీ, గిగ్ లేదా అసంఘటిత కార్మికుడిని"),
            ("vendor", "నేను వీధి వ్యాపారిని"),
            ("driver", "నాకు సొంత ఆటో, ట్యాక్సీ లేదా మ్యాక్సీ క్యాబ్ ఉంది, నేనే నడుపుతాను"),
            ("weaver", "నేను చేనేత కార్మికుడిని, నాకు సొంత మగ్గం ఉంది"),
            ("fisher", "మా కుటుంబం సముద్ర చేపల వేటపై ఆధారపడి జీవిస్తుంది"),
            ("marriage", "మా కుటుంబంలో 18 ఏళ్ళు నిండిన అమ్మాయికి పెళ్ళి జరగబోతోంది లేదా ఇటీవలే జరిగింది"),
            ("widow", "నేను వితంతువు లేదా ఒంటరి మహిళను"),
            ("disabled", "నాకు లేదా మా కుటుంబ సభ్యులకు వైకల్యం ఉంది"),
        ],
        button="నా పథకాలు చూపించు",
        note="ఈ చెకర్ ప్రతి పథకం ప్రధాన నిబంధనల ఆధారంగా <strong>ప్రాథమిక అంచనా మాత్రమే</strong> ఇస్తుంది. ప్రతి పథకానికి మరిన్ని వివరమైన షరతులు ఉంటాయి, కాబట్టి దరఖాస్తు చేసే ముందు ప్రతి గైడ్ తెరిచి, అధికారిక పోర్టల్‌లో లేదా మీ గ్రామ/వార్డు సచివాలయంలో నిర్ధారించుకోండి. క్రమవృద్ధి ప్రభుత్వ వెబ్‌సైట్ కాదు, మీ ఆధార్, బ్యాంకు వివరాలు లేదా ఎలాంటి ఫీజు ఎప్పుడూ అడగదు.",
        none='<strong>మా గైడ్‌లలో ఇంకా సరిపోయే పథకాలు లేవు.</strong><p>మీ సమాధానాలు మార్చి చూడండి, లేదా <a href="/te/schemes/">అన్ని తెలుగు పథకాలు చూడండి</a>. ప్రతి వారం కొత్త గైడ్‌లు జోడిస్తున్నాం.</p>',
        count_one="పథకం మీకు సరిపోవచ్చు", count_many="పథకాలు మీకు సరిపోవచ్చు",
        open_each="పూర్తి నిబంధనలు, దరఖాస్తు విధానం కోసం ప్రతి గైడ్ తెరవండి.", why="ఎందుకు:",
        tags={"central": "కేంద్రం", "ap": "ఆంధ్రప్రదేశ్", "ts": "తెలంగాణ"},
        W=dict(
            kisan="మీ కుటుంబానికి వ్యవసాయ భూమి ఉంది, ఆదాయపు పన్ను కట్టరు.",
            jay70="70 ఏళ్ళు దాటిన ప్రతి ఒక్కరికీ, ఆదాయంతో సంబంధం లేకుండా ₹5 లక్షల ఆరోగ్య రక్షణ.",
            jayPoor="BPL / రేషన్ కార్డు ఉన్న కుటుంబాలు తరచుగా ఇందులో ఉంటాయి. అధికారిక సైట్‌లో మీ పేరు చూసుకోండి.",
            ssy="మీకు 10 ఏళ్ళ లోపు కూతురు ఉంది.",
            pmayu="మీరు పట్టణంలో ఉంటారు, పక్కా ఇల్లు లేదు, ఆదాయం ₹9 లక్షల లోపు.",
            pmayg="మీరు గ్రామంలో ఉంటారు, పక్కా ఇల్లు లేదు.",
            mudra="చిన్న వ్యాపారానికి రుణం కావాలి. ముద్ర హామీ లేకుండా ₹20 లక్షల వరకు ఇస్తుంది.",
            apy="మీ వయసు 18–40, ఆదాయపు పన్ను కట్టరు, కాబట్టి 60 తర్వాత పింఛన్ కోసం చేరవచ్చు.",
            jdy="మీకు ఇంకా బ్యాంకు ఖాతా లేదు. జీరో బ్యాలెన్స్ ఖాతా తెరవండి.",
            pmjjby="మీ వయసు 18–50: ఏడాదికి ₹436కు ₹2 లక్షల జీవిత బీమా.",
            pmsby="మీ వయసు 18–70: ఏడాదికి ₹20కు ₹2 లక్షల ప్రమాద బీమా.",
            apAnnadata="ఏపీ రైతు కుటుంబం: పీఎం కిసాన్‌తో కలిపి ఏడాదికి ₹20,000.",
            apNtr60="మీ వయసు 60+, బియ్యం కార్డు ఉంది.",
            apNtrDis="మీ కుటుంబంలో దివ్యాంగులు ఉన్నారు, బియ్యం కార్డు ఉంది.",
            apNtrWidow="మీరు వితంతువు లేదా ఒంటరి మహిళ, బియ్యం కార్డు ఉంది.",
            apThalliki="బడికి వెళ్ళే పిల్లలు, బియ్యం కార్డు ఉన్నాయి: ఒక్కో బిడ్డకు ఏడాదికి ₹15,000.",
            apDeepam="బియ్యం కార్డు, ఎల్పీజీ కనెక్షన్ ఉన్నాయి: ఏడాదికి మూడు ఉచిత సిలిండర్లు.",
            apStree="ఏపీఎస్ఆర్టీసీ ఆర్డినరీ, ఎక్స్‌ప్రెస్ బస్సుల్లో ఉచిత ప్రయాణం.",
            tsRythu="తెలంగాణ రైతు: ఎకరానికి ఏడాదికి ₹12,000.",
            tsMahaBus="టీజీఎస్ఆర్టీసీ బస్సుల్లో ఉచిత ప్రయాణం.",
            tsMahaBusGas="టీజీఎస్ఆర్టీసీ బస్సుల్లో ఉచిత ప్రయాణం, మీ కుటుంబానికి ₹500కే గ్యాస్ సిలిండర్.",
            tsMahaGas="ఎల్పీజీ ఉన్న తెల్ల రేషన్ కార్డు కుటుంబాలకు ₹500కే గ్యాస్ సిలిండర్.",
            tsIndiramma="తెల్ల రేషన్ కార్డు, ₹2 లక్షల లోపు ఆదాయం, పక్కా ఇల్లు లేదు: ఇల్లు కట్టుకోవడానికి ₹5 లక్షల వరకు.",
            tsGruha="తెల్ల రేషన్ కార్డు కుటుంబాలకు నెలకు 200 యూనిట్ల వరకు జీరో బిల్లు.",
            tsAarogya="తెల్ల రేషన్ కార్డు కుటుంబాలకు ఏడాదికి ₹10 లక్షల వరకు ఆరోగ్య రక్షణ.",
            tsCheyDis="తెల్ల రేషన్ కార్డు కుటుంబాల దివ్యాంగులకు నెలవారీ పింఛన్ వస్తుంది.",
            tsCheyWidow="తెల్ల రేషన్ కార్డు కుటుంబాల వితంతువులు, ఒంటరి మహిళలకు నెలవారీ పింఛన్ వస్తుంది.",
            tsCheyOld="తెల్ల రేషన్ కార్డు కుటుంబాల వృద్ధులకు నెలవారీ పింఛన్ వస్తుంది (2026లో వృద్ధులకు కొత్త నమోదు తెరవలేదు).",
            pragati="కుటుంబ ఆదాయం ₹8 లక్షల లోపు ఉండి AICTE డిగ్రీ/డిప్లొమా కోర్సుల్లో చదివే బాలికలకు ఏడాదికి ₹50,000. 2026-27 దరఖాస్తులు 31 డిసెంబర్ 2026న ముగిశాయి.",
            lakhpati="గ్రామీణ స్వయం సహాయక సంఘాల మహిళలకు తక్కువ వడ్డీ రుణాలు, శిక్షణ: ఏడాదికి ₹1 లక్ష+ సంపాదించేలా.",
            tsMahilaShakti="తెలంగాణ స్వయం సహాయక సంఘాలకు ఒక్కో సంఘానికి ₹10 లక్షల వరకు వడ్డీ లేని రుణాలు.",
            pmis="మీ వయసు 18–25, పని కోసం చూస్తున్నారు: నెలకు కనీసం ₹9,000తో పెయిడ్ ఇంటర్న్‌షిప్‌లు.",
            agnipath="మీ వయసు 17½–21: అగ్నివీర్‌గా నాలుగేళ్ళు ఆర్మీ, నేవీ లేదా ఎయిర్ ఫోర్స్‌లో చేరవచ్చు.",
            pmkvy="ఉద్యోగం పొందడానికి ప్రభుత్వ సర్టిఫికెట్‌తో ఉచిత నైపుణ్య శిక్షణ.",
            vishwakarma="సంప్రదాయ వృత్తి కళాకారులకు స్టైపెండ్‌తో శిక్షణ, ₹15,000 టూల్‌కిట్, 5% వడ్డీకి ₹3 లక్షల వరకు రుణాలు.",
            csss="12వ తరగతిలో టాప్ 20%లో ఉండి, కుటుంబ ఆదాయం ₹4.5 లక్షల లోపు ఉన్న కాలేజీ విద్యార్థులకు ఏడాదికి ₹12,000–₹20,000. 2026-27 దరఖాస్తులు 31 డిసెంబర్ 2026న ముగిశాయి.",
            pmvbry="PF ఉన్న మొదటి ఉద్యోగులకు ₹15,000 వరకు. UMANG యాప్‌లో UAN ఫేస్ ఆథెంటికేషన్ పూర్తి చేయండి.",
            eshram="16–59 ఏళ్ళ అసంఘటిత కార్మికులకు ఉచిత ఈ-శ్రమ్ కార్డు: సంక్షేమ పథకాలకు లింక్.",
            pmsym="నెలకు ₹15,000 లోపు సంపాదించే కార్మికులకు 60 ఏళ్ళ తర్వాత నెలకు ₹3,000 పింఛన్; మీరు కట్టినంత ప్రభుత్వం కలుపుతుంది.",
            svanidhi="వీధి వ్యాపారులకు హామీ లేకుండా ₹15,000, ₹25,000, ₹50,000 రుణాలు, 7% వడ్డీ రాయితీ.",
            apAuto="ఏపీలో సొంత ఆటో, ట్యాక్సీ, మ్యాక్సీ క్యాబ్ నడిపేవారికి ఏడాదికి ₹15,000 (2026-27: కొత్త దరఖాస్తులు 24 డిసెంబర్ 2026న ముగిశాయి; ఈకేవైసీ 1–5 జనవరి, 10 జనవరి 2027న ప్రారంభం అని వార్తలు).",
            pmfby="నోటిఫై చేసిన పంటలకు తక్కువ ప్రీమియంతో బీమా: రబీ ఆహార, నూనెగింజల పంటలకు గరిష్ఠంగా 1.5%.",
            pmfbyAp="ఏపీ రబీ 2026-27 పంటల బీమా ముగిసింది (వరి 31 డిసెంబర్, ఇతర పంటలు 15 డిసెంబర్).",
            pmfbyTs="యాసంగి 2026-27 నుంచి పంటల బీమా తెస్తామని తెలంగాణ ప్రకటించింది, కానీ ఇంకా నోటిఫై చేయలేదు. మీ AEOను అడగండి.",
            apNethanna="సొంత మగ్గం ఉన్న BPL చేనేత కుటుంబాలకు ఏడాదికి ₹25,000.",
            apMatsya="సముద్ర వేటపై ఆధారపడిన మత్స్యకార కుటుంబాలకు ఏప్రిల్–జూన్ వేట నిషేధ సమయంలో ₹20,000.",
            tsKalyana="పేద ఎస్సీ, ఎస్టీ, బీసీ, ఈబీసీ, మైనారిటీ కుటుంబాల అమ్మాయి పెళ్ళికి ₹1,00,116 (ఆదాయ పరిమితి ₹2 లక్షలు; గ్రామాల్లో బీసీ/ఈబీసీలకు ₹1.5 లక్షలు).",
            apFee="₹2.5 లక్షల లోపు ఆదాయం ఉన్న కుటుంబాల కాలేజీ విద్యార్థులకు పూర్తి ట్యూషన్ ఫీజు, ఏటా నిర్వహణ సాయం.",
            tsFee="ఆదాయ పరిమితిలోపు ఉన్న ఎస్సీ, ఎస్టీ, బీసీ, ఈబీసీ, మైనారిటీ, దివ్యాంగ కాలేజీ విద్యార్థులకు ePASS ద్వారా ట్యూషన్ ఫీజు, నిర్వహణ సాయం.",
            apVaidya="బియ్యం కార్డు కుటుంబాలకు నెట్‌వర్క్ ఆసుపత్రుల్లో ఏటా ₹25 లక్షల వరకు నగదు రహిత వైద్యం.",
            ujjwala="ఎల్పీజీ కనెక్షన్ లేని పేద కుటుంబాల మహిళలకు ఉచిత కనెక్షన్, ఏడాదికి 4 రీఫిల్స్‌కు ₹300 సబ్సిడీ.",
            suryaghar="మీకు సొంత ఇల్లు ఉంది: రూఫ్‌టాప్ సోలార్‌కు ₹78,000 వరకు సబ్సిడీ, నెలకు 300 యూనిట్ల వరకు కరెంటు.",
            kcc="రైతులు, చేపల పెంపకందారులు, పశువుల రైతులకు 7% వడ్డీకి పంట రుణాలు, సకాలంలో కడితే 4%.",
            kusum="మీకు వ్యవసాయ భూమి ఉంది: 30% వరకు కేంద్ర సబ్సిడీ, రాష్ట్ర వాటాతో సోలార్ పంపు. రాష్ట్ర ఏజెన్సీ ద్వారానే దరఖాస్తు చేయండి.",
            vidyalaxmi="మీరు కాలేజీలో చదువుతున్నారు లేదా చేరుతున్నారు: టాప్ సంస్థల్లో హామీ లేని విద్యా రుణం, కుటుంబ ఆదాయం ₹8 లక్షల వరకు ఉంటే 3% వడ్డీ సాయం.",
            tsAtmiya="ఉపాధి హామీ జాబ్ కార్డు ఉన్న భూమిలేని కూలీ కుటుంబాలకు ఏడాదికి ₹12,000 హామీ ఇచ్చారు, కానీ 2025 తర్వాత చెల్లింపులు ఆగిపోయాయి.",
        ),
    ),
}

def checker_data(lang):
    out = {}
    for x in SCHEMES:
        t = TE.get(x["slug"]) if lang == "te" else None
        out[x["slug"]] = dict(
            name=t["name"] if t else x["name"],
            href=(f'/te/schemes/{x["slug"]}/' if t else f'/schemes/{x["slug"]}/'),
            state=st(x), icon=x["icon"])
    return out

CHECKER_SHARE = {
    "en": dict(title="Which schemes can you get?", tag="Free tool",
               facts=[("Takes", "1 minute"), ("Covers", "Central, AP & Telangana"), ("Cost", "Free, no sign-up")],
               foot="Answer a few questions · See schemes for you",
               text="Which government schemes can your family get? Check in 1 minute with this free eligibility checker (Central, AP and Telangana schemes)."),
    "te": dict(title="మీకు ఏ పథకాలు వర్తిస్తాయి?", tag="ఉచిత సాధనం",
               facts=[("సమయం", "1 నిమిషం"), ("పథకాలు", "కేంద్రం, ఏపీ, తెలంగాణ"), ("ఖర్చు", "ఉచితం, సైన్-అప్ లేదు")],
               foot="కొన్ని ప్రశ్నలకు జవాబు ఇవ్వండి · మీ పథకాలు చూడండి",
               text="మీ కుటుంబానికి ఏ ప్రభుత్వ పథకాలు వర్తిస్తాయి? ఈ ఉచిత అర్హత చెకర్‌తో ఒక్క నిమిషంలో తెలుసుకోండి (కేంద్ర, ఏపీ, తెలంగాణ పథకాలు)."),
}

def checker_page(lang):
    T = CHECKER_TEXT[lang]
    opts = lambda pairs: "".join(f'<option value="{v}">{l}</option>' for v, l in pairs)
    checks_html = "\n".join(
        f'            <label class="check"><input type="checkbox" name="f" value="{k}"> <span>{v}</span></label>' for k, v in T["checks"])
    alts = {"en": CHECKER_TEXT["en"]["path"], "te": CHECKER_TEXT["te"]["path"]}
    js_cfg = dict(S=checker_data(lang), W=T["W"], tags=T["tags"], none=T["none"], one=T["count_one"],
                  many=T["count_many"], open_each=T["open_each"], why=T["why"])
    C = CHECKER_SHARE[lang]
    img = og_card("scheme-eligibility-checker", C["title"], "✅", C["tag"], C["facts"], lang=lang, foot=C["foot"])
    return (head(T["title"], T["desc"], T["path"], lang=lang, alternates=alts, image=img)
        + nav("tools", lang=lang) + f'''
    <div class="narrow">
      <p class="crumbs">{T["crumbs"]}</p>
      <article>
        <header class="article-head">
        <h1>{T["h1"]}</h1>
        <p class="lede">{T["lede"]}</p>
        </header>
        <p class="lang-switch">{T["switch"]}</p>{share_bar(T["path"], C["text"], lang)}

        <form id="checker" class="calc checker" onsubmit="return false">
          <label>{T["q_state"]}
            <select id="state">{opts(T["states"])}</select>
          </label>
          <label>{T["q_area"]}
            <select id="area">{opts(T["areas"])}</select>
          </label>
          <label>{T["q_age"]}
            <input type="number" id="age" min="1" max="110" value="30" inputmode="numeric">
          </label>
          <label>{T["q_gender"]}
            <select id="gender">{opts(T["genders"])}</select>
          </label>
          <label>{T["q_income"]}
            <select id="income">{opts(T["incomes"])}</select>
          </label>
          <fieldset class="checks">
            <legend>{T["q_checks"]}</legend>
{checks_html}
          </fieldset>
          <button class="btn primary" type="submit" id="go">{T["button"]}</button>
        </form>

        <div id="out" aria-live="polite"></div>
{share_bar(T["path"], C["text"], lang, big=True)}

        <div class="note">{T["note"]}</div>
      </article>
    </div>
    <script>
      (function () {{
        var C = {json.dumps(js_cfg, ensure_ascii=False)};
        var S = C.S, W = C.W;
        function $(id) {{ return document.getElementById(id); }}
        function run() {{
          var f = {{}};
          document.querySelectorAll('input[name=f]').forEach(function (c) {{ f[c.value] = c.checked; }});
          var state = $('state').value, rural = $('area').value === 'rural', age = parseInt($('age').value, 10) || 0;
          var g = $('gender').value, inc = parseInt($('income').value, 10);
          var woman = g === 'f', trans = g === 't', notRich = !f.incometax, poor = f.ration;
          var hits = [];
          function add(slug, key) {{ hits.push({{ slug: slug, why: W[key] }}); }}

          // Central schemes
          if (f.farmland && notRich && !f.govtjob) add('pm-kisan', 'kisan');
          if (f.farmland || f.fisher) add('kisan-credit-card', 'kcc');
          if (f.farmland) add('pm-kusum', 'kusum');
          if (f.college || f.techstudent) add('pm-vidyalaxmi', 'vidyalaxmi');
          if (woman && age >= 18 && !f.lpg && (poor || inc <= 1)) add('pm-ujjwala-yojana', 'ujjwala');
          if (f.pucca) add('pm-surya-ghar', 'suryaghar');
          if (f.farmland) add('pm-fasal-bima-yojana', state === 'ap' ? 'pmfbyAp' : (state === 'ts' ? 'pmfbyTs' : 'pmfby'));
          if (age >= 70) add('ayushman-bharat-pm-jay', 'jay70');
          else if (poor) add('ayushman-bharat-pm-jay', 'jayPoor');
          if (f.daughter) add('sukanya-samriddhi-yojana', 'ssy');
          if (!f.pucca && !rural && inc <= 9) add('pm-awas-yojana-urban', 'pmayu');
          if (!f.pucca && rural && notRich && !f.govtjob && (poor || inc <= 1)) add('pm-awas-yojana-gramin', 'pmayg');
          if (f.business) add('pm-mudra-yojana', 'mudra');
          if (age >= 18 && age <= 40 && notRich) add('atal-pension-yojana', 'apy');
          if (!f.bank && age >= 10) add('pm-jan-dhan-yojana', 'jdy');
          if (age >= 18 && age <= 50) add('pm-jeevan-jyoti-bima-yojana', 'pmjjby');
          if (age >= 18 && age <= 70) add('pm-suraksha-bima-yojana', 'pmsby');
          if (woman && f.techstudent && inc <= 9) add('aicte-pragati-scholarship', 'pragati');
          if (woman && rural && age >= 18 && (poor || inc <= 1)) add('lakhpati-didi', 'lakhpati');
          if (age >= 18 && age <= 25 && f.nojob && !f.govtjob && inc <= 6) add('pm-internship-scheme', 'pmis');
          if (age >= 17 && age <= 21) add('agnipath-agniveer', 'agnipath');
          if (age >= 15 && age <= 35 && (f.nojob || f.business)) add('pm-kaushal-vikas-yojana', 'pmkvy');
          if (f.artisan && age >= 18 && !f.govtjob) add('pm-vishwakarma', 'vishwakarma');
          if (f.college && inc <= 6) add('central-sector-scholarship', 'csss');
          if (f.firstjob) add('pm-viksit-bharat-rozgar-yojana', 'pmvbry');
          if ((f.labourer || f.vendor || f.driver) && age >= 16 && age <= 59 && notRich) add('e-shram-card', 'eshram');
          if ((f.labourer || f.vendor || f.driver) && age >= 18 && age <= 40 && notRich && inc <= 1) add('pm-shram-yogi-maandhan', 'pmsym');
          if (f.vendor) add('pm-svanidhi', 'svanidhi');

          // Andhra Pradesh
          if (state === 'ap') {{
            if (f.farmland && notRich && !f.govtjob) add('ap-annadata-sukhibhava', 'apAnnadata');
            if (poor && (age >= 60 || f.widow || f.disabled)) add('ap-ntr-bharosa-pension', age >= 60 ? 'apNtr60' : (f.disabled ? 'apNtrDis' : 'apNtrWidow'));
            if (poor && f.school) add('ap-thalliki-vandanam', 'apThalliki');
            if (poor && f.lpg) add('ap-deepam-2', 'apDeepam');
            if (woman || trans) add('ap-stree-shakti', 'apStree');
            if (f.driver) add('ap-auto-drivers-sevalo', 'apAuto');
            if (f.weaver && poor) add('ap-nethanna-sevalo', 'apNethanna');
            if (f.fisher) add('ap-matsyakarula-sevalo', 'apMatsya');
            if ((f.college || f.techstudent) && !f.govtjob && !f.incometax && inc <= 3) add('ap-fee-reimbursement', 'apFee');
            if (poor) add('ap-ntr-vaidya-seva', 'apVaidya');
          }}
          // Telangana
          if (state === 'ts') {{
            if (f.farmland) add('ts-rythu-bharosa', 'tsRythu');
            if (f.labourer && !f.farmland && rural) add('ts-indiramma-atmiya-bharosa', 'tsAtmiya');
            if (woman || trans || (poor && f.lpg)) add('ts-mahalakshmi', (woman || trans) ? (poor && f.lpg ? 'tsMahaBusGas' : 'tsMahaBus') : 'tsMahaGas');
            if (poor && !f.pucca && inc <= 1) add('ts-indiramma-indlu', 'tsIndiramma');
            if (woman && age >= 18 && poor) add('ts-indira-mahila-shakti', 'tsMahilaShakti');
            if (f.marriage && inc <= 1) add('ts-kalyana-lakshmi-shaadi-mubarak', 'tsKalyana');
            if ((f.college || f.techstudent) && inc <= 3) add('ts-fee-reimbursement', 'tsFee');
            if (poor) add('ts-gruha-jyothi', 'tsGruha');
            if (poor) add('ts-rajiv-aarogyasri', 'tsAarogya');
            if (poor && (f.widow || f.disabled)) add('ts-cheyutha-pension', f.disabled ? 'tsCheyDis' : 'tsCheyWidow');
            else if (poor && age >= 57) add('ts-cheyutha-pension', 'tsCheyOld');
          }}

          var out = $('out');
          if (!hits.length) {{
            out.innerHTML = '<div class="result">' + C.none + '</div>';
          }} else {{
            var html = '<div class="result"><div class="big">' + hits.length + ' <small>' + (hits.length > 1 ? C.many : C.one) + '</small></div><p>' + C.open_each + '</p></div><div class="grid">';
            hits.forEach(function (h) {{
              var s = S[h.slug];
              html += '<a class="card" href="' + s.href + '"><h3>' + s.name + '</h3><p><strong>' + C.why + '</strong> ' + h.why + '</p><div class="tags"><span class="tag">' + C.tags[s.state] + '</span></div></a>';
            }});
            out.innerHTML = html + '</div>';
          }}
          out.scrollIntoView({{ behavior: 'smooth', block: 'start' }});
        }}
        $('go').addEventListener('click', run);
      }})();
    </script>
''' + footer(lang))

write("tools/scheme-eligibility-checker/index.html", checker_page("en"))
write("te/tools/scheme-eligibility-checker/index.html", checker_page("te"))

write("tools/index.html",
    head("Free Calculators for Government Schemes | Kramavriddhi",
         "Free, simple calculators for Indian government schemes: Atal Pension Yojana contribution and Sukanya Samriddhi maturity.",
         "/tools/")
    + nav("tools") + f'''
    <p class="crumbs"><a href="/">Home</a> › Tools</p>
    <header class="page-head">
      <h1>Simple calculators</h1>
      <p>Free tools to plan your savings and pension under government schemes. Nothing you enter leaves your device.</p>
    </header>
    <div class="grid">
{"".join(tool_card(t) for t in TOOLS)}    </div>
    <p class="soon-list"><strong>Coming soon:</strong> PMJJBY premium checker, PM-KISAN instalment tracker, home-loan subsidy (PMAY) estimator.</p>
    <div style="height:48px"></div>
''' + FOOTER)

# ---- APY calculator
apy_rows = "\n".join(
    f'          <tr><td>{a}</td>' + "".join(f"<td>₹{v[0]:,}</td>" for v in vals) + "</tr>" for a, vals in APY_CHART.items())
write("tools/atal-pension-calculator/index.html",
    head(page_title("Atal Pension Calculator: Contribution by Age"),
         "APY calculator: enter your age to see the monthly, quarterly and half-yearly contribution for a ₹1,000 to ₹5,000 pension, based on the official chart.",
         "/tools/atal-pension-calculator/", alternates={"en": "/tools/atal-pension-calculator/", "te": "/te/tools/atal-pension-calculator/"},
         image=og_card("atal-pension-calculator", "Atal Pension Calculator", "👴", "Free calculator",
                       [("Pension", "₹1,000–₹5,000 / month"), ("Join at", "Age 18–40"), ("Based on", "Official APY chart")], foot="Free · No sign-up · Works on any phone"))
    + nav("tools") + f'''
    <div class="narrow">
      <p class="crumbs"><a href="/">Home</a> › <a href="/tools/">Tools</a> › Atal Pension Calculator</p>
      <article>
        <header class="article-head">
        <h1>Atal Pension Yojana Calculator</h1>
        <p class="lede">Find out how much you need to pay to get a guaranteed pension of ₹1,000 to ₹5,000 a month after 60. Based on the official APY contribution chart.</p>
        </header>
        <p class="lang-switch"><a href="/te/tools/atal-pension-calculator/" lang="te">తెలుగులో చూడండి</a></p>{share_bar("/tools/atal-pension-calculator/", "Atal Pension Yojana calculator: see how much you pay each month for a ₹1,000 to ₹5,000 pension after 60.")}

        <div class="calc">
          <label>Your age today
            <input type="number" id="age" min="18" max="40" value="25" inputmode="numeric">
          </label>
          <label>Pension you want after 60
            <select id="pension">
              <option value="0">₹1,000 / month</option>
              <option value="1">₹2,000 / month</option>
              <option value="2">₹3,000 / month</option>
              <option value="3">₹4,000 / month</option>
              <option value="4" selected>₹5,000 / month</option>
            </select>
          </label>
        </div>

        <div class="result" id="result" aria-live="polite"></div>

        <h2>All pension options for your age</h2>
        <div class="table-wrap">
        <table class="simple" id="compare"></table>
        </div>

        <h2>Full official chart (monthly contribution)</h2>
        <details>
          <summary>Show chart for ages 18 to 40</summary>
          <div class="table-wrap">
          <table class="simple">
            <tr><th>Age</th><th>₹1,000</th><th>₹2,000</th><th>₹3,000</th><th>₹4,000</th><th>₹5,000</th></tr>
{apy_rows}
          </table>
          </div>
        </details>

        <div class="note">This calculator uses the official monthly contribution chart. The pension amount is guaranteed by the Central Government. Income-tax payers cannot join APY from 1 October 2022.</div>
        <p>Want to know more about the scheme? Read our <a href="/schemes/atal-pension-yojana/">Atal Pension Yojana guide</a>.</p>
      </article>
    </div>
    <script>
      (function () {{
        var CHART = {json.dumps(APY_CHART)};
        var PENSIONS = [1000, 2000, 3000, 4000, 5000];
        var CORPUS = ["₹1.7 lakh", "₹3.4 lakh", "₹5.1 lakh", "₹6.8 lakh", "₹8.5 lakh"];
        var ageEl = document.getElementById('age'), penEl = document.getElementById('pension');
        var out = document.getElementById('result'), cmp = document.getElementById('compare');
        function inr(n) {{ return '₹' + Math.round(n).toLocaleString('en-IN'); }}
        function render() {{
          var age = parseInt(ageEl.value, 10);
          if (isNaN(age) || age < 18 || age > 40) {{
            out.innerHTML = '<strong>Enter an age between 18 and 40.</strong> APY can only be joined in this age range.';
            cmp.innerHTML = '';
            return;
          }}
          var i = parseInt(penEl.value, 10), m = CHART[age][i][0], years = 60 - age;
          out.innerHTML =
            '<div class="big">' + inr(m) + ' <small>per month</small></div>' +
            '<p>Pay this every month for <strong>' + years + ' years</strong> (age ' + age + ' to 60) to get <strong>' + inr(PENSIONS[i]) + ' a month</strong> for life.</p>' +
            '<ul><li>Total you pay: about <strong>' + inr(m * 12 * years) + '</strong></li>' +
            '<li>Your spouse gets the same pension after you.</li>' +
            '<li>After both of you, your nominee gets <strong>' + CORPUS[i] + '</strong>.</li></ul>';
          var h = '<tr><th>Pension</th><th>Monthly</th><th>Quarterly</th><th>Half-yearly</th></tr>';
          for (var k = 0; k < 5; k++) {{
            var v = CHART[age][k];
            h += '<tr' + (k === i ? ' class="hl"' : '') + '><td>' + inr(PENSIONS[k]) + '</td><td>' + inr(v[0]) + '</td><td>' + inr(v[1]) + '</td><td>' + inr(v[2]) + '</td></tr>';
          }}
          cmp.innerHTML = h;
        }}
        ageEl.addEventListener('input', render);
        penEl.addEventListener('change', render);
        render();
      }})();
    </script>
''' + FOOTER)

# ---- SSY calculator
write("tools/sukanya-samriddhi-calculator/index.html",
    head(page_title("Sukanya Samriddhi Calculator: Maturity Amount"),
         "SSY calculator: enter your yearly deposit to see the maturity amount, total interest and year-by-year growth of a Sukanya Samriddhi account at the current 8.2% rate.",
         "/tools/sukanya-samriddhi-calculator/", alternates={"en": "/tools/sukanya-samriddhi-calculator/", "te": "/te/tools/sukanya-samriddhi-calculator/"},
         image=og_card("sukanya-samriddhi-calculator", "Sukanya Samriddhi Calculator", "👧", "Free calculator",
                       [("Interest", "8.2% (Jan–Mar 2027)"), ("Deposit", "₹250–₹1.5 lakh / year"), ("Shows", "Maturity amount")], foot="Free · No sign-up · Works on any phone"))
    + nav("tools") + '''
    <div class="narrow">
      <p class="crumbs"><a href="/">Home</a> › <a href="/tools/">Tools</a> › Sukanya Samriddhi Calculator</p>
      <article>
        <header class="article-head">
        <h1>Sukanya Samriddhi Yojana Calculator</h1>
        <p class="lede">See how much a Sukanya Samriddhi account could grow to when it matures after 21 years.</p>
        </header>
        <p class="lang-switch"><a href="/te/tools/sukanya-samriddhi-calculator/" lang="te">తెలుగులో చూడండి</a></p>''' + share_bar("/tools/sukanya-samriddhi-calculator/", "Sukanya Samriddhi calculator: see how much your daughter's SSY account can grow to in 21 years.") + '''

        <div class="calc">
          <label>Yearly deposit (₹250 to ₹1,50,000)
            <input type="number" id="dep" min="250" max="150000" step="50" value="60000" inputmode="numeric">
          </label>
          <label>Year you open the account
            <input type="number" id="start" min="2015" max="2040" value="2026" inputmode="numeric">
          </label>
          <label>Interest rate (% per year)
            <input type="number" id="rate" min="1" max="15" step="0.1" value="8.2" inputmode="decimal">
          </label>
        </div>
        <p class="muted" style="font-size:0.9rem">8.2% is the official rate for January–March 2027. The government reviews it every quarter.</p>

        <div class="result" id="result" aria-live="polite"></div>

        <details>
          <summary>Show year-by-year growth</summary>
          <div class="table-wrap"><table class="simple" id="years"></table></div>
        </details>

        <div class="note">This is an estimate. It assumes you deposit the same amount at the start of every financial year for 15 years and that the interest rate stays the same for all 21 years. The real amount will change with future interest rates and the timing of your deposits. Interest and maturity amount are tax-free.</div>
        <p>New to SSY? Read our <a href="/schemes/sukanya-samriddhi-yojana/">Sukanya Samriddhi Yojana guide</a>.</p>
      </article>
    </div>
    <script>
      (function () {
        var dep = document.getElementById('dep'), start = document.getElementById('start'), rate = document.getElementById('rate');
        var out = document.getElementById('result'), yrs = document.getElementById('years');
        function inr(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
        function render() {
          var d = parseFloat(dep.value), r = parseFloat(rate.value) / 100, s = parseInt(start.value, 10);
          if (isNaN(d) || d < 250 || d > 150000) {
            out.innerHTML = '<strong>Enter a yearly deposit between ₹250 and ₹1,50,000.</strong>';
            yrs.innerHTML = ''; return;
          }
          if (isNaN(r) || r <= 0 || isNaN(s)) { out.innerHTML = '<strong>Check the year and interest rate.</strong>'; yrs.innerHTML = ''; return; }
          var bal = 0, paid = 0, rows = '<tr><th>Year</th><th>Deposit</th><th>Interest</th><th>Balance</th></tr>';
          for (var y = 0; y < 21; y++) {
            var add = y < 15 ? d : 0; bal += add; paid += add;
            var intr = bal * r; bal += intr;
            rows += '<tr><td>' + (y + 1) + ' (' + (s + y) + '-' + String(s + y + 1).slice(2) + ')</td><td>' + (add ? inr(add) : '—') + '</td><td>' + inr(intr) + '</td><td>' + inr(bal) + '</td></tr>';
          }
          out.innerHTML =
            '<div class="big">' + inr(bal) + ' <small>at maturity</small></div>' +
            '<ul><li>You deposit: <strong>' + inr(paid) + '</strong> over 15 years</li>' +
            '<li>Interest earned: <strong>' + inr(bal - paid) + '</strong></li>' +
            '<li>Account matures in: <strong>' + (s + 21) + '</strong></li></ul>';
          yrs.innerHTML = rows;
        }
        [dep, start, rate].forEach(function (el) { el.addEventListener('input', render); });
        render();
      })();
    </script>
''' + FOOTER)


# ---- Telugu calculators (added 18 Oct 2026): same official APY chart and SSY maths as the English pages
write("te/tools/atal-pension-calculator/index.html",
    head(page_title("అటల్ పెన్షన్ కాలిక్యులేటర్: వయసు వారీ చందా"),
         "అటల్ పెన్షన్ యోజన కాలిక్యులేటర్ తెలుగులో: మీ వయసు ఇస్తే ₹1,000 నుంచి ₹5,000 పింఛన్‌కు నెలకు, మూడు నెలలకు, ఆరు నెలలకు ఎంత కట్టాలో అధికారిక చార్ట్ ఆధారంగా చూపిస్తుంది.",
         "/te/tools/atal-pension-calculator/", lang="te",
         alternates={"en": "/tools/atal-pension-calculator/", "te": "/te/tools/atal-pension-calculator/"},
         image=og_card("atal-pension-calculator", "అటల్ పెన్షన్ కాలిక్యులేటర్", "👴", "ఉచిత కాలిక్యులేటర్",
                       [("పింఛన్", "₹1,000–₹5,000 / నెల"), ("చేరే వయసు", "18–40 ఏళ్ళు"), ("ఆధారం", "అధికారిక APY చార్ట్")], lang="te",
                       foot="ఉచితం · సైన్-అప్ అవసరం లేదు · ఏ ఫోన్‌లోనైనా"))
    + nav("tools", lang="te") + f'''
    <div class="narrow">
      <p class="crumbs"><a href="/">హోమ్</a> › <a href="/te/schemes/">తెలుగు పథకాలు</a> › అటల్ పెన్షన్ కాలిక్యులేటర్</p>
      <article>
        <header class="article-head">
        <h1>అటల్ పెన్షన్ యోజన కాలిక్యులేటర్</h1>
        <p class="lede">60 ఏళ్ళ తర్వాత నెలకు ₹1,000 నుంచి ₹5,000 హామీ పింఛన్ రావాలంటే మీరు ఎంత కట్టాలో తెలుసుకోండి. అధికారిక APY చందా చార్ట్ ఆధారంగా.</p>
        </header>
        <p class="lang-switch"><a href="/tools/atal-pension-calculator/" lang="en">Use in English</a></p>{share_bar("/te/tools/atal-pension-calculator/", "అటల్ పెన్షన్ యోజన కాలిక్యులేటర్: 60 ఏళ్ళ తర్వాత ₹1,000 నుంచి ₹5,000 పింఛన్‌కు నెలకు ఎంత కట్టాలో చూడండి.", "te")}

        <div class="calc">
          <label>మీ ప్రస్తుత వయసు
            <input type="number" id="age" min="18" max="40" value="25" inputmode="numeric">
          </label>
          <label>60 తర్వాత కావలసిన పింఛన్
            <select id="pension">
              <option value="0">నెలకు ₹1,000</option>
              <option value="1">నెలకు ₹2,000</option>
              <option value="2">నెలకు ₹3,000</option>
              <option value="3">నెలకు ₹4,000</option>
              <option value="4" selected>నెలకు ₹5,000</option>
            </select>
          </label>
        </div>

        <div class="result" id="result" aria-live="polite"></div>

        <h2>మీ వయసుకు అన్ని పింఛన్ ఆప్షన్లు</h2>
        <div class="table-wrap">
        <table class="simple" id="compare"></table>
        </div>

        <h2>పూర్తి అధికారిక చార్ట్ (నెలవారీ చందా)</h2>
        <details>
          <summary>18 నుంచి 40 ఏళ్ళ చార్ట్ చూపించు</summary>
          <div class="table-wrap">
          <table class="simple">
            <tr><th>వయసు</th><th>₹1,000</th><th>₹2,000</th><th>₹3,000</th><th>₹4,000</th><th>₹5,000</th></tr>
{apy_rows}
          </table>
          </div>
        </details>

        <div class="note">ఈ కాలిక్యులేటర్ అధికారిక నెలవారీ చందా చార్ట్‌ను వాడుతుంది. పింఛన్ మొత్తానికి కేంద్ర ప్రభుత్వం హామీ ఇస్తుంది. 1 అక్టోబర్ 2022 నుంచి ఆదాయపు పన్ను కట్టేవారు APYలో చేరలేరు.</div>
        <p>పథకం గురించి ఇంకా తెలుసుకోవాలా? మా <a href="/te/schemes/atal-pension-yojana/">అటల్ పెన్షన్ యోజన గైడ్</a> చదవండి.</p>
      </article>
    </div>
    <script>
      (function () {{
        var CHART = {json.dumps(APY_CHART)};
        var PENSIONS = [1000, 2000, 3000, 4000, 5000];
        var CORPUS = ["₹1.7 లక్షలు", "₹3.4 లక్షలు", "₹5.1 లక్షలు", "₹6.8 లక్షలు", "₹8.5 లక్షలు"];
        var ageEl = document.getElementById('age'), penEl = document.getElementById('pension');
        var out = document.getElementById('result'), cmp = document.getElementById('compare');
        function inr(n) {{ return '₹' + Math.round(n).toLocaleString('en-IN'); }}
        function render() {{
          var age = parseInt(ageEl.value, 10);
          if (isNaN(age) || age < 18 || age > 40) {{
            out.innerHTML = '<strong>18 నుంచి 40 మధ్య వయసు ఇవ్వండి.</strong> ఈ వయసులో మాత్రమే APYలో చేరవచ్చు.';
            cmp.innerHTML = '';
            return;
          }}
          var i = parseInt(penEl.value, 10), m = CHART[age][i][0], years = 60 - age;
          out.innerHTML =
            '<div class="big">' + inr(m) + ' <small>నెలకు</small></div>' +
            '<p>జీవితాంతం <strong>నెలకు ' + inr(PENSIONS[i]) + '</strong> పింఛన్ రావాలంటే <strong>' + years + ' ఏళ్ళు</strong> (వయసు ' + age + ' నుంచి 60 వరకు) ప్రతి నెలా ఇంత కట్టాలి.</p>' +
            '<ul><li>మీరు కట్టే మొత్తం: సుమారు <strong>' + inr(m * 12 * years) + '</strong></li>' +
            '<li>మీ తర్వాత మీ భార్య/భర్తకు అదే పింఛన్ వస్తుంది.</li>' +
            '<li>మీ ఇద్దరి తర్వాత మీ నామినీకి <strong>' + CORPUS[i] + '</strong> వస్తుంది.</li></ul>';
          var h = '<tr><th>పింఛన్</th><th>నెలకు</th><th>3 నెలలకు</th><th>6 నెలలకు</th></tr>';
          for (var k = 0; k < 5; k++) {{
            var v = CHART[age][k];
            h += '<tr' + (k === i ? ' class="hl"' : '') + '><td>' + inr(PENSIONS[k]) + '</td><td>' + inr(v[0]) + '</td><td>' + inr(v[1]) + '</td><td>' + inr(v[2]) + '</td></tr>';
          }}
          cmp.innerHTML = h;
        }}
        ageEl.addEventListener('input', render);
        penEl.addEventListener('change', render);
        render();
      }})();
    </script>
''' + footer("te"))

write("te/tools/sukanya-samriddhi-calculator/index.html",
    head(page_title("సుకన్య సమృద్ధి కాలిక్యులేటర్: మెచ్యూరిటీ మొత్తం"),
         "సుకన్య సమృద్ధి యోజన కాలిక్యులేటర్ తెలుగులో: ఏటా జమ చేసే మొత్తం ఇస్తే ప్రస్తుత 8.2% వడ్డీతో మెచ్యూరిటీ మొత్తం, మొత్తం వడ్డీ, ఏడాది వారీ పెరుగుదల చూపిస్తుంది.",
         "/te/tools/sukanya-samriddhi-calculator/", lang="te",
         alternates={"en": "/tools/sukanya-samriddhi-calculator/", "te": "/te/tools/sukanya-samriddhi-calculator/"},
         image=og_card("sukanya-samriddhi-calculator", "సుకన్య సమృద్ధి కాలిక్యులేటర్", "👧", "ఉచిత కాలిక్యులేటర్",
                       [("వడ్డీ", "8.2% (జనవరి–మార్చి 2027)"), ("డిపాజిట్", "ఏటా ₹250–₹1.5 లక్షలు"), ("చూపేది", "మెచ్యూరిటీ మొత్తం")], lang="te",
                       foot="ఉచితం · సైన్-అప్ అవసరం లేదు · ఏ ఫోన్‌లోనైనా"))
    + nav("tools", lang="te") + '''
    <div class="narrow">
      <p class="crumbs"><a href="/">హోమ్</a> › <a href="/te/schemes/">తెలుగు పథకాలు</a> › సుకన్య సమృద్ధి కాలిక్యులేటర్</p>
      <article>
        <header class="article-head">
        <h1>సుకన్య సమృద్ధి యోజన కాలిక్యులేటర్</h1>
        <p class="lede">21 ఏళ్ళ తర్వాత మెచ్యూర్ అయ్యేటప్పుడు సుకన్య సమృద్ధి ఖాతా ఎంతకు పెరగవచ్చో చూడండి.</p>
        </header>
        <p class="lang-switch"><a href="/tools/sukanya-samriddhi-calculator/" lang="en">Use in English</a></p>''' + share_bar("/te/tools/sukanya-samriddhi-calculator/", "సుకన్య సమృద్ధి కాలిక్యులేటర్: మీ కూతురి SSY ఖాతా 21 ఏళ్ళలో ఎంత అవుతుందో చూడండి.", "te") + '''

        <div class="calc">
          <label>ఏటా జమ (₹250 నుంచి ₹1,50,000)
            <input type="number" id="dep" min="250" max="150000" step="50" value="60000" inputmode="numeric">
          </label>
          <label>ఖాతా తెరిచే సంవత్సరం
            <input type="number" id="start" min="2015" max="2040" value="2026" inputmode="numeric">
          </label>
          <label>వడ్డీ రేటు (ఏడాదికి %)
            <input type="number" id="rate" min="1" max="15" step="0.1" value="8.2" inputmode="decimal">
          </label>
        </div>
        <p class="muted" style="font-size:0.9rem">జనవరి–మార్చి 2027కు అధికారిక రేటు 8.2%. ప్రభుత్వం ప్రతి త్రైమాసికం సమీక్షిస్తుంది.</p>

        <div class="result" id="result" aria-live="polite"></div>

        <details>
          <summary>ఏడాది వారీ పెరుగుదల చూపించు</summary>
          <div class="table-wrap"><table class="simple" id="years"></table></div>
        </details>

        <div class="note">ఇది అంచనా మాత్రమే. 15 ఏళ్ళు ప్రతి ఆర్థిక సంవత్సరం మొదట్లో అదే మొత్తం జమ చేస్తారని, 21 ఏళ్ళూ వడ్డీ రేటు అలాగే ఉంటుందని తీసుకుంటుంది. అసలు మొత్తం భవిష్యత్ వడ్డీ రేట్లు, మీరు జమ చేసే సమయాన్ని బట్టి మారుతుంది. వడ్డీ, మెచ్యూరిటీ మొత్తంపై పన్ను ఉండదు.</div>
        <p>SSY గురించి కొత్తా? మా <a href="/te/schemes/sukanya-samriddhi-yojana/">సుకన్య సమృద్ధి యోజన గైడ్</a> చదవండి.</p>
      </article>
    </div>
    <script>
      (function () {
        var dep = document.getElementById('dep'), start = document.getElementById('start'), rate = document.getElementById('rate');
        var out = document.getElementById('result'), yrs = document.getElementById('years');
        function inr(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
        function render() {
          var d = parseFloat(dep.value), r = parseFloat(rate.value) / 100, s = parseInt(start.value, 10);
          if (isNaN(d) || d < 250 || d > 150000) {
            out.innerHTML = '<strong>ఏటా జమ ₹250 నుంచి ₹1,50,000 మధ్య ఇవ్వండి.</strong>';
            yrs.innerHTML = ''; return;
          }
          if (isNaN(r) || r <= 0 || isNaN(s)) { out.innerHTML = '<strong>సంవత్సరం, వడ్డీ రేటు సరిచూడండి.</strong>'; yrs.innerHTML = ''; return; }
          var bal = 0, paid = 0, rows = '<tr><th>ఏడాది</th><th>జమ</th><th>వడ్డీ</th><th>బ్యాలెన్స్</th></tr>';
          for (var y = 0; y < 21; y++) {
            var add = y < 15 ? d : 0; bal += add; paid += add;
            var intr = bal * r; bal += intr;
            rows += '<tr><td>' + (y + 1) + ' (' + (s + y) + '-' + String(s + y + 1).slice(2) + ')</td><td>' + (add ? inr(add) : '—') + '</td><td>' + inr(intr) + '</td><td>' + inr(bal) + '</td></tr>';
          }
          out.innerHTML =
            '<div class="big">' + inr(bal) + ' <small>మెచ్యూరిటీకి</small></div>' +
            '<ul><li>మీరు జమ చేసేది: 15 ఏళ్ళలో <strong>' + inr(paid) + '</strong></li>' +
            '<li>వచ్చే వడ్డీ: <strong>' + inr(bal - paid) + '</strong></li>' +
            '<li>ఖాతా మెచ్యూర్ అయ్యే సంవత్సరం: <strong>' + (s + 21) + '</strong></li></ul>';
          yrs.innerHTML = rows;
        }
        [dep, start, rate].forEach(function (el) { el.addEventListener('input', render); });
        render();
      })();
    </script>
''' + footer("te"))

# ---------------------------------------------------------------- Telugu pages (added 6 Oct 2026)
TE_STATE = {"central": "కేంద్ర ప్రభుత్వ పథకం", "ap": "ఆంధ్రప్రదేశ్ ప్రభుత్వ పథకం", "ts": "తెలంగాణ ప్రభుత్వ పథకం"}
TE_STATE_SHORT = {"central": "కేంద్రం", "ap": "ఆంధ్రప్రదేశ్", "ts": "తెలంగాణ"}

def article_te(s, t):
    slug = s["slug"]
    facts_html = "\n".join(f'        <div class="fact"><small>{k}</small><strong>{v}</strong></div>' for k, v in t["facts"])
    faq_html = "\n".join(f'      <details><summary>{q}</summary><p>{a}</p></details>' for q, a in t["faqs"])
    src_html = "\n".join(f'        <li><a href="{u}" target="_blank" rel="noopener">{n}</a></li>' for n, u in SOURCES[slug])
    ld = {
        "@context": "https://schema.org", "@type": "Article", "inLanguage": "te",
        "headline": t["name"], "dateModified": guide_iso(slug),
        "author": {"@type": "Organization", "name": "Kramavriddhi"},
        "publisher": {"@type": "Organization", "name": "Kramavriddhi"},
        "mainEntityOfPage": f"https://kramavriddhi.com/te/schemes/{slug}/",
    }
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": "te",
              "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t["faqs"]]}
    extra = ('\n  <script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>'
             + '\n  <script type="application/ld+json">' + json.dumps(faq_ld, ensure_ascii=False) + '</script>')
    alts = {"en": f"/schemes/{slug}/", "te": f"/te/schemes/{slug}/"}
    img = og_card(slug, t["short"], s["icon"], TE_STATE[st(s)], t["facts"][:3], lang="te")
    path = f"/te/schemes/{slug}/"
    return (head(page_title(SEO_TE.get(slug, f'{t["name"]}: అర్హత, లబ్ధి, దరఖాస్తు విధానం')), t["description"],
                 path, extra, lang="te", alternates=alts, image=img, og_type="article")
        + nav("schemes", lang="te") + f'''
    <div class="narrow">
      <p class="crumbs"><a href="/">హోమ్</a> › <a href="/te/schemes/">తెలుగు పథకాలు</a> › {t["short"]}</p>
      <article>
        <header class="article-head">
        <h1>{t["name"]}</h1>
        <p class="lede">{t["lede"]}</p>
        </header>
        <div class="meta"><span>చివరిగా అప్‌డేట్ చేసింది: {nice_date(guide_iso(slug), "te")}</span><span>{TE_STATE[st(s)]}</span><span>{t["cat_label"]}</span></div>
        <p class="lang-switch"><a href="/schemes/{slug}/" lang="en">Read in English</a></p>

        <div class="facts">
{facts_html}
        </div>{share_bar(path, t["description"], "te")}
{t["body"]}
        <h2>తరచుగా అడిగే ప్రశ్నలు</h2>
{faq_html}
{share_bar(path, t["description"], "te", big=True)}

        <h2>మూలాలు (Sources)</h2>
        <ul class="sources">
{src_html}
        </ul>
        <div class="note">ఈ గైడ్ సాధారణ సమాచారం కోసం మాత్రమే. పథకం నిబంధనలు, మొత్తాలు, తేదీలు మారవచ్చు. దరఖాస్తు చేసే ముందు అధికారిక పోర్టల్‌లో తప్పకుండా సరిచూసుకోండి. క్రమవృద్ధికి భారత ప్రభుత్వంతో గానీ, ఏ రాష్ట్ర ప్రభుత్వంతో గానీ సంబంధం లేదు.</div>
      </article>
    </div>
''' + footer("te"))

for slug, t in TE.items():
    write(f"te/schemes/{slug}/index.html", article_te(BY_SLUG[slug], t))

def te_card(s, t):
    return f'''        <a class="card" href="/te/schemes/{s["slug"]}/" lang="te">

          <h3>{t["name"]}</h3>
          <p>{t["lede"].split(". ")[0].split("। ")[0]}.</p>
          <div class="tags"><span class="tag state">{TE_STATE_SHORT[st(s)]}</span><span class="tag">{t["cat_label"]}</span></div>
        </a>
'''

# ---- Telugu collection pages (added 15 Oct 2026). Scheme lists come from COLL, shared with the English pages.
TE_COLL = {
    "for-women": dict(
        title="బాలికలు, మహిళలకు ప్రభుత్వ పథకాలు: ఏపీ, తెలంగాణ",
        desc="బాలికలు, మహిళల కోసం ప్రభుత్వ పథకాలన్నీ ఒకే చోట: స్కాలర్‌షిప్‌లు, కూతుళ్ళ కోసం పొదుపు, స్వయం ఉపాధి రుణాలు, SHG సాయం, ఉచిత బస్సు, గ్యాస్, పెళ్ళి సాయం, పింఛన్లు. కేంద్రం, ఏపీ, తెలంగాణ.",
        crumb="బాలికలు & మహిళలకు", icon="👩", h1="బాలికలు & మహిళలకు పథకాలు",
        lede="కేంద్ర ప్రభుత్వం, ఆంధ్రప్రదేశ్, తెలంగాణ ఇచ్చే స్కాలర్‌షిప్‌లు, పొదుపు, వ్యాపార రుణాలు, రోజువారీ సాయం, అన్నీ ఒకే చోట.",
        share="బాలికలు, మహిళల కోసం ప్రభుత్వ పథకాలు ఒకే చోట: స్కాలర్‌షిప్‌లు, పొదుపు, వ్యాపార రుణాలు, SHG సాయం, ఇంకా.",
        og=("బాలికలు, మహిళలకు పథకాలు", [("ఇందులో", "స్కాలర్‌షిప్‌లు, పొదుపు, రుణాలు"), ("ఇంకా", "SHG సాయం, ఉచిత బస్సు"), ("ఎక్కడివి", "కేంద్రం, ఏపీ, తెలంగాణ")]),
        groups=[("చదువు", "బడి నుంచి సాంకేతిక డిగ్రీల వరకు అమ్మాయిల చదువుకు సాయం."),
                ("స్వయం ఉపాధి & వ్యాపారం", "సంపాదించాలనుకునే మహిళలకు రుణాలు, శిక్షణ, సహాయం."),
                ("రోజువారీ సాయం", "మహిళలు, వారి కుటుంబాలకు ప్రయాణం, వంట గ్యాస్, పెళ్ళి సాయం, పింఛన్లు, ఇళ్ళ సాయం.")],
        notes={1: '<div class="note"><strong>మళ్ళీ ప్రారంభిస్తున్నారు:</strong> <strong>స్టాండ్-అప్ ఇండియా</strong> (మహిళలు, ఎస్సీ/ఎస్టీ వ్యాపారవేత్తలకు ₹10 లక్షలు–₹1 కోటి బ్యాంకు రుణాలు) మార్చి 2025తో ముగిసింది, కొత్త రూపంలో సిద్ధం చేస్తున్నట్లు మార్చి 2026లో ప్రభుత్వం ప్రకటించింది. <strong>PMEGP</strong> (కొత్త వ్యాపారాలకు సబ్సిడీ, మహిళలకు ఎక్కువ సబ్సిడీ) 31 మార్చి 2026 వరకు నడిచింది, పొడిగింపు పరిశీలనలో ఉంది. కొత్త నిబంధనలు ప్రకటించగానే పూర్తి గైడ్‌లు ఇస్తాం.</div>'},
        end='<p style="margin:8px 0 40px">ఇవి కూడా చూడండి: <a href="/te/schemes/for-youth/">యువతకు అవకాశాలు</a> · <a href="/te/schemes/for-men/">అబ్బాయిలు & పురుషులకు పథకాలు</a></p>'),
    "for-youth": dict(
        title="యువతకు ప్రభుత్వ పథకాలు: ఉద్యోగాలు, ఇంటర్న్‌షిప్‌లు, నైపుణ్యాలు",
        desc="యువతీ యువకులకు ప్రభుత్వ అవకాశాలు: జీతంతో ఇంటర్న్‌షిప్‌లు, అగ్నివీర్ ఉద్యోగాలు, ఉచిత నైపుణ్య శిక్షణ, వృత్తి, వ్యాపార రుణాలు, పొదుపు, బీమా. కేంద్రం, ఏపీ, తెలంగాణ.",
        crumb="యువతకు", icon="🧑‍💼", h1="యువతకు అవకాశాలు",
        lede="జీతంతో ఇంటర్న్‌షిప్‌లు, రక్షణ దళాల ఉద్యోగాలు, ఉచిత నైపుణ్య శిక్షణ, సొంత పని మొదలుపెట్టడానికి సాయం: యువతకు ప్రభుత్వ అవకాశాలన్నీ ఒకే చోట.",
        share="యువతకు ప్రభుత్వ అవకాశాలు: జీతంతో ఇంటర్న్‌షిప్‌లు, అగ్నివీర్, ఉచిత నైపుణ్య శిక్షణ, వ్యాపార రుణాలు.",
        og=("యువతకు అవకాశాలు", [("ఇందులో", "ఇంటర్న్‌షిప్‌లు, అగ్నివీర్"), ("ఇంకా", "ఉచిత నైపుణ్య శిక్షణ"), ("ఎక్కడివి", "కేంద్రం, ఏపీ, తెలంగాణ")]),
        groups=[("ఉద్యోగాలు & ఇంటర్న్‌షిప్‌లు", "చదువుతూ సంపాదించండి, లేదా దేశానికి సేవ చేయండి."),
                ("నైపుణ్యాలు & చదువు", "మీ కెరీర్ కోసం ఉచిత శిక్షణ, స్కాలర్‌షిప్‌లు."),
                ("సొంత పని మొదలుపెట్టండి", "మీ సొంత వ్యాపారం లేదా వృత్తికి రుణాలు, సహాయం."),
                ("మీ భవిష్యత్తుకు భద్రత", "ముందే మొదలుపెట్టడానికి తక్కువ ఖర్చుతో పొదుపు, పింఛన్, బీమా.")],
        notes={2: '<div class="note"><strong>మళ్ళీ ప్రారంభిస్తున్నారు:</strong> <strong>స్టాండ్-అప్ ఇండియా</strong>, <strong>PMEGP</strong> (కొత్త వ్యాపారాలకు సబ్సిడీ రుణాలు)ను ప్రభుత్వం పునరుద్ధరిస్తోంది. కొత్త నిబంధనలు ప్రకటించగానే గైడ్‌లు ఇస్తాం. <a href="/te/schemes/for-women/">బాలికలు & మహిళలకు పథకాలు చూడండి</a></div>'},
        end='<p style="margin:8px 0 40px">ఇవి కూడా చూడండి: <a href="/te/schemes/for-women/">బాలికలు & మహిళలకు పథకాలు</a> · <a href="/te/schemes/for-men/">అబ్బాయిలు & పురుషులకు పథకాలు</a></p>'),
    "for-men": dict(
        title="అబ్బాయిలు, పురుషులకు పథకాలు: చదువు, ఉద్యోగం, రుణాలు",
        desc="అబ్బాయిలు, పురుషులకు ఉపయోగపడే ప్రభుత్వ పథకాలు: కాలేజీ స్కాలర్‌షిప్‌లు, మొదటి ఉద్యోగ ప్రోత్సాహకం, ఇంటర్న్‌షిప్‌లు, అగ్నివీర్, ఈ-శ్రమ్, కార్మికుల పింఛన్, వీధి వ్యాపారుల రుణాలు, నేతన్నలు, మత్స్యకారులు, డ్రైవర్లకు సాయం.",
        crumb="అబ్బాయిలు & పురుషులకు", icon="👨", h1="అబ్బాయిలు & పురుషులకు పథకాలు",
        lede="చాలా ప్రభుత్వ పథకాలు అందరికీ వర్తిస్తాయి. చదువు, మొదటి ఉద్యోగం, పని, వ్యాపారం, కుటుంబం: జీవితంలోని ప్రతి దశలో అబ్బాయిలు, పురుషులకు ఎక్కువగా ఉపయోగపడే పథకాలను ఈ పేజీ ఒకే చోట చూపిస్తుంది.",
        share="అబ్బాయిలు, పురుషులకు ప్రభుత్వ పథకాలు: కాలేజీ స్కాలర్‌షిప్‌లు, మొదటి ఉద్యోగ ప్రోత్సాహకం, కార్మికుల పింఛన్, వ్యాపారుల రుణాలు, ఇంకా.",
        og=("అబ్బాయిలు, పురుషులకు పథకాలు", [("చదువు", "స్కాలర్‌షిప్‌లు, నైపుణ్యాలు"), ("పని", "మొదటి ఉద్యోగం, ఈ-శ్రమ్, పింఛన్"), ("వ్యాపారం", "వ్యాపారులు, కళాకారులకు రుణాలు")]),
        groups=[("చదువు & నైపుణ్యాలు", "విద్యార్థులు, యువతకు స్కాలర్‌షిప్‌లు, ఉచిత శిక్షణ."),
                ("మొదటి ఉద్యోగం & కెరీర్", "జీతంతో ఇంటర్న్‌షిప్‌లు, మొదటి ఉద్యోగ ప్రోత్సాహకం, రక్షణ దళాల కెరీర్."),
                ("కార్మికులు & కూలీలు", "రోజువారీ కూలీలు, అసంఘటిత కార్మికులకు నమోదు, పింఛన్, బీమా."),
                ("సొంత వ్యాపారం, వృత్తులు & డ్రైవర్లు", "వీధి వ్యాపారులు, కళాకారులు, నేతన్నలు, మత్స్యకారులు, డ్రైవర్లు, చిన్న వ్యాపారులకు రుణాలు, సహాయం."),
                ("రైతులు", "రైతు కుటుంబాలకు ఆదాయ సాయం, పంటల బీమా."),
                ("ఆరోగ్యం & కుటుంబం", "మీ కుటుంబానికి ఉచిత వైద్యం, పొదుపు.")],
        notes={},
        end='<p style="margin:8px 0 40px">ఇవి కూడా చూడండి: <a href="/te/schemes/for-youth/">యువతకు అవకాశాలు</a> · <a href="/te/schemes/for-women/">బాలికలు & మహిళలకు పథకాలు</a></p>'),
}

def coll_group_te(title, intro, slugs):
    cards = "".join(te_card(BY_SLUG[x], TE[x]) if x in TE else scheme_card(BY_SLUG[x]) for x in slugs if x in BY_SLUG)
    return f"""
    <section class="group">
      <div class="section-head">
        <h2>{title}</h2>
        <p>{intro}</p>
      </div>
      <div class="grid">
{cards}      </div>
    </section>
"""

for page, c in TE_COLL.items():
    assert len(c["groups"]) == len(COLL[page]), page
    path = f"/te/schemes/{page}/"
    img = og_card(page, c["og"][0], c["icon"], "సంకలనం", c["og"][1], lang="te", foot="సులభమైన గైడ్‌లు · కేంద్రం, ఏపీ, తెలంగాణ")
    groups_html = ""
    for i, (title, intro) in enumerate(c["groups"]):
        groups_html += coll_group_te(title, intro, COLL[page][i]) + c["notes"].get(i, "")
    write(f"te/schemes/{page}/index.html",
        head(page_title(c["title"]), c["desc"], path, lang="te",
             alternates={"en": f"/schemes/{page}/", "te": path}, image=img)
        + nav("schemes", lang="te") + f'''
    <p class="crumbs"><a href="/">హోమ్</a> › <a href="/te/schemes/">తెలుగు పథకాలు</a> › {c["crumb"]}</p>
    <header class="page-head">
      <h1>{c["h1"]}</h1>
      <p>{c["lede"]}</p>
      <p class="lang-switch"><a href="/schemes/{page}/" lang="en">Read in English</a></p>{share_bar(path, c["share"], "te")}
    </header>
    <a class="cta" href="/te/tools/scheme-eligibility-checker/"><div><strong>మీకు ఏవి వర్తిస్తాయో చూడండి</strong><br><span class="muted" style="font-size:0.9rem">మా అర్హత చెకర్‌లో కొన్ని ప్రశ్నలకు సమాధానం ఇవ్వండి.</span></div></a>
{groups_html}    {c["end"]}
''' + footer("te"))

te_items = [x for x in DISPLAY if x["slug"] in TE]
write("te/schemes/index.html",
    head(page_title("తెలుగులో ప్రభుత్వ పథకాలు: కేంద్రం, ఏపీ, తెలంగాణ"),
         "కేంద్ర, ఆంధ్రప్రదేశ్, తెలంగాణ ప్రభుత్వ పథకాల సులభమైన తెలుగు గైడ్‌లు: అర్హత, లబ్ధి, పత్రాలు, దరఖాస్తు విధానం.",
         "/te/schemes/", lang="te", alternates={"en": "/schemes/", "te": "/te/schemes/"})
    + nav("schemes", lang="te") + f'''
    <p class="crumbs"><a href="/">హోమ్</a> › తెలుగులో పథకాలు</p>
    <header class="page-head">
      <h1>ప్రభుత్వ పథకాలు, సులభమైన తెలుగులో</h1>
      <p>కేంద్ర ప్రభుత్వ, ఆంధ్రప్రదేశ్, తెలంగాణ పథకాల గురించి స్పష్టమైన గైడ్‌లు: ఎవరు అర్హులు, ఏం లభిస్తుంది, ఏ పత్రాలు కావాలి, అధికారిక పోర్టల్‌లో ఎలా దరఖాస్తు చేయాలి.</p>
      <p class="lang-switch"><a href="/schemes/" lang="en">All schemes in English</a> &nbsp;·&nbsp; <a href="/te/updates/">తాజా సమాచారం &amp; చివరి తేదీలు</a></p>
    </header>
    <a class="cta" href="/te/schemes/for-women/"><div><strong>బాలికలు & మహిళలకు పథకాలు</strong><br><span class="muted" style="font-size:0.9rem">స్కాలర్‌షిప్‌లు, వ్యాపార రుణాలు, SHG సాయం, ఉచిత బస్సు, ఇంకా.</span></div></a>
    <a class="cta" href="/te/schemes/for-youth/"><div><strong>యువతకు అవకాశాలు</strong><br><span class="muted" style="font-size:0.9rem">జీతంతో ఇంటర్న్‌షిప్‌లు, అగ్నివీర్, ఉచిత నైపుణ్య శిక్షణ, రుణాలు.</span></div></a>
    <a class="cta" href="/te/schemes/for-men/"><div><strong>అబ్బాయిలు & పురుషులకు పథకాలు</strong><br><span class="muted" style="font-size:0.9rem">స్కాలర్‌షిప్‌లు, మొదటి ఉద్యోగం, కార్మికుల పింఛన్, వ్యాపారుల రుణాలు.</span></div></a>
    <a class="cta" href="/te/tools/scheme-eligibility-checker/"><div><strong>మీకు ఏ పథకాలు వర్తిస్తాయో తెలియదా?</strong><br><span class="muted" style="font-size:0.9rem">కొన్ని ప్రశ్నలకు సమాధానం ఇచ్చి మీకు సరిపోయే పథకాలు చూడండి.</span></div></a>
    <div class="grid">
{"".join(te_card(x, TE[x["slug"]]) for x in te_items)}    </div>
    <p class="soon-list"><strong>త్వరలో:</strong> మరిన్ని ఆంధ్రప్రదేశ్, తెలంగాణ, కేంద్ర పథకాలు. మా గైడ్‌లన్నీ ఇప్పుడు తెలుగులోనూ ఉన్నాయి.</p>
    <div class="note" style="margin-top:32px">క్రమవృద్ధి ఒక స్వతంత్ర సమాచార వెబ్‌సైట్, ప్రభుత్వ వెబ్‌సైట్ కాదు. మేము మీ ఆధార్, బ్యాంకు వివరాలు లేదా ఎలాంటి ఫీజు అడగము. ఎల్లప్పుడూ గైడ్‌లో ఇచ్చిన అధికారిక పోర్టల్‌లోనే దరఖాస్తు చేయండి.</div>
    <div style="height:40px"></div>
''' + footer("te"))

# ---------------------------------------------------------------- games (added 6 Oct 2026)
GAMES = [
    dict(slug="rex-adventure", name="Rex's Big Adventure", emoji="🦖",
         summary="Four dinosaur storybooks in one game. Run and roar, find lost things, solve star riddles, and light the sky in little dreams. Play right in your browser.",
         tags=["Adventure", "For kids", "Free"]),
]
def game_card(x):
    tags = "".join(f'<span class="tag">{t}</span>' for t in x["tags"])
    return f"""        <a class="card game" href="/games/{x["slug"]}/">

          <h3>{x["name"]}</h3>
          <p>{x["summary"]}</p>
          <div class="tags">{tags}</div>
          <span class="btn primary" style="align-self:flex-start;margin-top:6px">Play now</span>
        </a>
"""
write("games/index.html",
    head("Free Online Games | Kramavriddhi", "Free games to play in your browser, made by Kramavriddhi. No download needed.", "/games/")
    + nav("games") + f"""
    <p class="crumbs"><a href="/">Home</a> › <a href="/apps/">Apps</a> › Games</p>
    <header class="page-head">
      <h1>Play free games</h1>
      <p>Simple, fun games made by Kramavriddhi. They run right in your browser on phone or computer, with no download or sign-up.</p>
    </header>
    <div class="grid">
{"".join(game_card(x) for x in GAMES)}    </div>
    <p class="soon-list"><strong>More games coming soon.</strong></p>
    <div style="height:40px"></div>
""" + FOOTER)

# ---------------------------------------------------------------- latest updates & deadlines (added 8 Oct 2026)
# Newest first. kind: "deadline" | "expected" | "news" | "rate". until = last useful day (YYYY-MM-DD) for deadlines.
UPDATES = [
    dict(kind="news", date="2 Jan 2027",
         title="Pragati and Central Sector scholarships closed on 31 December",
         text="The National Scholarship Portal (checked 2 January) shows student applications for 2026-27 closed on 31 December 2026, with no extension. If you applied, ask your college to verify your application by 15 January 2027.",
         link="/schemes/central-sector-scholarship/"),
    dict(kind="news", date="2 Jan 2027",
         title="AP Rabi crop insurance enrolment has closed",
         text="Paddy enrolment under PM Fasal Bima Yojana closed on 31 December; other Rabi crops closed on 15 December. We found no official extension as of 2 January. Ask your Rythu Seva Kendram if you have a doubt.",
         link="/schemes/pm-fasal-bima-yojana/"),
    dict(kind="rate", date="2 Jan 2027",
         title="Sukanya Samriddhi interest stays at 8.2% for Jan–Mar 2027",
         text="News reports of 31 December say the Finance Ministry kept small savings rates unchanged for January to March 2027.",
         link="/schemes/sukanya-samriddhi-yojana/"),
    dict(kind="deadline", date="28 Dec 2026", until="2027-01-05",
         title="AP Auto Driver Sevalo 2026-27: e-KYC 1–5 January, launch planned 10 January",
         text="New applications for ₹15,000 closed on 24 December 2026; we found no report of an extension. Eligible drivers must do e-KYC from 1 to 5 January 2027. The final list is due on 6–7 January and the launch is planned for 10 January (news reports; the payment is not yet confirmed). Ask at your village or ward secretariat. It is free: never pay anyone or share your OTP.",
         link="/schemes/ap-auto-drivers-sevalo/"),
    dict(kind="news", date="28 Dec 2026",
         title="AP: ₹20,000 for poor families who lost their main earner",
         text="On 26 December the AP government said it gives a one-time ₹20,000 to BPL families whose main earner, aged 18 to 60, died on or after 1 April 2026, from natural causes or an accident (news reports, G.O.Ms.No.168 of 5 November). This is the old National Family Benefit Scheme, now called PM Parivar Labh Yojana. A person who was getting an NTR Bharosa pension is not counted as the main earner. The form is on the NTR Bharosa pension portal; give it at the RDO office with the death certificate and the Aadhaar cards of the person who died and the applicant. Only 10,906 families are targeted in 2026-27, so applying does not guarantee the money. Never pay an agent or share your OTP.",
         link="/schemes/andhra-pradesh/"),
    dict(kind="news", date="28 Dec 2026",
         title="PM-KISAN: tighter checks using ration card data (reported)",
         text="News reports of 27 December say the Centre will also use ration card data to check new and existing PM-KISAN farmers, and that a family may be left out if any one member pays income tax. We have not found the official order. The PM-KISAN website does say that payments in some suspected cases are held back until physical verification. Check Know Your Status on pmkisan.gov.in.",
         link="/schemes/pm-kisan/"),
    dict(kind="news", date="28 Dec 2026",
         title="Indiramma Atmiya Bharosa: rules still to be decided by the Cabinet",
         text="On 23 December, Minister Seethakka told the Telangana Assembly that the State Cabinet will discuss the ₹12,000 a year for landless farm labour families and finalise how to implement it (news reports). No date was given, and we found no payment since early 2025.",
         link="/schemes/ts-indiramma-atmiya-bharosa/"),
    dict(kind="news", date="23 Nov 2026",
         title="Telangana: one crore Indiramma sarees for women, distribution under way",
         text="News reports say distribution of one crore sarees began on 19 November. The village phase was reported to end on 9 December; towns and cities get theirs in a second phase planned for 1 to 8 March. Collect yours from your ward or village distribution point; it is free, so never pay anyone. Details are from news reports, not an official notice.",
         link="/schemes/telangana/"),
    dict(kind="news", date="28 Dec 2026",
         title="Telangana: ₹5 lakh family life insurance launched on 19 November",
         text="News reports say Chief Minister Revanth Reddy launched Indiramma Kutumba Jeevitha Bima at Siddipet on 19 November: a ₹5 lakh life cover for one earning member of each family (age 18 to 59, checked against the date of birth on Aadhaar), with the premium paid by the government. A 21 November report says the Planning Department issued enrolment guidelines: month-long camps at gram panchayats and urban wards, one application per ration card, and you need Aadhaar, ration card and mobile number; you can name more than one nominee. The camps were to end on 18 December, and as of 28 December we found no report of an extension. If your family is eligible and not registered, ask at your Gram Panchayat or ward office whether you can still enrol. A news report says the government is also thinking of covering families without a ration card; nothing is decided yet. Applying is free: never pay anyone. We have not found the official order, so details may change.",
         link="/schemes/telangana/"),
    dict(kind="expected", date="28 Dec 2026",
         title="Rythu Bharosa Yasangi 2026-27: “within two months”, no date yet",
         text="On 20 December news reports said Agriculture Minister Tummala Nageswara Rao announced that the ₹6,000 per acre Yasangi (Rabi) money will be released within the next two months. He gave no date. Farmers are also being asked to complete Farmer Registry enrolment to receive it; a report says officials were told to finish this by the end of December. Enrol at a MeeSeva centre or CSC, or ask your Agriculture Extension Officer.",
         link="/schemes/ts-rythu-bharosa/"),
    dict(kind="news", date="30 Oct 2026",
         title="PM-KISAN 24th instalment paid on 30 October",
         text="PIB says about ₹18,690 crore reached 9.34 crore farmers, ₹2,000 each. Not received? Check Know Your Status on pmkisan.gov.in (eKYC, land seeding, Aadhaar bank link). The 25th instalment date is not announced.",
         link="/schemes/pm-kisan/"),
    dict(kind="news", date="31 Oct 2026",
         title="Annadata Sukhibhava 2nd instalment paid on 30 October",
         text="News reports say ₹7,000 per family (₹5,000 state + ₹2,000 PM-KISAN) was credited to about 46.86 lakh farmer families. About 17,828 farmers did not get it because of technical problems; ask at your Rythu Seva Kendram.",
         link="/schemes/ap-annadata-sukhibhava/"),
    dict(kind="expected", date="28 Dec 2026",
         title="Thalliki Vandanam 2nd phase: ₹13,000 for new students delayed",
         text="The 2nd phase covers 3,29,201 students: new Class 1 and Inter first-year admissions and those left out in July. The order was issued on 10 October. The money was expected before Dasara. A 29 November report said the local body election code had delayed it and that it was expected in December. As of 28 December it is not officially confirmed as paid.",
         link="/schemes/ap-thalliki-vandanam/"),
    dict(kind="expected", date="15 Oct 2026",
         title="Nethanna Sevalo 2nd phase: ₹25,000 for weavers, date awaited",
         text="36,632 handloom weavers applied for the 2nd phase and the list was to be finalised by 3 October. No payment date has been announced yet.",
         link="/schemes/ap-nethanna-sevalo/"),
    dict(kind="deadline", date="30 Nov 2026", until="2027-03-31",
         title="Deepam-2: December–March free cylinder, book by 31 March",
         text="The August–November period ended on 30 November; a cylinder not booked in it has lapsed. Under the scheme's periods, the December–March free cylinder can be booked from 1 December until 31 March. Book as usual with your gas agency; for problems call 1967.",
         link="/schemes/ap-deepam-2/"),
    dict(kind="news", date="1 Oct 2026",
         title="Telangana: senior citizens' pension still ₹2,016",
         text="The promised increase to ₹4,000 has not been implemented for senior citizens, and they were not part of the 2026 Cheyutha enrolment round.",
         link="/schemes/ts-cheyutha-pension/"),
    dict(kind="news", date="29 Sep 2026",
         title="Telangana plans crop insurance from Yasangi 2026-27",
         text="The state said it will bring back crop insurance from the Yasangi season. No official notification or last date has been issued yet.",
         link="/schemes/pm-fasal-bima-yojana/"),
    dict(kind="rate", date="1 Oct 2026",
         title="Sukanya Samriddhi interest stays at 8.2% for Oct–Dec 2026",
         text="The rate is reviewed every quarter. The next announcement is expected at the end of December.",
         link="/schemes/sukanya-samriddhi-yojana/"),
    dict(kind="expected", date="30 Nov 2026",
         title="Rajiv Yuva Vikasam: 19 November start not confirmed",
         text="The Deputy CM said units up to ₹1 lakh would be supported first, from 19 November 2026. We found no news that sanction letters or money began on that date; a 23 November news report says the scheme is still not implemented and about 16 lakh applicants are waiting. The final beneficiary list is not out. Applying does not guarantee selection.",
         link="/schemes/ts-rajiv-yuva-vikasam/"),
    dict(kind="news", date="1 Sep 2026",
         title="Kalyana Lakshmi and Shaadi Mubarak continue after High Court order",
         text="A Division Bench stayed a single judge's order that had put the marriage-aid schemes on hold. The 1 tola gold promise is still not implemented.",
         link="/schemes/ts-kalyana-lakshmi-shaadi-mubarak/"),
    dict(kind="news", date="31 Jul 2026",
         title="PM-KISAN continued until 2030-31",
         text="The Union Cabinet approved continuing PM-KISAN from 2026-27 to 2030-31 with ₹3.15 lakh crore.",
         link="/schemes/pm-kisan/"),
    dict(kind="news", date="8 Jun 2026",
         title="Ujjwala: ₹300 gas subsidy now on only 4 refills a year",
         text="The Centre cut subsidised Ujjwala refills from 9 to 4 a year, so the subsidy is now up to ₹1,200 a year per household.",
         link="/schemes/pm-ujjwala-yojana/"),
    dict(kind="news", date="8 May 2026",
         title="Telangana: interest-free SHG loans raised to ₹10 lakh",
         text="Under Indira Mahila Shakti, the government now pays interest on SHG bank loans up to ₹10 lakh (earlier ₹5 lakh).",
         link="/schemes/ts-indira-mahila-shakti/"),
    dict(kind="news", date="22 Apr 2026",
         title="PM Internship: final-year students can now apply",
         text="Final-year UG and PG students aged 18–25 can apply with an NOC from their college. Interns get at least ₹9,000 a month.",
         link="/schemes/pm-internship-scheme/"),
]
UPDATES_CHECKED = "28 December 2026"  # change when you re-check the list
KIND_LABEL = {"deadline": "Deadline", "expected": "Expected", "news": "News", "rate": "Rate"}

def update_item(u):
    until = f' data-until="{u["until"]}"' if u.get("until") else ""
    return f"""        <a class="update {u["kind"]}" href="{u["link"]}"{until}>
          <div class="update-top"><span class="update-kind">{KIND_LABEL[u["kind"]]}</span><span class="update-date">{u["date"]}</span></div>
          <h3>{u["title"]}</h3>
          <p>{u["text"]}</p>
        </a>
"""

UPDATES_JS = """
    <script>
      (function () {
        var today = new Date().toISOString().slice(0, 10);
        document.querySelectorAll('.update[data-until]').forEach(function (el) {
          if (el.dataset.until < today) { el.classList.add('past'); var k = el.querySelector('.update-kind'); if (k) k.textContent = 'Closed'; }
        });
      })();
    </script>
"""

write("updates/index.html",
    head(page_title("Scheme Deadlines & Instalment Dates 2026"),
         "Latest government scheme news: application deadlines, expected instalment dates, interest rate changes and new rules for central, Andhra Pradesh and Telangana schemes.",
         "/updates/", alternates={"en": "/updates/", "te": "/te/updates/"},
         image=og_card("updates", "Latest updates & deadlines", "⏰", "Updates",
                       [("Deadlines", "Scholarships, gas & more"), ("Expected", "Instalment dates"), ("Last checked", UPDATES_CHECKED)], foot="Deadlines · Expected payments · New rules"))
    + nav("schemes") + f"""
    <p class="crumbs"><a href="/">Home</a> › Updates</p>
    <header class="page-head">
      <h1>Latest updates &amp; deadlines</h1>
      <p>Important dates, expected payments and new rules for the schemes on Kramavriddhi. We check official sources regularly and update this page.</p>
      <p class="muted" style="font-size:0.9rem">Last checked: {UPDATES_CHECKED}</p>
      <p class="lang-switch"><a href="/te/updates/" lang="te">తెలుగులో చదవండి</a></p>{share_bar("/updates/", "Latest government scheme deadlines and expected payment dates (Central, AP and Telangana) in one place:")}
    </header>
    <div class="updates">
{"".join(update_item(u) for u in UPDATES)}    </div>
    <div class="note" style="margin-top:28px">Dates marked "Expected" are based on past patterns and news reports, not official announcements. Always confirm on the official portal linked in each guide.</div>
    <div style="height:40px"></div>
{UPDATES_JS}""" + FOOTER)

with open(os.path.join(os.path.dirname(__file__), "home_updates.html"), "w", encoding="utf-8") as f:
    f.write("".join(update_item(u) for u in UPDATES[:4]) + "    </div>\n" + UPDATES_JS)


# ---- Telugu updates page (added 18 Oct 2026). Every item in UPDATES needs a Telugu entry here (keyed by the English title).
TE_UPDATES = {
    "Pragati and Central Sector scholarships closed on 31 December": ("ప్రగతి, సెంట్రల్ సెక్టార్ స్కాలర్‌షిప్‌లు 31 డిసెంబర్‌న ముగిశాయి",
        "నేషనల్ స్కాలర్‌షిప్ పోర్టల్ (2 జనవరిన చూశాం) ప్రకారం 2026-27 విద్యార్థుల దరఖాస్తులు 31 డిసెంబర్ 2026న ముగిశాయి; పొడిగింపు లేదు. దరఖాస్తు చేసి ఉంటే, 15 జనవరి 2027 లోపు మీ కాలేజీ పరిశీలించేలా చూసుకోండి."),
    "AP Rabi crop insurance enrolment has closed": ("ఏపీ రబీ పంటల బీమా గడువు ముగిసింది",
        "పీఎం ఫసల్ బీమాలో వరికి 31 డిసెంబర్‌న, ఇతర రబీ పంటలకు 15 డిసెంబర్‌న గడువు ముగిసింది. 2 జనవరి నాటికి అధికారిక పొడిగింపు మాకు కనిపించలేదు. సందేహం ఉంటే రైతు సేవా కేంద్రంలో అడగండి."),
    "Sukanya Samriddhi interest stays at 8.2% for Jan–Mar 2027": ("జనవరి–మార్చి 2027కు సుకన్య సమృద్ధి వడ్డీ 8.2%",
        "జనవరి నుంచి మార్చి 2027 వరకు చిన్న పొదుపు పథకాల వడ్డీ రేట్లను ఆర్థిక మంత్రిత్వ శాఖ మార్చలేదని 31 డిసెంబర్ వార్తలు చెబుతున్నాయి."),
    "Telangana: one crore Indiramma sarees for women, distribution under way": ("తెలంగాణ: మహిళలకు కోటి ఇందిరమ్మ చీరలు, పంపిణీ జరుగుతోంది",
        "వార్తల ప్రకారం కోటి చీరల పంపిణీ 19 నవంబర్‌న మొదలైంది: గ్రామాల దశ 9 డిసెంబర్‌తో ముగిసినట్లు వార్తలు; పట్టణాలు, నగరాల్లో రెండో దశ మార్చి 1–8న. మీ వార్డు లేదా గ్రామ పంపిణీ కేంద్రంలో తీసుకోండి; ఉచితం, ఎవరికీ డబ్బు ఇవ్వకండి. వివరాలు వార్తల నుంచి, అధికారిక ప్రకటన కాదు."),
    "Telangana: ₹5 lakh family life insurance launched on 19 November": ("తెలంగాణ: కుటుంబానికి ₹5 లక్షల జీవిత బీమా 19 నవంబర్‌న ప్రారంభం",
        "వార్తల ప్రకారం ముఖ్యమంత్రి రేవంత్ రెడ్డి 19 నవంబర్‌న సిద్దిపేటలో ఇందిరమ్మ కుటుంబ జీవిత బీమాను ప్రారంభించారు: ప్రతి కుటుంబంలో సంపాదించే ఒకరికి (వయసు 18–59, ఆధార్‌లోని పుట్టిన తేదీ ప్రకారం) ₹5 లక్షల జీవిత బీమా, ప్రీమియం ప్రభుత్వమే కడుతుంది. ప్రణాళికా శాఖ నమోదు మార్గదర్శకాలు ఇచ్చిందని 21 నవంబర్ వార్త చెబుతోంది: గ్రామ పంచాయతీలు, పట్టణ వార్డుల్లో నెల రోజుల శిబిరాలు, రేషన్ కార్డుకు ఒక్క దరఖాస్తే, ఆధార్, రేషన్ కార్డు, మొబైల్ నంబర్ కావాలి; ఒకరికంటే ఎక్కువ నామినీలను పెట్టవచ్చు. శిబిరాలు 18 డిసెంబర్‌తో ముగియాల్సి ఉంది; 28 డిసెంబర్ నాటికి పొడిగింపు వార్త మాకు కనిపించలేదు. మీ కుటుంబం అర్హమై నమోదు కాకపోతే, ఇంకా చేరవచ్చా అని మీ గ్రామ పంచాయతీ లేదా వార్డు కార్యాలయంలో అడగండి. రేషన్ కార్డు లేని కుటుంబాలకు కూడా ఇవ్వాలని ప్రభుత్వం ఆలోచిస్తోందని ఒక వార్త; ఇంకా నిర్ణయం కాలేదు. దరఖాస్తు ఉచితం: ఎవరికీ డబ్బు ఇవ్వకండి. అధికారిక ఉత్తర్వు మాకు దొరకలేదు, వివరాలు మారవచ్చు."),
    "Rythu Bharosa Yasangi 2026-27: “within two months”, no date yet": ("రైతు భరోసా యాసంగి 2026-27: “రెండు నెలల్లో” అన్నారు, తేదీ ఇంకా లేదు",
        "ఎకరానికి ₹6,000 యాసంగి డబ్బును వచ్చే రెండు నెలల్లో విడుదల చేస్తామని వ్యవసాయ మంత్రి తుమ్మల నాగేశ్వరరావు చెప్పారని 20 డిసెంబర్ వార్తలు. తేదీ మాత్రం చెప్పలేదు. ఈ డబ్బు రావాలంటే ఫార్మర్ రిజిస్ట్రీలో నమోదు పూర్తి చేయాలని కూడా రైతులను కోరుతున్నారు; డిసెంబర్ చివరిలోగా పూర్తి చేయాలని అధికారులకు చెప్పారని ఒక వార్త. మీసేవ లేదా CSCలో నమోదు చేసుకోండి, లేదా మీ వ్యవసాయ విస్తరణ అధికారిని అడగండి."),
    "AP: ₹20,000 for poor families who lost their main earner": ("ఏపీ: సంపాదించే వ్యక్తిని కోల్పోయిన పేద కుటుంబాలకు ₹20,000",
        "కుటుంబాన్ని పోషించే 18–60 ఏళ్ళ వ్యక్తి 1 ఏప్రిల్ 2026న లేదా ఆ తర్వాత చనిపోతే (సహజ మరణం లేదా ప్రమాదం), ఆ BPL కుటుంబానికి ఒకేసారి ₹20,000 ఇస్తామని ఏపీ ప్రభుత్వం 26 డిసెంబర్‌న చెప్పింది (వార్తలు, 5 నవంబర్ G.O.Ms.No.168). ఇది పాత జాతీయ కుటుంబ ప్రయోజన పథకమే, ఇప్పుడు పేరు పీఎం పరివార్ లాభ్ యోజన. ఎన్టీఆర్ భరోసా పింఛన్ తీసుకుంటున్న వ్యక్తిని కుటుంబాన్ని పోషించే వ్యక్తిగా లెక్కించరు. ఫారం ఎన్టీఆర్ భరోసా పింఛన్ పోర్టల్‌లో ఉంటుంది; మరణ ధ్రువీకరణ పత్రం, చనిపోయిన వ్యక్తి, దరఖాస్తుదారు ఆధార్ కార్డులతో ఆర్డీఓ కార్యాలయంలో ఇవ్వండి. 2026-27లో 10,906 కుటుంబాలకే లక్ష్యం, కాబట్టి దరఖాస్తు చేసినంత మాత్రాన డబ్బు ఖాయం కాదు. ఏజెంట్లకు డబ్బు ఇవ్వకండి, OTP చెప్పకండి."),
    "PM-KISAN: tighter checks using ration card data (reported)": ("పీఎం కిసాన్: రేషన్ కార్డు వివరాలతో మరింత కఠిన తనిఖీ (వార్తలు)",
        "కొత్త, పాత పీఎం కిసాన్ రైతుల అర్హతను రేషన్ కార్డు వివరాలతో కూడా తనిఖీ చేస్తారని, కుటుంబంలో ఒక్కరు ఆదాయపన్ను కట్టినా ఆ కుటుంబానికి డబ్బు రాకపోవచ్చని 27 డిసెంబర్ వార్తలు చెబుతున్నాయి. అధికారిక ఉత్తర్వు మాకు దొరకలేదు. అనుమానం ఉన్న కొన్ని కేసుల్లో నేరుగా పరిశీలన పూర్తయ్యే వరకు డబ్బు ఆపుతున్నట్లు పీఎం కిసాన్ వెబ్‌సైట్ చెబుతోంది. pmkisan.gov.in లో Know Your Status చూడండి."),
    "Indiramma Atmiya Bharosa: rules still to be decided by the Cabinet": ("ఇందిరమ్మ ఆత్మీయ భరోసా: విధివిధానాలు ఇంకా మంత్రివర్గం నిర్ణయించాలి",
        "భూమిలేని వ్యవసాయ కూలీ కుటుంబాలకు ఏడాదికి ₹12,000 ఇచ్చే పథకంపై రాష్ట్ర మంత్రివర్గం చర్చించి, ఎలా అమలు చేయాలో ఖరారు చేస్తుందని మంత్రి సీతక్క 23 డిసెంబర్‌న తెలంగాణ అసెంబ్లీలో చెప్పారు (వార్తలు). తేదీ చెప్పలేదు. 2025 మొదటి నెలల తర్వాత చెల్లింపు జరిగినట్లు మాకు కనిపించలేదు."),
    "Annadata Sukhibhava 2nd instalment paid on 30 October": ("అన్నదాత సుఖీభవ రెండో విడత 30 అక్టోబర్‌న జమ",
        "ఒక్కో కుటుంబానికి ₹7,000 (రాష్ట్రం ₹5,000 + పీఎం కిసాన్ ₹2,000) సుమారు 46.86 లక్షల రైతు కుటుంబాల ఖాతాల్లో జమ అయిందని వార్తలు చెబుతున్నాయి. సాంకేతిక సమస్యల వల్ల సుమారు 17,828 మందికి రాలేదు; రైతు సేవా కేంద్రంలో అడగండి."),
    "Thalliki Vandanam 2nd phase: ₹13,000 for new students delayed": ("తల్లికి వందనం రెండో విడత: కొత్త విద్యార్థులకు ₹13,000 ఆలస్యం",
        "రెండో విడతలో 3,29,201 మంది విద్యార్థులు: కొత్తగా 1వ తరగతి, ఇంటర్ మొదటి సంవత్సరంలో చేరినవారు, జూలైలో రానివారు. 10 అక్టోబర్‌న ఉత్తర్వు వచ్చింది. దసరా లోపు వస్తుందనుకున్నారు. స్థానిక సంస్థల ఎన్నికల కోడ్ వల్ల ఆలస్యమైందని, డిసెంబర్‌లో రావచ్చని 29 నవంబర్ వార్త చెప్పింది. 28 డిసెంబర్ నాటికి జమ అయినట్లు అధికారిక నిర్ధారణ లేదు."),
    "PM-KISAN 24th instalment paid on 30 October": ("పీఎం కిసాన్ 24వ విడత 30 అక్టోబర్‌న జమ",
        "PIB ప్రకారం 9.34 కోట్ల రైతులకు ఒక్కొక్కరికి ₹2,000 చొప్పున సుమారు ₹18,690 కోట్లు జమ అయ్యాయి. రాలేదా? pmkisan.gov.in లో Know Your Status చూడండి (ఈకేవైసీ, ల్యాండ్ సీడింగ్, ఆధార్ బ్యాంకు లింక్). 25వ విడత తేదీ ఇంకా ప్రకటించలేదు."),
    "AP Auto Driver Sevalo 2026-27: e-KYC 1–5 January, launch planned 10 January": ("ఏపీ ఆటో డ్రైవర్ సేవలో 2026-27: ఈకేవైసీ 1–5 జనవరి, 10 జనవరిన ప్రారంభం (ప్రణాళిక)",
        "₹15,000 కోసం కొత్త దరఖాస్తులు 24 డిసెంబర్ 2026న ముగిశాయి; పొడిగింపు వార్త మాకు కనిపించలేదు. అర్హులైన డ్రైవర్లు 1 నుంచి 5 జనవరి 2027 మధ్య ఈకేవైసీ చేయాలి. తుది జాబితా 6–7 జనవరిన, పథకం ప్రారంభం 10 జనవరిన అని ప్రణాళిక (వార్తలు; చెల్లింపు ఇంకా నిర్ధారణ కాలేదు). మీ గ్రామ లేదా వార్డు సచివాలయంలో అడగండి. ఇది ఉచితం: ఎవరికీ డబ్బు ఇవ్వకండి, OTP చెప్పకండి."),
    "Nethanna Sevalo 2nd phase: ₹25,000 for weavers, date awaited": ("నేతన్నల సేవలో రెండో విడత: నేతన్నలకు ₹25,000, తేదీ కోసం ఎదురుచూపు",
        "రెండో విడతకు 36,632 మంది చేనేత కార్మికులు దరఖాస్తు చేశారు, జాబితా 3 అక్టోబర్ నాటికి ఖరారు కావాలి. చెల్లింపు తేదీ ఇంకా ప్రకటించలేదు."),
    "Deepam-2: December–March free cylinder, book by 31 March": ("దీపం-2: డిసెంబర్–మార్చి ఉచిత సిలిండర్, 31 మార్చి లోపు బుక్ చేయండి",
        "ఆగస్టు–నవంబర్ కాలం 30 నవంబర్‌తో ముగిసింది; అందులో బుక్ చేయని సిలిండర్ పోయింది. పథకం కాలాల ప్రకారం డిసెంబర్–మార్చి ఉచిత సిలిండర్‌ను 1 డిసెంబర్ నుంచి 31 మార్చి వరకు బుక్ చేయవచ్చు. మీ గ్యాస్ ఏజెన్సీలో మామూలుగా బుక్ చేయండి; సమస్యలుంటే 1967కు ఫోన్ చేయండి."),
    "Telangana: senior citizens' pension still ₹2,016": ("తెలంగాణ: వృద్ధుల పింఛన్ ఇంకా ₹2,016",
        "హామీ ఇచ్చిన ₹4,000 పెంపు వృద్ధులకు అమలు కాలేదు, 2026 చేయూత నమోదులో వృద్ధులను చేర్చలేదు."),
    "Telangana plans crop insurance from Yasangi 2026-27": ("యాసంగి 2026-27 నుంచి తెలంగాణలో పంటల బీమా ప్రణాళిక",
        "యాసంగి సీజన్ నుంచి పంటల బీమా మళ్ళీ తెస్తామని ప్రభుత్వం చెప్పింది. అధికారిక నోటిఫికేషన్, చివరి తేదీ ఇంకా రాలేదు."),
    "Sukanya Samriddhi interest stays at 8.2% for Oct–Dec 2026": ("అక్టోబర్–డిసెంబర్ 2026కు సుకన్య సమృద్ధి వడ్డీ 8.2%",
        "వడ్డీ రేటును ప్రతి త్రైమాసికం సమీక్షిస్తారు. తర్వాతి ప్రకటన డిసెంబర్ చివర్లో రావచ్చు."),
    "Rajiv Yuva Vikasam: 19 November start not confirmed": ("రాజీవ్ యువ వికాసం: 19 నవంబర్ ప్రారంభం నిర్ధారణ కాలేదు",
        "₹1 లక్ష వరకు యూనిట్లకు ముందు, 19 నవంబర్ 2026 నుంచి సాయం ఇస్తామని ఉప ముఖ్యమంత్రి చెప్పారు. ఆ రోజున మంజూరు పత్రాలు లేదా డబ్బు మొదలైనట్లు వార్తలు కనపడలేదు; పథకం ఇంకా అమలు కాలేదని, సుమారు 16 లక్షల మంది ఎదురుచూస్తున్నారని 23 నవంబర్ వార్త చెబుతోంది. తుది లబ్ధిదారుల జాబితా రాలేదు. దరఖాస్తు చేసినంత మాత్రాన ఎంపిక కాదు."),
    "Kalyana Lakshmi and Shaadi Mubarak continue after High Court order": ("హైకోర్టు ఉత్తర్వు తర్వాత కళ్యాణ లక్ష్మి, షాదీ ముబారక్ కొనసాగుతున్నాయి",
        "పెళ్ళి సాయం పథకాలను నిలిపిన సింగిల్ జడ్జి ఉత్తర్వుపై డివిజన్ బెంచ్ స్టే ఇచ్చింది. తులం బంగారం హామీ ఇంకా అమలు కాలేదు."),
    "PM-KISAN continued until 2030-31": ("పీఎం కిసాన్ 2030-31 వరకు కొనసాగింపు",
        "₹3.15 లక్షల కోట్లతో 2026-27 నుంచి 2030-31 వరకు పీఎం కిసాన్ కొనసాగింపును కేంద్ర మంత్రివర్గం ఆమోదించింది."),
    "Ujjwala: ₹300 gas subsidy now on only 4 refills a year": ("ఉజ్వల: ₹300 గ్యాస్ సబ్సిడీ ఇప్పుడు ఏడాదికి 4 రీఫిల్స్‌కే",
        "ఉజ్వల సబ్సిడీ రీఫిల్స్‌ను కేంద్రం ఏడాదికి 9 నుంచి 4కి తగ్గించింది, అంటే కుటుంబానికి ఏడాదికి గరిష్ఠంగా ₹1,200."),
    "Telangana: interest-free SHG loans raised to ₹10 lakh": ("తెలంగాణ: SHGలకు వడ్డీ లేని రుణాలు ₹10 లక్షలకు పెంపు",
        "ఇందిరా మహిళా శక్తి కింద ₹10 లక్షల వరకు SHG బ్యాంకు రుణాలపై వడ్డీని ప్రభుత్వం కడుతుంది (గతంలో ₹5 లక్షలు)."),
    "PM Internship: final-year students can now apply": ("పీఎం ఇంటర్న్‌షిప్: ఫైనల్ ఇయర్ విద్యార్థులు ఇప్పుడు దరఖాస్తు చేయవచ్చు",
        "18–25 ఏళ్ళ ఫైనల్ ఇయర్ యూజీ, పీజీ విద్యార్థులు కాలేజీ NOCతో దరఖాస్తు చేయవచ్చు. ఇంటర్న్‌లకు నెలకు కనీసం ₹9,000."),
}
KIND_LABEL_TE = {"deadline": "చివరి తేదీ", "expected": "అంచనా", "news": "వార్త", "rate": "రేటు"}
_missing = [u["title"] for u in UPDATES if u["title"] not in TE_UPDATES]
assert not _missing, f"Add Telugu text to TE_UPDATES for: {_missing}"

def te_month_date(d):
    """'14 Oct 2026' or '18 October 2026' -> '14 అక్టోబర్ 2026'"""
    day, mon, year = d.split()
    m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].index(mon[:3])
    return f"{day} {MONTHS['te'][m]} {year}"

def update_item_te(u):
    title, text = TE_UPDATES[u["title"]]
    slug = u["link"].strip("/").split("/")[-1]
    link = f"/te/schemes/{slug}/" if slug in TE else u["link"]
    until = f' data-until="{u["until"]}"' if u.get("until") else ""
    return f"""        <a class="update {u["kind"]}" href="{link}"{until} lang="te">
          <div class="update-top"><span class="update-kind">{KIND_LABEL_TE[u["kind"]]}</span><span class="update-date">{te_month_date(u["date"])}</span></div>
          <h3>{title}</h3>
          <p>{text}</p>
        </a>
"""

write("te/updates/index.html",
    head(page_title("పథకాల తాజా సమాచారం, చివరి తేదీలు 2026"),
         "ప్రభుత్వ పథకాల తాజా సమాచారం తెలుగులో: దరఖాస్తుల చివరి తేదీలు, రావాల్సిన విడతల తేదీలు, వడ్డీ రేట్ల మార్పులు, కేంద్ర, ఆంధ్రప్రదేశ్, తెలంగాణ పథకాల కొత్త నిబంధనలు.",
         "/te/updates/", lang="te", alternates={"en": "/updates/", "te": "/te/updates/"},
         image=og_card("updates", "తాజా సమాచారం, చివరి తేదీలు", "⏰", "తాజా సమాచారం",
                       [("చివరి తేదీలు", "స్కాలర్‌షిప్‌లు, గ్యాస్, ఇంకా"), ("అంచనా", "విడతల తేదీలు"), ("చివరిగా చూసింది", te_month_date(UPDATES_CHECKED))],
                       lang="te", foot="చివరి తేదీలు · రావాల్సిన చెల్లింపులు · కొత్త నిబంధనలు"))
    + nav("schemes", lang="te") + f"""
    <p class="crumbs"><a href="/">హోమ్</a> › <a href="/te/schemes/">తెలుగు పథకాలు</a> › తాజా సమాచారం</p>
    <header class="page-head">
      <h1>తాజా సమాచారం &amp; చివరి తేదీలు</h1>
      <p>క్రమవృద్ధిలోని పథకాల ముఖ్యమైన తేదీలు, రావాల్సిన చెల్లింపులు, కొత్త నిబంధనలు. అధికారిక మూలాలను తరచుగా చూసి ఈ పేజీని అప్‌డేట్ చేస్తాం.</p>
      <p class="muted" style="font-size:0.9rem">చివరిగా చూసింది: {te_month_date(UPDATES_CHECKED)}</p>
      <p class="lang-switch"><a href="/updates/" lang="en">Read in English</a></p>{share_bar("/te/updates/", "ప్రభుత్వ పథకాల చివరి తేదీలు, రావాల్సిన చెల్లింపుల తేదీలు (కేంద్రం, ఏపీ, తెలంగాణ) ఒకే చోట:", "te")}
    </header>
    <div class="updates">
{"".join(update_item_te(u) for u in UPDATES)}    </div>
    <div class="note" style="margin-top:28px">"అంచనా" అని ఉన్న తేదీలు గత పద్ధతులు, వార్తల ఆధారంగా ఇచ్చినవి, అధికారిక ప్రకటనలు కావు. ప్రతి గైడ్‌లో ఇచ్చిన అధికారిక పోర్టల్‌లో తప్పకుండా నిర్ధారించుకోండి.</div>
    <div style="height:40px"></div>
{UPDATES_JS.replace("Closed", "ముగిసింది")}""" + footer("te"))

# ---------------------------------------------------------------- apps (added 13 Oct 2026)
APPS_LIVE = [
    dict(name="Kramavriddhi Learn", emoji="🎓", url="/learn/daily/",
         tags=["Learning", "Free", "No sign-up"],
         summary="Pick your skills (Python, Azure, Git, Linux, SQL and more) and learn step by step from Basic to Advanced in a scrolling feed, with puzzle games to practise. Free, and your progress stays on your phone.",
         cta="Start learning"),
    dict(name="DevOps Academy", emoji="☁️", url="https://nagendrababuedru.github.io/DevOps/",
         tags=["Learning", "Free", "No login"],
         summary="Learn Cloud (Azure, AWS, GCP), AI & LLMs, DevOps and Data Engineering with hands-on terminal labs, real-world scenarios, 320+ interview questions with audio, and timed challenges."),
    dict(name="GPAT Prep", emoji="💊", url="/apps/gpat/",
         tags=["Exam prep", "Free", "No sign-up"],
         summary="Revision and self-testing for the Graduate Pharmacy Aptitude Test: notes, topic-wise practice, mock tests, spaced revision and progress analytics. Progress stays on your device.",
         note="Study material in this app is AI-generated and not reviewed by subject experts. Use it alongside your textbooks, never as clinical guidance."),
    dict(name="Rex's Big Adventure", emoji="🦖", url="/games/rex-adventure/",
         tags=["Game", "For kids", "Free"],
         summary="Four dinosaur storybooks in one game. Run and roar, find lost things, solve star riddles, and light the sky in little dreams. Play right in your browser."),
    dict(name="Azure Data Engineering Course", emoji="📊", url="/courses/azure-data-engineering/", cta="See course plan",
         tags=["Course", "Free", "YouTube"],
         summary="A free YouTube course from basics to advanced: Azure Data Factory, Databricks, Microsoft Fabric, Delta Lake, streaming, governance and CI/CD, with a hands-on project at every level."),
]
APPS_SOON = [
    dict(name="VYAYAM", emoji="💪",
         summary="A voice-guided fitness and wellness companion for every age: exercise routines, nutrition targets, gentle daily reminders, and yoga and mindfulness sessions that talk you through."),
    dict(name="TaskFlow", emoji="✅",
         summary="Task management for small teams: admins assign tasks, employees submit work with attachments, plus real-time chat, notifications and progress charts."),
    dict(name="Video Editing", emoji="🎬",
         summary="Simple tools to trim, edit and share your videos from your phone."),
]

def app_card(a, live=True):
    tags = "".join(f'<span class="tag">{t}</span>' for t in a.get("tags", []))
    note = f'<p class="app-note">{a["note"]}</p>' if a.get("note") else ""
    ext = a["url"].startswith("http") if live else False
    target = ' target="_blank" rel="noopener"' if ext else ""
    if live:
        return f"""        <a class="card game" href="{a["url"]}"{target}>

          <h3>{a["name"]}</h3>
          <p>{a["summary"]}</p>
          {note}
          <div class="tags">{tags}</div>
          <span class="btn primary" style="align-self:flex-start;margin-top:6px">{a.get("cta") or ("Open game" if "Game" in a.get("tags", []) else "Open app")}</span>
        </a>
"""
    return f"""        <div class="card game soon">
          <h3>{a["name"]}</h3>
          <p>{a["summary"]}</p>
          <span class="status">In development</span>
        </div>
"""

write("apps/index.html",
    head("Free Apps and Games by Kramavriddhi", "Free learning apps and games by Kramavriddhi: DevOps Academy, GPAT Prep, Rex's Big Adventure, and apps coming soon like VYAYAM and TaskFlow.", "/apps/")
    + nav("apps") + f"""
    <p class="crumbs"><a href="/">Home</a> › Apps &amp; games</p>
    <header class="page-head">
      <h1>Apps that help you grow</h1>
      <p>Free apps and games made by Kramavriddhi. They open right in your browser on phone or computer, with no download or sign-up.</p>
    </header>
    <section class="first">
      <div class="section-head"><h2>Try now</h2></div>
      <div class="grid">
{"".join(app_card(a) for a in APPS_LIVE)}      </div>
    </section>
    <section class="group">
      <div class="section-head"><h2>Coming soon</h2><p>Apps we are building. Follow us on <a href="https://www.youtube.com/@kramavriddhi" target="_blank" rel="noopener">YouTube</a> for launch news.</p></div>
      <div class="grid">
{"".join(app_card(a, live=False) for a in APPS_SOON)}      </div>
    </section>
    <div style="height:24px"></div>
""" + FOOTER)

# cards for the home page "Apps & games" section (live apps only)
with open(os.path.join(os.path.dirname(__file__), "home_apps.html"), "w", encoding="utf-8") as f:
    f.write("".join(app_card(a) for a in APPS_LIVE))

# ---------------------------------------------------------------- courses (added 24 Oct 2026)
# Azure Data Engineering course plan for the YouTube series. Each module: (code, name, lessons, lab, videos).
ADE_LEVELS = [
    dict(name="Level 1: Basic", who="Freshers, career switchers, and BI or SQL people new to the cloud", weeks=6, exam="DP-900 (Azure Data Fundamentals)",
         outcome="Load CSV and API data into a data lake and a SQL database with a scheduled Azure Data Factory pipeline.",
         check="Explain the architecture in 2 minutes, run the pipeline, and fix a failed Copy activity from the monitor logs.",
         modules=[
             ("B1", "Data engineering and cloud foundations", "What a data engineer does; OLTP vs OLAP; batch vs streaming; ETL vs ELT; warehouse vs lake vs lakehouse; IaaS, PaaS, SaaS", "Draw the course project architecture", 4),
             ("B2", "Azure essentials for data people", "Free account, subscriptions, resource groups, regions; portal, Cloud Shell, Azure CLI; pricing calculator and budget alerts; Entra ID and RBAC basics", "Create a resource group, budget alert and role assignment", 5),
             ("B3", "SQL for data engineers", "SELECT, filters, joins, GROUP BY; window functions; CTEs; DDL vs DML; indexes and keys", "Write 20 queries on the retail sample data", 6),
             ("B4", "Python for data engineers", "Variables, lists, dicts, loops, functions; reading CSV and JSON; pandas basics; calling a REST API", "Clean a messy CSV and pull data from a public API", 5),
             ("B5", "Azure Storage and ADLS Gen2", "Blob vs ADLS Gen2; containers, folders, access tiers; CSV, JSON, Parquet, Delta; keys vs SAS vs managed identity", "Build raw, processed and curated folders", 4),
             ("B6", "Azure SQL Database", "SQL DB vs Managed Instance vs SQL on VM; DTU vs vCore, serverless; firewall and Entra sign-in; star schema", "Create a serverless Azure SQL DB with a star schema", 4),
             ("B7", "Azure Data Factory fundamentals", "Pipelines, activities, datasets, linked services, integration runtimes; Copy activity; triggers; monitoring and alerts", "Copy CSV from ADLS to Azure SQL every day", 5),
             ("B8", "Basic mini project", "End-to-end walkthrough; parameters and simple error handling; cost cleanup; showing it on GitHub and LinkedIn", "Retail sales batch pipeline", 2),
         ]),
    dict(name="Level 2: Intermediate", who="Basic graduates and junior data engineers", weeks=8, exam="DP-700 (Fabric Data Engineer) part 1, Databricks Data Engineer Associate",
         outcome="Build a bronze, silver and gold lakehouse in Azure Databricks and Microsoft Fabric, run by Data Factory.",
         check="Explain when to use Databricks vs Fabric, write an incremental MERGE, and debug a slow Spark job in the Spark UI.",
         modules=[
             ("I1", "Data modelling for analytics", "Star and snowflake schemas; slowly changing dimensions (SCD 1 and 2); surrogate keys; data vault overview; medallion architecture", "Model the retail gold layer", 4),
             ("I2", "Advanced Data Factory", "Parameters and expressions; Lookup, ForEach, If, Until; metadata-driven pipelines; watermark and CDC incremental loads; Mapping Data Flows; self-hosted IR", "Incremental load of 10 tables from metadata", 6),
             ("I3", "Apache Spark fundamentals", "Driver, executors, partitions; lazy evaluation; DataFrames and Spark SQL; joins, aggregations, UDFs", "Transform sales data with PySpark", 5),
             ("I4", "Azure Databricks", "Workspaces, clusters, serverless; notebooks and Git folders; secrets with Key Vault; Unity Catalog external locations; Jobs", "Bronze-to-silver notebooks as a Databricks job", 5),
             ("I5", "Delta Lake", "ACID and the transaction log; MERGE, time travel, schema evolution; OPTIMIZE, liquid clustering, VACUUM; SCD 2 with MERGE", "SCD 2 customer dimension in Delta", 4),
             ("I6", "Microsoft Fabric for data engineers", "OneLake, workspaces, capacities; Lakehouse vs Warehouse; shortcuts and mirroring; Fabric notebooks; Dataflows Gen2; Fabric pipelines", "Rebuild the medallion pipeline in Fabric", 6),
             ("I7", "Synapse and Fabric Warehouse SQL", "Dedicated vs serverless SQL pools (legacy); T-SQL in Fabric Warehouse; COPY INTO, CTAS; distribution and statistics", "Load gold tables into Fabric Warehouse", 3),
             ("I8", "Serving and reporting", "Power BI basics for engineers; semantic models; Direct Lake mode; row-level security handoff", "Direct Lake report on the gold layer", 3),
             ("I9", "Data quality and testing", "Null, duplicate and range checks; Great Expectations or Databricks expectations; logging and alerts; reprocessing failed loads", "Add quality checks and an alert email", 4),
         ]),
    dict(name="Level 3: Advanced", who="Working data engineers aiming for senior roles", weeks=8, exam="DP-700 part 2, Databricks Data Engineer Professional",
         outcome="Run a production-grade platform: streaming and batch, governed, deployed by CI/CD, cost-controlled and ready for AI.",
         check="Whiteboard a full platform, defend Databricks vs Fabric vs Synapse choices, and deploy changes without touching the portal.",
         modules=[
             ("A1", "Real-time streaming", "Event Hubs and the Kafka endpoint; Structured Streaming, watermarks, checkpoints; Auto Loader; Fabric Real-Time Intelligence (Eventstream, Eventhouse, KQL)", "Live order stream to a real-time dashboard", 5),
             ("A2", "Declarative pipelines", "Lakeflow Declarative Pipelines (formerly Delta Live Tables); expectations; streaming tables and materialized views; Change Data Feed; dbt overview", "Rebuild silver and gold as a declarative pipeline", 4),
             ("A3", "Governance and security", "Unity Catalog grants and lineage; data catalog and governance in the Fabric OneLake catalog (Microsoft Purview data governance and Data Map are retiring: no new accounts, support ends 12 November 2027); private endpoints; managed identities; Key Vault; column masks and row filters", "Lock down the lakehouse with least privilege", 5),
             ("A4", "Performance tuning", "Partitioning, file sizes, the small-file problem; broadcast joins, skew, AQE; caching; Photon; Spark UI deep dive; Fabric capacity metrics", "Make a slow job 5x faster, measured", 4),
             ("A5", "CI/CD and DevOps for data", "Git branching for data teams; Azure DevOps and GitHub Actions; ADF publishing; Databricks Asset Bundles; Fabric deployment pipelines; pytest", "Automated dev to test to prod deployment", 5),
             ("A6", "Infrastructure as code", "Terraform and Bicep for ADLS, ADF, Databricks and Key Vault; environments and state; policy and tagging", "Deploy the whole platform from one repo", 3),
             ("A7", "Monitoring, reliability and cost", "Azure Monitor, Log Analytics, KQL alerts; Databricks system tables; retries and SLAs; cluster policies, auto-termination, reservations, capacity sizing", "Cost and failure dashboard with alerts", 3),
             ("A8", "AI-ready data engineering", "Feature tables; embeddings and vector search pipelines; RAG data preparation; Azure AI Foundry and Fabric data agents; agentic AI over the lakehouse", "Product-docs embedding pipeline", 4),
             ("A9", "System design and interview prep", "Design cases (e-commerce, IoT, banking); trade-offs; 50 common interview questions; resume and portfolio review", "Mock design interview", 2),
         ]),
]
ADE_PROJECTS = [
    ("Basic", "Retail sales batch pipeline: daily store CSVs and a currency API land in ADLS and load into an Azure SQL star schema", "ADLS Gen2, ADF, Azure SQL, Python"),
    ("Intermediate", "Retail lakehouse: incremental loads into bronze, silver and gold Delta tables, SCD 2 customers, Power BI Direct Lake report", "ADF or Fabric pipelines, Databricks or Fabric Spark, Delta Lake, Power BI"),
    ("Advanced", "Real-time retail platform: live order stream, governed lakehouse, CI/CD with infrastructure as code, cost dashboard, product Q&amp;A embeddings", "Event Hubs, Structured Streaming or Fabric RTI, Unity Catalog, OneLake catalog, Terraform, Azure DevOps or GitHub Actions"),
]

def ade_level(lv):
    rows = "".join(f"<tr><td>{c}</td><td><strong>{n}</strong><br><span class=\"muted\">{les}</span></td><td>{lab}</td><td>{v}</td></tr>\n" for c, n, les, lab, v in lv["modules"])
    videos = sum(m[4] for m in lv["modules"])
    return f'''        <h2>{lv["name"]}</h2>
        <p><strong>For:</strong> {lv["who"]}. <strong>Time:</strong> about {lv["weeks"]} weeks, {len(lv["modules"])} modules, about {videos} videos. <strong>Exam:</strong> {lv["exam"]}.</p>
        <p>{lv["outcome"]}</p>
        <div class="table-wrap"><table class="simple">
<tr><th>#</th><th>Module and lessons</th><th>Hands-on lab</th><th>Videos</th></tr>
{rows}        </table></div>
        <p class="muted"><strong>You are ready for the next level when you can:</strong> {lv["check"]}</p>
'''

ADE_VIDEOS = sum(m[4] for lv in ADE_LEVELS for m in lv["modules"])
write("courses/azure-data-engineering/index.html",
    head("Free Azure Data Engineering Course (Basic to Advanced) | Kramavriddhi",
         "Free Azure Data Engineering course plan on YouTube: Data Factory, Databricks, Microsoft Fabric, Delta Lake, streaming, governance and CI/CD, from basic to advanced with projects.",
         "/courses/azure-data-engineering/")
    + nav("apps") + f'''
    <div class="narrow">
      <article>
        <p class="crumbs"><a href="/">Home</a> › <a href="/apps/">Apps</a> › Azure Data Engineering Course</p>
        <header class="article-head">
        <h1>Azure Data Engineering Course: Basic to Advanced</h1>
        <div class="meta"><span>Free course</span><span>YouTube</span></div>
        <p class="lede">A free course that takes you from zero to job-ready Azure data engineer in three levels and about {ADE_VIDEOS} videos. Every module adds a piece to one retail project, so you finish with a real portfolio.</p>
        </header>
        <div class="official">
          <strong>Watch on YouTube:</strong> <a href="https://www.youtube.com/@kramavriddhi" target="_blank" rel="noopener">youtube.com/@kramavriddhi</a><br>
          Videos are released level by level. Subscribe to get each new lesson.<br>
          <strong>Practise as you learn:</strong> <a href="/learn/daily/">Kramavriddhi Learn</a> (Azure step by step) and the <a href="/learn/devops/">Azure and Ansible puzzle games</a>.
        </div>
        <h2>Before you start</h2>
        <ul>
          <li><strong>Basic:</strong> comfortable with a computer and Excel. No cloud or coding needed.</li>
          <li><strong>Intermediate:</strong> SQL joins and grouping, basic Python, or the Basic level.</li>
          <li><strong>Advanced:</strong> a year of hands-on pipelines, Spark and Git basics.</li>
        </ul>
        <p>You need an Azure free account or pay-as-you-go subscription with a budget alert, a Microsoft Fabric trial, Databricks (Free Edition is fine for practice), VS Code, Git and Python 3.11 or newer.</p>
        <div class="note"><strong>Watch your Azure bill.</strong> Labs create paid resources. Set a budget alert first and delete resources after each lab; most learners spend about $10 to $20 a month this way.</div>
{"".join(ade_level(lv) for lv in ADE_LEVELS)}
        <h2>Projects</h2>
        <p>Each level ends with a portfolio project that grows the same retail platform.</p>
        <div class="table-wrap"><table class="simple">
<tr><th>Level</th><th>Project</th><th>Tools</th></tr>
{"".join(f"<tr><td>{l}</td><td>{p}</td><td>{t}</td></tr>" + chr(10) for l, p, t in ADE_PROJECTS)}        </table></div>
        <h2>Certifications this course prepares you for</h2>
        <ul>
          <li>Microsoft DP-900 Azure Data Fundamentals (Basic)</li>
          <li>Microsoft DP-700 Fabric Data Engineer Associate (Intermediate and Advanced); it replaced DP-203</li>
          <li>Databricks Certified Data Engineer Associate (Intermediate) and Professional (Advanced)</li>
        </ul>
        <p class="muted">Exam names and content change. Always check the official Microsoft Learn and Databricks exam pages before you book.</p>
      </article>
    </div>
''' + FOOTER)

# ---------------------------------------------------------------- simple pages
def simple(path, title, desc, active, h1, eyebrow, body):
    write(path.strip("/") + "/index.html", head(f"{title} | Kramavriddhi", desc, path) + nav(active) + f'''
    <div class="narrow">
      <p class="crumbs"><a href="/">Home</a> › {eyebrow}</p>
      <article>
        <header class="article-head"><h1>{h1}</h1></header>
{body}
      </article>
    </div>
''' + FOOTER)

simple("/about/", "About Us", "About Kramavriddhi: an independent website explaining Indian government schemes simply, and building apps for everyday growth.",
    "about", "About Kramavriddhi", "About us", '''
        <p class="lede"><strong>Kramavriddhi</strong> (<span lang="sa">क्रमवृद्धिः</span>) is Sanskrit for "growth in steps." Our motto, <em lang="sa">क्रमेण वर्धामहे</em>, means "we grow step by step."</p>
        <h2>What we do</h2>
        <p>Government schemes can change lives, but the official information is often hard to find and harder to understand. Kramavriddhi explains central government schemes in simple language: who can apply, what you get, which documents you need and exactly how to apply on the official portal.</p>
        <p>We also build apps and tools for everyday growth, in fitness, productivity, media and data.</p>
        <h2>How we write our guides</h2>
        <ul>
          <li><strong>Official sources first.</strong> Every guide is based on official government portals, notifications and Press Information Bureau (PIB) releases, and we link to them.</li>
          <li><strong>Dated and updated.</strong> Each guide shows when it was last updated. When rules or amounts change, we update the guide.</li>
          <li><strong>Simple language.</strong> We explain things the way you would explain them to a family member.</li>
          <li><strong>We never collect applications.</strong> We do not ask for Aadhaar, bank details or any fee. We always send you to the official portal to apply.</li>
        </ul>
        <h2>Independent website</h2>
        <p>Kramavriddhi is an independent information website. It is not a government website and is not affiliated with the Government of India or any state government.</p>
        <h2>Who we are</h2>
        <p>Kramavriddhi was founded by <a href="https://nagendrababuedru.github.io" target="_blank" rel="noopener">Nagendra Babu Edru</a>. Found a mistake or want us to cover a scheme? <a href="/contact/">Contact us</a>.</p>
''')

simple("/contact/", "Contact Us", "Contact Kramavriddhi for corrections, suggestions or questions about our scheme guides.",
    "contact", "Contact us", "Contact", '''
        <p class="lede">Found a mistake in a guide, want us to explain a scheme, or have a question? We'd love to hear from you.</p>
        <div class="official">
          <strong>Email:</strong> <a href="mailto:support@kramavriddhi.com">support@kramavriddhi.com</a><br>
          <strong>YouTube:</strong> <a href="https://www.youtube.com/@kramavriddhi" target="_blank" rel="noopener">youtube.com/@kramavriddhi</a>
        </div>
        <p>We usually reply within 2–3 working days.</p>
        <div class="note"><strong>Please note:</strong> Kramavriddhi is not a government office. We cannot check your application status, approve benefits or change your records. For that, please contact the official helpline listed in each scheme guide. Never share your Aadhaar number, OTP or bank details with anyone, including us.</div>
''')

simple("/privacy-policy/", "Privacy Policy", "Privacy Policy of Kramavriddhi: what information we collect, cookies, advertising and your choices.",
    "", "Privacy Policy", "Legal", f'''
        <p class="meta">Last updated: {UPDATED}</p>
        <p>This Privacy Policy explains how Kramavriddhi ("we", "us") handles information when you visit <strong>kramavriddhi.com</strong>.</p>
        <h2>Information we collect</h2>
        <ul>
          <li><strong>You do not need an account.</strong> We do not ask for your name, Aadhaar, bank details or any personal documents to read our guides.</li>
          <li><strong>If you email us</strong>, we receive your email address and message, and use them only to reply.</li>
          <li><strong>Technical information.</strong> Our hosting provider (GitHub Pages) may log basic technical data such as IP address and browser type for security and to keep the site running.</li>
        </ul>
        <h2>Cookies</h2>
        <p>Cookies are small files stored in your browser. Our own pages do not set tracking cookies. However, third-party services we use, such as Google Analytics and advertising, may set cookies.</p>
        <h2>Analytics</h2>
        <p>We use <strong>Google Analytics</strong> to understand how visitors use our website, for example which pages are read, how people arrive here and what kind of device they use. Google Analytics uses cookies and collects information such as pages visited, approximate location (city or region), browser and device type. It does not tell us who you are. We use this information only to improve our guides and tools.</p>
        <p>You can learn more in <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how Google uses data from sites that use its services</a>, and you can opt out of Google Analytics with the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google Analytics Opt-out Browser Add-on</a>.</p>
        <p>Our calculators and the eligibility checker run entirely in your browser. The answers you type into them are not sent to us or to Google Analytics.</p>
        <h2>Advertising</h2>
        <p>We may show ads from third-party vendors, including Google. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the internet.</p>
        <p>You can opt out of personalised advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a>, or opt out of some third-party vendors' use of cookies for personalised advertising at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">www.aboutads.info</a>. To learn more, see <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how Google uses information from sites that use its services</a>.</p>
        <h2>Links to other websites</h2>
        <p>Our guides link to official government portals and other websites. We are not responsible for their content or privacy practices.</p>
        <h2>Children</h2>
        <p>Our website is meant for general audiences. We do not knowingly collect personal information from children.</p>
        <h2>Changes to this policy</h2>
        <p>We may update this policy from time to time. The date at the top shows when it was last changed.</p>
        <h2>Contact</h2>
        <p>Questions about this policy? Email <a href="mailto:support@kramavriddhi.com">support@kramavriddhi.com</a>.</p>
''')

simple("/disclaimer/", "Disclaimer", "Disclaimer: Kramavriddhi is an independent information website and is not affiliated with any government.",
    "", "Disclaimer", "Legal", f'''
        <p class="meta">Last updated: {UPDATED}</p>
        <h2>Not a government website</h2>
        <p>Kramavriddhi is an <strong>independent information website</strong>. It is not owned, run or endorsed by the Government of India, any state government, or any government department. Scheme names belong to their respective government owners and are used only to identify the schemes we explain.</p>
        <h2>Information only</h2>
        <p>Our guides are for general information. We base them on official sources and update them regularly, but scheme rules, amounts, dates and eligibility can change at any time. <strong>Always confirm details on the official portal</strong> linked in each guide before you apply or make any financial decision.</p>
        <h2>We do not process applications</h2>
        <p>We do not accept applications, collect documents, or charge any fee. We will never ask for your Aadhaar number, OTP, bank details or passwords. If anyone claiming to be from Kramavriddhi asks for these, do not share them.</p>
        <h2>No professional advice</h2>
        <p>Nothing on this website is legal, financial or tax advice. For decisions about investments or taxes, consult a qualified professional.</p>
        <h2>External links</h2>
        <p>We link to official and third-party websites for your convenience. We are not responsible for their content or availability.</p>
        <h2>Contact</h2>
        <p>If you find an error, please tell us at <a href="mailto:support@kramavriddhi.com">support@kramavriddhi.com</a> and we will correct it.</p>
''')

# ---------------------------------------------------------------- 404, sitemap, robots
write("404.html", head("Page not found | Kramavriddhi", "Page not found.", "/404.html") + nav() + '''
    <div class="narrow">
      <article>
        <header class="article-head">
        <h1>Page not found</h1>
        <p class="lede">The page you're looking for doesn't exist or has moved.</p>
        </header>
        <div class="btns"><a class="btn primary" href="/schemes/">Browse schemes</a><a class="btn ghost" href="/">Go home</a></div>
      </article>
    </div>
''' + FOOTER)

SITE_ISO = max(GUIDE_UPDATED.values())  # pages that list guides or updates change whenever a guide does
def lastmod(u):
    slug = u.rstrip("/").split("/")[-1]
    if u.startswith(("/schemes/", "/te/schemes/")) and slug in BY_SLUG:
        return guide_iso(slug)
    if u in ("/", "/updates/", "/schemes/", "/te/schemes/", "/schemes/for-women/", "/schemes/for-youth/", "/schemes/for-men/", "/schemes/andhra-pradesh/", "/schemes/telangana/",
             "/te/schemes/for-women/", "/te/schemes/for-youth/", "/te/schemes/for-men/", "/te/updates/"):
        return SITE_ISO
    if u == "/courses/azure-data-engineering/":
        return "2026-10-24"
    if u.startswith("/learn/"):  # hand-built by the Learn session: use the page's last git commit date
        import subprocess
        d = subprocess.run(["git", "log", "-1", "--format=%cs", "--", f"learn{u[6:]}index.html"], capture_output=True, text=True, cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).stdout.strip()
        return d or UPDATED_ISO
    return UPDATED_ISO

urls = ["/", "/updates/", "/schemes/", "/schemes/for-women/", "/schemes/for-youth/", "/schemes/for-men/", "/schemes/andhra-pradesh/", "/schemes/telangana/", "/te/schemes/", "/te/schemes/for-women/", "/te/schemes/for-youth/", "/te/schemes/for-men/", "/te/updates/", "/te/tools/scheme-eligibility-checker/", "/te/tools/atal-pension-calculator/", "/te/tools/sukanya-samriddhi-calculator/"] + [f"/te/schemes/{k}/" for k in TE] + [f"/schemes/{s['slug']}/" for s in SCHEMES] + ["/tools/"] + [f"/tools/{t['slug']}/" for t in TOOLS] + ["/apps/", "/apps/gpat/", "/learn/", "/learn/daily/", "/learn/devops/", "/learn/devops/azure-data-pipeline/", "/learn/devops/ansible-fix-the-playbook/", "/learn/python/", "/learn/python/fix-the-code/", "/learn/python/guess-the-output/", "/learn/skills/", "/learn/skills/python/", "/learn/skills/azure-data-engineering/", "/learn/skills/data-engineering/", "/learn/skills/snowflake/", "/learn/skills/aws/", "/learn/skills/google-cloud/", "/learn/skills/git/", "/learn/skills/linux/", "/learn/skills/red-hat/", "/learn/skills/sql/", "/learn/skills/power-bi/", "/learn/skills/docker/", "/learn/skills/kubernetes/", "/learn/skills/ansible/", "/learn/skills/devops-ci-cd/", "/courses/azure-data-engineering/", "/games/"] + [f"/games/{x['slug']}/" for x in GAMES] + ["/about/", "/contact/", "/privacy-policy/", "/disclaimer/"]
write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + "".join(f"  <url><loc>https://kramavriddhi.com{u}</loc><lastmod>{lastmod(u)}</lastmod></url>\n" for u in urls)
      + "</urlset>\n")
write("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: https://kramavriddhi.com/sitemap.xml\n")

# cards for the home page "Latest schemes" section
with open(os.path.join(os.path.dirname(__file__), "home_cards.html"), "w", encoding="utf-8") as f:
    f.write("".join(scheme_card(s) for s in DISPLAY[:6]))

# link preview images for every page that registered a card (only changed cards are re-rendered)
build_og(OG_CARDS)
