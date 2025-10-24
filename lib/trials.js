const BASE_URL = 'https://clinicaltrials.gov/api/v2/studies';
const MAX_RESULTS = 120;
const PER_PAGE = 60;

const STATUS_FILTERS = ['RECRUITING', 'NOT_YET_RECRUITING', 'ACTIVE_NOT_RECRUITING'];
const STATUS_ORDER = {
  RECRUITING: 0,
  NOT_YET_RECRUITING: 1,
  ACTIVE_NOT_RECRUITING: 2,
};

const STATUS_LABELS = {
  RECRUITING: 'Recruiting',
  NOT_YET_RECRUITING: 'Not yet recruiting',
  ACTIVE_NOT_RECRUITING: 'Not recruiting',
};

const AGE_UNIT_TO_YEARS = {
  year: 1,
  years: 1,
  month: 1 / 12,
  months: 1 / 12,
  week: 1 / 52,
  weeks: 1 / 52,
  day: 1 / 365,
  days: 1 / 365,
};

function buildSearchParams({ condition }) {
  const params = new URLSearchParams();
  params.set('query.locn', 'India');
  params.set('format', 'json');
  params.set('pageSize', String(PER_PAGE));
  params.set('sort', 'LastUpdatePostDate:desc');
  params.set('filter.overallStatus', STATUS_FILTERS.join(','));
  if (condition) {
    params.set('query.term', condition);
  }
  return params;
}

function parseAgeToYears(value) {
  if (!value || value === 'N/A') return null;
  const match = value.match(/^\s*(\d+(?:\.\d+)?)\s*([A-Za-z]+)/);
  if (!match) return null;
  const number = parseFloat(match[1]);
  const unit = match[2].toLowerCase();
  const multiplier = AGE_UNIT_TO_YEARS[unit];
  if (!multiplier) return null;
  return number * multiplier;
}

function formatStatus(status) {
  if (!status) return 'Status not specified';
  return STATUS_LABELS[status] ?? status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeGender(genderCode) {
  if (!genderCode) return { code: 'ALL', label: 'All' };
  const upper = genderCode.toUpperCase();
  if (upper === 'ALL' || upper === 'ALL GENDERS' || upper === 'ALL SEXES') {
    return { code: 'ALL', label: 'All' };
  }
  if (upper === 'FEMALE') {
    return { code: 'FEMALE', label: 'Female' };
  }
  if (upper === 'MALE') {
    return { code: 'MALE', label: 'Male' };
  }
  return { code: upper, label: genderCode };
}

function matchesGender(trialGenderCode, selection) {
  if (!selection) return true;
  if (!trialGenderCode || trialGenderCode === 'ALL') return true;
  return trialGenderCode === selection.toUpperCase();
}

function matchesAgeGroup(minYears, maxYears, group) {
  if (!group) return true;
  const min = typeof minYears === 'number' ? minYears : 0;
  const max = typeof maxYears === 'number' ? maxYears : Infinity;
  if (group === '0-17') {
    return min <= 17 && max >= 0;
  }
  if (group === '18+') {
    return max >= 18;
  }
  return true;
}

function normalizeTrial(study) {
  const protocol = study.protocolSection ?? {};
  const identification = protocol.identificationModule ?? {};
  const description = protocol.descriptionModule ?? {};
  const statusModule = protocol.statusModule ?? {};
  const eligibility = protocol.eligibilityModule ?? {};
  const contacts = protocol.contactsLocationsModule ?? {};
  const conditionsModule = protocol.conditionsModule ?? {};

  const nctId = identification.nctId;

  const locationStrings =
    contacts.locations
      ?.filter((location) => (location.country ?? '').toLowerCase() === 'india')
      .map((location) => {
        const parts = [location.facility, location.city, location.state, location.country]
          .filter(Boolean)
          .map((part) => (typeof part === 'string' ? part.trim() : part));
        return parts.join(', ');
      }) ?? [];

  const minAgeRaw = eligibility.minimumAge ?? null;
  const maxAgeRaw = eligibility.maximumAge ?? null;
  const minAgeYears = parseAgeToYears(minAgeRaw);
  const maxAgeYears = parseAgeToYears(maxAgeRaw);
  const ageRange = (() => {
    if (minAgeRaw && maxAgeRaw) return `${minAgeRaw} - ${maxAgeRaw}`;
    if (minAgeRaw) return `From ${minAgeRaw}`;
    if (maxAgeRaw) return `Up to ${maxAgeRaw}`;
    return 'Not specified';
  })();

  const genderInfo = normalizeGender(eligibility.sex ?? eligibility.gender);
  const statusCode = statusModule.overallStatus;

  return {
    nctId,
    title: identification.briefTitle ?? 'Untitled study',
    summary: description.briefSummary ?? null,
    overallStatus: statusCode ?? null,
    displayStatus: formatStatus(statusCode),
    conditions: conditionsModule.conditions ?? [],
    gender: genderInfo.label,
    genderCode: genderInfo.code,
    ageRange,
    minAgeYears,
    maxAgeYears,
    locations: locationStrings.length ? locationStrings : ['India (site details unavailable)'],
    url: nctId ? `https://clinicaltrials.gov/study/${nctId}` : null,
  };
}

export async function fetchTrialsFromApi({ condition, gender, ageGroup }) {
  const params = buildSearchParams({ condition });
  const results = [];
  let nextPageToken;

  for (;;) {
    const url = new URL(BASE_URL);
    url.search = params.toString();
    if (nextPageToken) {
      url.searchParams.set('pageToken', nextPageToken);
    }

    const response = await fetch(url.toString(), {
      headers: {
        accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`ClinicalTrials.gov API error: ${response.status} ${text}`);
    }

    const payload = await response.json();
    const studies = payload.studies ?? [];
    studies.forEach((study) => {
      const normalized = normalizeTrial(study);
      results.push(normalized);
    });

    nextPageToken = payload.nextPageToken;
    if (!nextPageToken || results.length >= MAX_RESULTS) {
      break;
    }
  }

  const filtered = results.filter((trial) => {
    const genderMatches = matchesGender(trial.genderCode, gender);
    const ageMatches = matchesAgeGroup(trial.minAgeYears, trial.maxAgeYears, ageGroup);
    return genderMatches && ageMatches;
  });

  filtered.sort((a, b) => {
    const orderA = STATUS_ORDER[a.overallStatus] ?? STATUS_FILTERS.length;
    const orderB = STATUS_ORDER[b.overallStatus] ?? STATUS_FILTERS.length;
    if (orderA !== orderB) return orderA - orderB;
    return (a.title ?? '').localeCompare(b.title ?? '');
  });

  return filtered.slice(0, MAX_RESULTS);
}
