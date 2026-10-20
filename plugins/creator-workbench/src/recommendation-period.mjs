/** Display the period attached to a research record without assuming a 30-day window. */
/** @param row - Stored recommendation. @returns Its measured period, or an explicit missing label. */
export function recommendationPeriod(row){return row?.periodDays?`${row.periodDays}天`:'暂无数据';}
