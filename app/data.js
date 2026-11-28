// NaijaStat — Nigeria in Numbers.
// Every figure below is a published figure, labelled with its source and
// year where it is shown. State populations are the 2006 Census Final
// Results (Federal Government Gazette No. 2, Vol. 96, 2 Feb 2009, National
// Population Commission). National series are World Bank WDI / NBS / UN
// as labelled per chart and table. Nothing here is invented or estimated
// by this site; where a figure is rounded it is marked with ~.

export const META = {
  country: "Nigeria",
  siteName: "NaijaStat",
  tagline: "Nigeria in Numbers",
  updated: "28 November 2026",
  areaKm2: 923768,
  statesCount: 36,
  lgas: 774,
  capital: "Abuja",
  largestCity: "Lagos",
  independence: "1 October 1960",
  currency: "Naira (₦)",
  language: "English (official); 500+ languages spoken",
  timezone: "WAT (UTC+1)",
  callingCode: "+234",
};

// Headline indicators shown on the overview page.
export const HEADLINE = [
  { label: "Population", value: "232.7m", note: "UN estimate, 2024", href: "#/population" },
  { label: "GDP (nominal)", value: "$362.8bn", note: "World Bank, 2023", href: "#/economy" },
  { label: "GDP per person", value: "$1,621", note: "World Bank, 2023", href: "#/economy" },
  { label: "Inflation (annual avg.)", value: "33.2%", note: "NBS, 2024", href: "#/economy" },
  { label: "Unemployment", value: "5.3%", note: "NBS, Q1 2024", href: "#/economy" },
  { label: "Life expectancy", value: "52.7 yrs", note: "World Bank, 2023", href: "#/health" },
];

// Census counts and published estimates (millions). Sources differ by
// point and are shown under the chart.
export const POP_SERIES = [
  { year: 1963, pop: 55.7, source: "Census 1963" },
  { year: 1991, pop: 89.0, source: "Census 1991" },
  { year: 2006, pop: 140.4, source: "Census 2006" },
  { year: 2023, pop: 223.8, source: "World Bank" },
  { year: 2024, pop: 232.7, source: "UN estimate" },
];

// World Bank, current US$ billions, 2015–2023.
export const GDP_SERIES = [
  { year: 2015, gdp: 494.0 }, { year: 2016, gdp: 404.6 },
  { year: 2017, gdp: 375.8 }, { year: 2018, gdp: 421.7 },
  { year: 2019, gdp: 448.1 }, { year: 2020, gdp: 432.3 },
  { year: 2021, gdp: 441.5 }, { year: 2022, gdp: 472.6 },
  { year: 2023, gdp: 362.8 },
];

// World Bank population, millions, matching the GDP years (for per-capita).
export const POP_YEARLY = [
  { year: 2015, pop: 183.5 }, { year: 2016, pop: 188.7 },
  { year: 2017, pop: 193.5 }, { year: 2018, pop: 198.4 },
  { year: 2019, pop: 203.3 }, { year: 2020, pop: 206.1 },
  { year: 2021, pop: 211.4 }, { year: 2022, pop: 216.7 },
  { year: 2023, pop: 223.8 },
];

// NBS annual averages, %; GDP growth is NBS real growth, %.
export const INFLATION_SERIES = [
  { year: 2020, cpi: 13.25, growth: -1.79 },
  { year: 2021, cpi: 16.95, growth: 3.40 },
  { year: 2022, cpi: 18.77, growth: 3.25 },
  { year: 2023, cpi: 24.66, growth: 2.86 },
  { year: 2024, cpi: 33.20, growth: 3.40 },
];

// Shares of real GDP, rounded, NBS 2024.
export const SECTORS = [
  { name: "Services", share: 53, colour: "#0b5d2e" },
  { name: "Agriculture", share: 25, colour: "#c9a227" },
  { name: "Industries", share: 22, colour: "#2f7fb8" },
];

// Age structure, World Bank 2023 (% of population).
export const AGE_STRUCTURE = [
  { group: "Aged 0–14", share: 42.9 },
  { group: "Aged 15–64", share: 54.0 },
  { group: "Aged 65+", share: 3.1 },
];

// 2006 Census Final Results (gazetted), with capital and geopolitical zone.
export const STATES = [
  { name: "Abia", capital: "Umuahia", zone: "South East", pop: 2845380 },
  { name: "Adamawa", capital: "Yola", zone: "North East", pop: 3178950 },
  { name: "Akwa Ibom", capital: "Uyo", zone: "South South", pop: 3902051 },
  { name: "Anambra", capital: "Awka", zone: "South East", pop: 4177828 },
  { name: "Bauchi", capital: "Bauchi", zone: "North East", pop: 4653066 },
  { name: "Bayelsa", capital: "Yenagoa", zone: "South South", pop: 1704515 },
  { name: "Benue", capital: "Makurdi", zone: "North Central", pop: 4253641 },
  { name: "Borno", capital: "Maiduguri", zone: "North East", pop: 4171104 },
  { name: "Cross River", capital: "Calabar", zone: "South South", pop: 2892988 },
  { name: "Delta", capital: "Asaba", zone: "South South", pop: 4112445 },
  { name: "Ebonyi", capital: "Abakaliki", zone: "South East", pop: 2176947 },
  { name: "Edo", capital: "Benin City", zone: "South South", pop: 3233366 },
  { name: "Ekiti", capital: "Ado Ekiti", zone: "South West", pop: 2398957 },
  { name: "Enugu", capital: "Enugu", zone: "South East", pop: 3267837 },
  { name: "Gombe", capital: "Gombe", zone: "North East", pop: 2365040 },
  { name: "Imo", capital: "Owerri", zone: "South East", pop: 3927563 },
  { name: "Jigawa", capital: "Dutse", zone: "North West", pop: 4361002 },
  { name: "Kaduna", capital: "Kaduna", zone: "North West", pop: 6113503 },
  { name: "Kano", capital: "Kano", zone: "North West", pop: 9401288 },
  { name: "Katsina", capital: "Katsina", zone: "North West", pop: 5801584 },
  { name: "Kebbi", capital: "Birnin Kebbi", zone: "North West", pop: 3256541 },
  { name: "Kogi", capital: "Lokoja", zone: "North Central", pop: 3314043 },
  { name: "Kwara", capital: "Ilorin", zone: "North Central", pop: 2365353 },
  { name: "Lagos", capital: "Ikeja", zone: "South West", pop: 9113605 },
  { name: "Nasarawa", capital: "Lafia", zone: "North Central", pop: 1869377 },
  { name: "Niger", capital: "Minna", zone: "North Central", pop: 3954772 },
  { name: "Ogun", capital: "Abeokuta", zone: "South West", pop: 3751140 },
  { name: "Ondo", capital: "Akure", zone: "South West", pop: 3460877 },
  { name: "Osun", capital: "Osogbo", zone: "South West", pop: 3416959 },
  { name: "Oyo", capital: "Ibadan", zone: "South West", pop: 5580894 },
  { name: "Plateau", capital: "Jos", zone: "North Central", pop: 3206531 },
  { name: "Rivers", capital: "Port Harcourt", zone: "South South", pop: 5198716 },
  { name: "Sokoto", capital: "Sokoto", zone: "North West", pop: 3702676 },
  { name: "Taraba", capital: "Jalingo", zone: "North East", pop: 2294800 },
  { name: "Yobe", capital: "Damaturu", zone: "North East", pop: 2321339 },
  { name: "Zamfara", capital: "Gusau", zone: "North West", pop: 3278873 },
  { name: "FCT Abuja", capital: "Abuja", zone: "North Central", pop: 1406239 },
];

export const CENSUS_TOTAL = 140431790; // NPC 2006 Census Final Results

// Health and education indicators.
export const HEALTH = [
  { label: "Life expectancy at birth", value: "52.7 years", source: "World Bank, 2023" },
  { label: "Under-5 mortality", value: "102 per 1,000 live births", source: "UN IGME, 2023" },
  { label: "Maternal mortality ratio", value: "1,047 per 100,000 live births", source: "WHO, 2020" },
  { label: "HIV prevalence, ages 15–49", value: "1.3%", source: "UNAIDS, 2023" },
  { label: "DTP3 immunisation coverage", value: "62%", source: "WHO/UNICEF, 2023" },
  { label: "Fertility rate", value: "5.1 births per woman", source: "World Bank, 2023" },
];

export const EDUCATION = [
  { label: "Adult literacy (15+)", value: "62%", source: "UNESCO, 2018" },
  { label: "Out-of-school children", value: "≈ 18.3 million", source: "UNICEF, 2022" },
  { label: "Median age", value: "≈ 18 years", source: "UN, 2024" },
  { label: "Urban population", value: "54%", source: "World Bank, 2023" },
  { label: "Local government areas", value: "774", source: "Constitution, 1999" },
  { label: "States + FCT", value: "36 + 1", source: "Constitution, 1999" },
];

// Foreign trade, NBS Foreign Trade in Goods Statistics, 2024 (naira).
export const TRADE_2024 = [
  { label: "Total merchandise trade", value: "₦137.5 trillion" },
  { label: "Exports", value: "₦77.4 trillion" },
  { label: "Imports", value: "₦60.0 trillion" },
  { label: "Trade surplus", value: "₦17.4 trillion" },
  { label: "Crude oil share of exports", value: "over 80%" },
  { label: "Crude oil output", value: "≈ 1.5m barrels/day", source: "OPEC/NUPRC, 2024" },
];

export const SOURCES = [
  { figure: "Population by census", publisher: "National Population Commission", ref: "2006 Census Final Results, Federal Gazette No. 2, Vol. 96, 2 Feb 2009" },
  { figure: "Population estimates & GDP", publisher: "World Bank", ref: "World Development Indicators, 2023" },
  { figure: "Population estimate 2024", publisher: "United Nations", ref: "World Population Prospects 2024" },
  { figure: "Inflation, GDP growth, unemployment, trade", publisher: "National Bureau of Statistics", ref: "CPI, GDP and Foreign Trade reports, 2020–2024" },
  { figure: "Life expectancy, fertility, urban share", publisher: "World Bank", ref: "World Development Indicators, 2023" },
  { figure: "Under-5 mortality", publisher: "UN IGME", ref: "Child Mortality Estimates, 2023" },
  { figure: "Maternal mortality", publisher: "WHO", ref: "Trends in maternal mortality, 2020" },
  { figure: "HIV prevalence", publisher: "UNAIDS", ref: "AIDSinfo, 2023" },
  { figure: "Immunisation coverage", publisher: "WHO / UNICEF", ref: "Immunisation estimates, 2023" },
  { figure: "Literacy", publisher: "UNESCO Institute for Statistics", ref: "2018" },
  { figure: "Out-of-school children", publisher: "UNICEF", ref: "2022" },
  { figure: "Crude oil output", publisher: "OPEC / NUPRC", ref: "2024" },
];

export const fmt = (n) => n.toLocaleString("en-NG");
