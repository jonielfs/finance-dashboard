import type { HistoryData, ChartPoint } from "../contracts";
export function chartPoints(json: HistoryData): ChartPoint[] {
  const totalsArray = json.totals.map((v) => Number(v) || 0);

  const windowSize = 3;

  const movingAvg = totalsArray.map((_, index) => {
    const slice = totalsArray
      .slice(Math.max(0, index - windowSize + 1), index + 1)
      .filter((v) => v > 0);

    if (slice.length === 0) return null;

    const avg = slice.reduce((sum, v) => sum + v, 0) / slice.length;

    return Number(avg.toFixed(2));
  });

  const formatted = json.months.map((month, index) => {
    const [year, m] = month.split("-");

    const totals = Number(json.totals[index] || 0);
    const commitments = Number(json.commitments[index] || 0);
    const goals = Number(json.goals[index] || 0);

    return {
      month: `${m}/${year.slice(2)}`,
      totals: totals > 0 ? totals : null,
      commitments,
      goals,
      avg: movingAvg[index],
    };
  });

  return formatted;
}
export function indicators(data: HistoryData, today = new Date()) {
  const index =
    data.activeMonthKey === null
      ? -1
      : data.months.indexOf(data.activeMonthKey);
  const currentMonth = data.totals[index] > 0 ? data.totals[index] : 0;
  const goal = currentMonth > 0 ? data.goals[index] : 0;

  const dayOfMonth = today.getDate();

  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0,
  ).getDate();

  const avgDaily = dayOfMonth > 0 ? currentMonth / dayOfMonth : 0;

  const remainingGoal = Math.max(goal - currentMonth, 0);

  const remainingDays = Math.max(daysInMonth - dayOfMonth, 1);

  const idealDaily = remainingGoal / remainingDays;

  return { currentMonth, goal, avgDaily, idealDaily };
}
