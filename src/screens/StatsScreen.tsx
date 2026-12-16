import { getTreeById } from "../trees/registry";
import type { GardenStats } from "../types/garden";

interface StatsScreenProps {
  stats: GardenStats;
}

function formatMinutesOrHours(seconds: number): string {
  const totalMins = Math.floor(seconds / 60);
  if (totalMins < 60) return `${totalMins} min`;
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (mins === 0) return `${hours} hr`;
  return `${hours}h ${mins}m`;
}

export function StatsScreen({ stats }: StatsScreenProps) {
  const maxMinutes = Math.max(
    1,
    ...stats.lastSevenDays.map((d) => Math.round(d.focusedSeconds / 60))
  );
  const todayMinutes = Math.floor(stats.todaySeconds / 60);
  const weekMinutes = Math.floor(stats.weekSeconds / 60);

  return (
    <div className="screen-enter" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <h1 className="text-h1">Your focus rhythm</h1>
        <p className="text-secondary" style={{ margin: "4px 0 0" }}>
          Quiet progress recorded locally on this PC.
        </p>
      </div>

      <div
        className="paper-card"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          padding: "20px 24px",
          gap: "16px",
        }}
      >
        <div>
          <span className="text-caption">Today</span>
          <div className="text-h2 tabular-nums" style={{ marginTop: "4px" }}>
            {todayMinutes} min
          </div>
          <span className="text-caption">
            {stats.todaySessions} {stats.todaySessions === 1 ? "session" : "sessions"}
          </span>
        </div>

        <div>
          <span className="text-caption">This week</span>
          <div className="text-h2 tabular-nums" style={{ marginTop: "4px" }}>
            {weekMinutes} min
          </div>
          <span className="text-caption">
            {stats.weekSessions} {stats.weekSessions === 1 ? "session" : "sessions"}
          </span>
        </div>

        <div>
          <span className="text-caption">Total sessions</span>
          <div className="text-h2 tabular-nums" style={{ marginTop: "4px" }}>
            {stats.totalSessions}
          </div>
          <span className="text-caption">
            {formatMinutesOrHours(stats.totalSeconds)} total
          </span>
        </div>

        <div>
          <span className="text-caption">Current streak</span>
          <div className="text-h2 tabular-nums" style={{ marginTop: "4px" }}>
            {stats.currentStreak} {stats.currentStreak === 1 ? "day" : "days"}
          </div>
          <span className="text-caption">
            {stats.currentStreak === 0
              ? "Ready when you are"
              : "Consecutive days with a session"}
          </span>
        </div>
      </div>

      {/* 7-day simple bar chart in approved botanical colours */}
      <section className="paper-card" style={{ padding: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "16px" }}>
          <h2 className="text-h2">Last 7 days</h2>
          <span className="text-caption">Minutes focused per day</span>
        </div>

        {stats.lastSevenDays.length === 0 ? (
          <p className="text-secondary" style={{ margin: 0 }}>
            Complete a focus session to start your weekly chart.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              alignItems: "end",
              gap: "12px",
              height: "156px",
              paddingTop: "12px",
            }}
          >
            {stats.lastSevenDays.map((day, idx) => {
              const mins = Math.round(day.focusedSeconds / 60);
              const heightPct = mins > 0 ? Math.max(10, Math.round((mins / maxMinutes) * 100)) : 4;
              const isToday = idx === stats.lastSevenDays.length - 1;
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
                  <span className="text-caption tabular-nums" style={{ fontSize: "11px" }}>
                    {mins > 0 ? `${mins}m` : ""}
                  </span>
                  <div
                    style={{
                      width: "100%",
                      maxWidth: "36px",
                      flex: 1,
                      display: "flex",
                      alignItems: "flex-end",
                      borderBottom: "1px solid var(--border-warm)",
                    }}
                  >
                    <div
                      title={`${day.label}: ${mins} min`}
                      style={{
                        width: "100%",
                        height: `${heightPct}%`,
                        borderRadius: "6px 6px 2px 2px",
                        backgroundColor:
                          mins > 0
                            ? isToday
                              ? "var(--green-deep)"
                              : "var(--sage)"
                            : "var(--surface-sand)",
                        transition: "height 240ms ease",
                      }}
                    />
                  </div>
                  <span
                    className="text-caption"
                    style={{
                      color: isToday ? "var(--ink-primary)" : "var(--ink-muted)",
                      fontWeight: isToday ? 600 : 400,
                    }}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent sessions list */}
      {stats.recentSessions.length > 0 && (
        <section className="paper-card" style={{ padding: "20px 24px" }}>
          <h2 className="text-h2" style={{ marginBottom: "12px" }}>
            Recent trees grown
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {stats.recentSessions.slice(0, 6).map((s) => {
              const tree = getTreeById(s.speciesId);
              const mins = Math.max(1, Math.round(s.focusedSeconds / 60));
              return (
                <div
                  key={s.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 0",
                    borderBottom: "1px solid var(--border-warm)",
                  }}
                >
                  <span className="text-body">
                    <strong>{tree.name}</strong> · {mins} min
                  </span>
                  <span className="text-caption">
                    {s.localDate} · {s.timeOfDay}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
