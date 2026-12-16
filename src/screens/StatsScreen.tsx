import type { GardenStats } from "../types/garden";

interface StatsScreenProps {
  stats: GardenStats;
}

function formatDuration(seconds: number): string {
  const totalMins = Math.floor(seconds / 60);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function StatsScreen({ stats }: StatsScreenProps) {
  const maxSeconds = Math.max(
    60,
    ...stats.lastSevenDays.map((d) => d.focusedSeconds)
  );

  return (
    <div className="screen-enter" style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      <div>
        <h1 className="text-h1">Your focus rhythm</h1>
        <p className="text-secondary" style={{ margin: "4px 0 0" }}>
          Stored privately on this PC.
        </p>
      </div>

      <div
        className="paper-card"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          padding: "20px 24px",
          gap: "16px",
        }}
      >
        <div>
          <span className="text-caption">Today</span>
          <div className="text-h2 tabular-nums" style={{ marginTop: "4px" }}>
            {formatDuration(stats.todaySeconds)}
          </div>
          <span className="text-caption">{stats.todaySessions} sessions</span>
        </div>

        <div>
          <span className="text-caption">This week</span>
          <div className="text-h2 tabular-nums" style={{ marginTop: "4px" }}>
            {formatDuration(stats.weekSeconds)}
          </div>
          <span className="text-caption">{stats.weekSessions} sessions</span>
        </div>

        <div>
          <span className="text-caption">Total sessions</span>
          <div className="text-h2 tabular-nums" style={{ marginTop: "4px" }}>
            {stats.totalSessions}
          </div>
          <span className="text-caption">{formatDuration(stats.totalSeconds)} total</span>
        </div>

        <div>
          <span className="text-caption">Current streak</span>
          <div className="text-h2 tabular-nums" style={{ marginTop: "4px" }}>
            {stats.currentStreak} {stats.currentStreak === 1 ? "day" : "days"}
          </div>
          <span className="text-caption">Consecutive days</span>
        </div>
      </div>

      <section className="paper-card" style={{ padding: "24px" }}>
        <h2 className="text-h2" style={{ marginBottom: "16px" }}>
          Last 7 days
        </h2>
        {stats.lastSevenDays.length === 0 ? (
          <p className="text-secondary" style={{ margin: 0 }}>
            Complete your first focus session to see your weekly chart.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              alignItems: "end",
              gap: "12px",
              height: "140px",
              paddingTop: "16px",
              borderBottom: "1px solid var(--border-warm)",
            }}
          >
            {stats.lastSevenDays.map((day) => {
              const heightPct = Math.round((day.focusedSeconds / maxSeconds) * 100);
              return (
                <div
                  key={day.date}
                  style={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <div
                    title={`${day.label}: ${Math.floor(day.focusedSeconds / 60)}m`}
                    style={{
                      width: "28px",
                      height: `${Math.max(day.focusedSeconds > 0 ? 8 : 2, heightPct)}%`,
                      borderRadius: "6px 6px 2px 2px",
                      backgroundColor:
                        day.focusedSeconds > 0 ? "var(--sage)" : "var(--surface-sand)",
                    }}
                  />
                  <span className="text-caption" style={{ paddingBottom: "6px" }}>
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
