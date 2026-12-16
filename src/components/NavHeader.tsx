import type { AppRoute } from "../types/garden";
import { SproutMark } from "./CustomIcons";

interface NavHeaderProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: { id: AppRoute; label: string }[] = [
  { id: "home", label: "Garden" },
  { id: "collection", label: "Collection" },
  { id: "stats", label: "Stats" },
  { id: "settings", label: "Settings" },
];

export function NavHeader({
  activeRoute,
  onNavigate,
}: NavHeaderProps) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "11px 28px",
        borderBottom: "1px solid var(--border-warm)",
        backgroundColor: "var(--bg-cream)",
      }}
    >
      <button
        type="button"
        onClick={() => onNavigate("home")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          textAlign: "left",
        }}
      >
        <SproutMark size={18} />
        <span
          className="font-display"
          style={{
            fontSize: "16px",
            fontWeight: 500,
            color: "var(--ink-primary)",
            letterSpacing: "-0.01em",
          }}
        >
          DeskGarden
        </span>
      </button>

      <nav
        aria-label="Primary navigation"
        style={{ display: "flex", alignItems: "center", gap: "4px" }}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = item.id === activeRoute;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              style={{
                padding: "6px 13px",
                borderRadius: "var(--radius-pill)",
                fontSize: "13px",
                fontWeight: isActive ? 600 : 500,
                color: isActive ? "var(--green-deep)" : "var(--ink-secondary)",
                backgroundColor: isActive ? "var(--sage-wash)" : "transparent",
                transition: "background-color 150ms ease, color 150ms ease",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
