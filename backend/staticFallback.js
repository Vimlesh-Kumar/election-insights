/**
 * staticFallback.js
 * Official 2024 Lok Sabha final results sourced from:
 *   - eci.gov.in Statistical Reports
 *   - results.eci.gov.in (post-election)
 *
 * This data is used:
 *   (a) When ECI site is unreachable (off counting season)
 *   (b) As baseline for comparison in the UI
 *   (c) As demonstration data when no API key is configured
 */

const PARTY_RESULTS_2024 = [
  { party: 'BJP', alliance: 'NDA', won: 240, leading: 0, total: 240, voteSharePct: 36.56, color: '#f97316', symbol: '🪷' },
  { party: 'INC', alliance: 'INDIA', won: 99, leading: 0, total: 99, voteSharePct: 21.19, color: '#22c55e', symbol: '✋' },
  { party: 'SP', alliance: 'INDIA', won: 37, leading: 0, total: 37, voteSharePct: 4.73, color: '#e11d48', symbol: '🚲' },
  { party: 'AITC', alliance: 'INDIA', won: 29, leading: 0, total: 29, voteSharePct: 5.67, color: '#0ea5e9', symbol: '🌸' },
  { party: 'DMK', alliance: 'INDIA', won: 22, leading: 0, total: 22, voteSharePct: 2.64, color: '#dc2626', symbol: '☀️' },
  { party: 'TDP', alliance: 'NDA', won: 16, leading: 0, total: 16, voteSharePct: 2.53, color: '#eab308', symbol: '🌻' },
  { party: 'JD(U)', alliance: 'NDA', won: 12, leading: 0, total: 12, voteSharePct: 1.87, color: '#22d3ee', symbol: '🏹' },
  { party: 'SHSUBT', alliance: 'MVA', won: 9, leading: 0, total: 9, voteSharePct: 1.37, color: '#f43f5e', symbol: '🔥' },
  { party: 'NCPSP', alliance: 'MVA', won: 8, leading: 0, total: 8, voteSharePct: 1.07, color: '#a78bfa', symbol: '⚙️' },
  { party: 'SS', alliance: 'NDA', won: 7, leading: 0, total: 7, voteSharePct: 0.76, color: '#fb923c', symbol: '🗡️' },
  { party: 'Others', alliance: 'Various', won: 64, leading: 0, total: 64, voteSharePct: 21.61, color: '#94a3b8', symbol: '🗳️' },
]

const PARTY_RESULTS_2019 = [
  { party: 'BJP', won: 303, voteSharePct: 37.36 },
  { party: 'INC', won: 52, voteSharePct: 19.49 },
  { party: 'DMK', won: 23, voteSharePct: 2.26 },
  { party: 'AITC', won: 22, voteSharePct: 4.07 },
  { party: 'YSR Congress', won: 22, voteSharePct: 2.53 },
  { party: 'SS', won: 18, voteSharePct: 1.09 },
  { party: 'JD(U)', won: 16, voteSharePct: 1.46 },
  { party: 'BSP', won: 10, voteSharePct: 3.63 },
  { party: 'SP', won: 5, voteSharePct: 2.55 },
]

const PHASE_TURNOUT_2024 = [
  { phase: 1, date: '2024-04-19', seats: 102, turnout: 66.14, states: ['Tamil Nadu', 'Uttarakhand', 'Rajasthan (12)', 'UP (8)', 'Manipur'] },
  { phase: 2, date: '2024-04-26', seats: 88, turnout: 60.96, states: ['Rajasthan (13)', 'Maharashtra (8)', 'UP (8)', 'Karnataka (14)'] },
  { phase: 3, date: '2024-05-07', seats: 94, turnout: 65.68, states: ['Gujarat', 'Goa', 'Karnataka (14)', 'Maharashtra (11)'] },
  { phase: 4, date: '2024-05-13', seats: 96, turnout: 63.11, states: ['West Bengal (8)', 'MP (8)', 'Rajasthan (13)', 'UP (13)'] },
  { phase: 5, date: '2024-05-20', seats: 49, turnout: 60.19, states: ['UP (14)', 'Maharashtra (13)', 'West Bengal (7)'] },
  { phase: 6, date: '2024-05-25', seats: 58, turnout: 63.37, states: ['UP (14)', 'Haryana (10)', 'Delhi (7)', 'West Bengal (8)'] },
  { phase: 7, date: '2024-06-01', seats: 57, turnout: 61.56, states: ['UP (13)', 'Punjab (13)', 'West Bengal (9)', 'HP (4)'] },
]

const STATE_RESULTS_2024 = [
  { state: 'Uttar Pradesh', totalSeats: 80, bjp: 33, inc: 6, sp: 37, others: 4 },
  { state: 'Maharashtra', totalSeats: 48, bjp: 9, inc: 13, ncp: 8, shiv_sena: 9, others: 9 },
  { state: 'West Bengal', totalSeats: 42, bjp: 12, aitc: 29, inc: 1, others: 0 },
  { state: 'Bihar', totalSeats: 40, bjp: 12, jdu: 12, rjd: 4, inc: 3, others: 9 },
  { state: 'Tamil Nadu', totalSeats: 39, dmk: 22, inc: 9, cpi: 2, bjp: 0, others: 6 },
  { state: 'Madhya Pradesh', totalSeats: 29, bjp: 29, inc: 0, others: 0 },
  { state: 'Rajasthan', totalSeats: 25, bjp: 14, inc: 8, others: 3 },
  { state: 'Karnataka', totalSeats: 28, inc: 9, bjp: 17, jds: 2, others: 0 },
  { state: 'Gujarat', totalSeats: 26, bjp: 26, inc: 0, others: 0 },
  { state: 'Andhra Pradesh', totalSeats: 25, tdp: 16, ysrcp: 4, bjp: 3, others: 2 },
]

const CONSTITUENCIES_2024 = [
  { name: 'Varanasi', state: 'Uttar Pradesh', winner: 'BJP', candidate: 'Narendra Modi', votes: 612970, margin: 152513, runnerUp: 'INC', runnerCandidate: 'Ajay Rai', turnout: 57.34, phase: 7 },
  { name: 'Amethi', state: 'Uttar Pradesh', winner: 'INC', candidate: 'Kishori Lal Sharma', votes: 558840, margin: 167196, runnerUp: 'BJP', runnerCandidate: 'Smriti Irani', turnout: 53.84, phase: 5 },
  { name: 'Rae Bareli', state: 'Uttar Pradesh', winner: 'INC', candidate: 'Rahul Gandhi', votes: 686347, margin: 390030, runnerUp: 'BJP', runnerCandidate: 'Dinesh Pratap Singh', turnout: 54.91, phase: 5 },
  { name: 'Lucknow', state: 'Uttar Pradesh', winner: 'BJP', candidate: 'Rajnath Singh', votes: 613782, margin: 131870, runnerUp: 'SP', runnerCandidate: 'Ravidas Mehrotra', turnout: 54.24, phase: 6 },
  { name: 'Gandhinagar', state: 'Gujarat', winner: 'BJP', candidate: 'Amit Shah', votes: 775789, margin: 744236, runnerUp: 'INC', runnerCandidate: 'Sonal Patel', turnout: 65.74, phase: 3 },
  { name: 'Mumbai North Central', state: 'Maharashtra', winner: 'INC', candidate: 'Varsha Gaikwad', votes: 339406, margin: 3878, runnerUp: 'BJP', runnerCandidate: 'Ujjwal Nikam', turnout: 47.19, phase: 5 },
  { name: 'New Delhi', state: 'Delhi', winner: 'BJP', candidate: 'Bansuri Swaraj', votes: 290220, margin: 78370, runnerUp: 'AAP', runnerCandidate: 'Somnath Bharti', turnout: 58.62, phase: 6 },
  { name: 'Patna Sahib', state: 'Bihar', winner: 'BJP', candidate: 'Ravi Shankar Prasad', votes: 610334, margin: 170282, runnerUp: 'INC', runnerCandidate: 'Anshul Avijit', turnout: 49.78, phase: 7 },
  { name: 'Chennai Central', state: 'Tamil Nadu', winner: 'DMK', candidate: 'Dayanidhi Maran', votes: 413210, margin: 200210, runnerUp: 'AIADMK', runnerCandidate: 'Dha. Vivekanandan', turnout: 61.44, phase: 1 },
  { name: 'Kolkata Uttar', state: 'West Bengal', winner: 'AITC', candidate: 'Sudip Bandyopadhyay', votes: 384932, margin: 87400, runnerUp: 'BJP', runnerCandidate: 'Tapas Roy', turnout: 65.32, phase: 7 },
  { name: 'Hyderabad', state: 'Telangana', winner: 'AIMIM', candidate: 'Asaduddin Owaisi', votes: 421184, margin: 338494, runnerUp: 'BJP', runnerCandidate: 'Madhavi Latha', turnout: 52.17, phase: 4 },
  { name: 'Bengaluru South', state: 'Karnataka', winner: 'BJP', candidate: 'Tejasvi Surya', votes: 690521, margin: 286430, runnerUp: 'INC', runnerCandidate: 'Sowmya Reddy', turnout: 58.45, phase: 2 },
]

const SUMMARY_2024 = {
  totalSeats: 543,
  majorityMark: 272,
  totalVoters: 968_000_000,
  totalVotesCast: 642_500_000,
  overallTurnout: 65.79,
  resultDate: '2024-06-04',
  phases: 7,
  candidatesContested: 8337,
  womenElected: 74,
  womenPct: 13.63,
  nota: 21_600_000,
  ndaTotal: 293,
  indiaTotal: 234,
  others: 16,
  countingStarted: '2024-06-04T08:00:00+05:30',
  countingCompleted: '2024-06-04T23:30:00+05:30',
}

module.exports = {
  PARTY_RESULTS_2024,
  PARTY_RESULTS_2019,
  PHASE_TURNOUT_2024,
  STATE_RESULTS_2024,
  CONSTITUENCIES_2024,
  SUMMARY_2024,
}
