import { apiRequest } from '../../../services/api';

export async function fetchMatches(params = {}) {
  const qs = new URLSearchParams();
  if (params.status && params.status !== 'ALL') qs.set('status', params.status);
  if (params.format && params.format !== 'ALL') qs.set('format', params.format);
  if (params.team && params.team !== 'ALL') qs.set('team', params.team);
  if (params.tournament && params.tournament !== 'ALL') qs.set('tournament', params.tournament);
  if (params.search) qs.set('search', params.search);

  const query = qs.toString();
  return apiRequest(`/matches${query ? `?${query}` : ''}`);
}

export async function fetchTeams() {
  return apiRequest('/teams');
}

export async function fetchCricketNews() {
  return apiRequest('/news');
}

