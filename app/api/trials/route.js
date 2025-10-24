import { NextResponse } from 'next/server';
import fallbackTrials from '../../../data/fallbackTrials';
import { fetchTrialsFromApi } from '../../../lib/trials';
import { getCacheEntry, setCacheEntry, isCacheEntryFresh } from '../../../lib/cache';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const condition = searchParams.get('condition')?.trim();
  const gender = searchParams.get('gender');
  const ageGroup = searchParams.get('ageGroup');

  if (!condition || !gender || !ageGroup) {
    return NextResponse.json(
      { message: 'Condition, gender, and age group are required.' },
      { status: 400 }
    );
  }

  const cacheKey = `${condition.toLowerCase()}|${gender}|${ageGroup}`;

  try {
    const cached = await getCacheEntry(cacheKey);
    if (isCacheEntryFresh(cached)) {
      return NextResponse.json(
        {
          results: cached.data,
          cachedAt: new Date(cached.timestamp).toISOString(),
          message: cached.data.length
            ? 'Showing cached trials refreshed within the last two weeks.'
            : 'There were no results available for this search. Showing cached response.',
        },
        {
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const trials = await fetchTrialsFromApi({ condition, gender, ageGroup });
    const updatedEntry = await setCacheEntry(cacheKey, trials);

    return NextResponse.json(
      {
        results: trials,
        cachedAt: new Date(updatedEntry.timestamp).toISOString(),
        message: trials.length
          ? 'Found matching trials in India.'
          : 'There were no results available for this search.',
      },
      {
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch (error) {
    console.error('Trial fetch error', error);
    const cached = await getCacheEntry(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          results: cached.data,
          cachedAt: new Date(cached.timestamp).toISOString(),
          message: 'Serving cached results due to an upstream error.',
        },
        {
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    return NextResponse.json(
      {
        results: fallbackTrials,
        cachedAt: null,
        message:
          'Unable to contact ClinicalTrials.gov right now. Showing representative trial data while the connection is restored.',
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
