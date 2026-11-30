import { NextResponse } from 'next/server';
import { queryLocalSearch } from '@/lib/search/index';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? '';
  const results = queryLocalSearch(q, 18);
  return NextResponse.json({ results });
}
