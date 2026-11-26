"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { useMood } from "@/mood";
import { useHold } from "@/lib/useHold";

const SECTIONS = [
  "Profile",
  "Notifications",
  "Security",
  "Team",
  "Billing",
] as const;

type Section = (typeof SECTIONS)[number];

function Panel({ section }: { section: Section }) {
  if (section === "Profile") {
    return (
      <>
        <h3>Profile</h3>
        <p>Your name and the email on your account.</p>
        <div className="form" key="Profile" style={{ maxWidth: 300 }}>
          <div className="field">
            <label htmlFor="profile-name">Name</label>
            <input id="profile-name" defaultValue="Maya Chen" />
          </div>
          <div className="field">
            <label htmlFor="profile-email">Email</label>
            <input id="profile-email" defaultValue="maya@example.com" />
          </div>
        </div>
      </>
    );
  }

  if (section === "Notifications") {
    return (
      <>
        <h3>Notifications</h3>
        <p>What we send you before and after your booking.</p>
        <div className="form" key="Notifications" style={{ maxWidth: 300 }}>
          <label className="terms" style={{ color: "var(--ink)" }}>
            <input type="checkbox" defaultChecked />
            <span className="terms-box" aria-hidden="true" />
            <span>Booking reminders</span>
          </label>
          <label className="terms" style={{ color: "var(--ink)" }}>
            <input type="checkbox" defaultChecked />
            <span className="terms-box" aria-hidden="true" />
            <span>Receipts and account updates</span>
          </label>
        </div>
      </>
    );
  }

  if (section === "Security") {
    return (
      <>
        <h3>Security</h3>
        <p>Your password and sign-in details.</p>
        <div className="form" key="Security" style={{ maxWidth: 300 }}>
          <div className="field">
            <label htmlFor="security-password">Password</label>
            <input id="security-password" type="password" defaultValue="demo2026" />
          </div>
        </div>
      </>
    );
  }

  if (section === "Team") {
    return (
      <>
        <h3>Team</h3>
        <p>People who can use this account.</p>
        <div className="form" key="Team" style={{ maxWidth: 300 }}>
          <div className="field">
            <label htmlFor="team-name">Team name</label>
            <input id="team-name" defaultValue="Maya's team" />
          </div>
        </div>
      </>
    );
  }

  return null;
}

export function LostSetting() {
  const { mood, report } = useMood();
  const [active, setActive] = useState<Section>("Profile");
  const [visited, setVisited] = useState<Set<Section>>(
    () => new Set<Section>(["Profile"]),
  );
  const [search, setSearch] = useState("");
  const [searchDismissed, setSearchDismissed] = useState(false);
  const [saved, setSaved] = useState(false);

  const modelLost = useHold(mood === "lost", 60_000);
  const showHelp =
    !searchDismissed &&
    active !== "Billing" &&
    (visited.size >= 3 || modelLost);

  useEffect(() => {
    if (
      !showHelp ||
      mood === "lost" ||
      mood === "away" ||
      search.trim() !== ""
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearch("");
      setSearchDismissed(true);
    }, 8000);

    return () => window.clearTimeout(timer);
  }, [showHelp, mood, search]);

  const dismissSearch = () => {
    setSearch("");
    setSearchDismissed(true);
  };

  const visit = (section: Section) => {
    setActive(section);
    setSaved(false);
    if (section === "Billing") dismissSearch();
    setVisited((current) => {
      const next = new Set(current);
      next.add(section);
      return next;
    });
    report({ kind: "section", id: section });
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return SECTIONS;
    return SECTIONS.filter((section) =>
      section.toLowerCase().includes(query),
    );
  }, [search]);

  return (
    <div className="scene">
      <div className="settings-head">
        <h2>Settings</h2>
        <span>Demo account</span>
      </div>

      <div className="settings-body">
        <nav className="settings-nav" aria-label="Settings sections">
          {filtered.map((section, index) => (
            <Fragment key={section}>
              {section === "Billing" && index > 0 && (
                <div className="nav-divider" />
              )}
              <button
                type="button"
                data-active={active === section}
                aria-current={active === section ? "page" : undefined}
                onClick={() => visit(section)}
              >
                {section}
              </button>
            </Fragment>
          ))}
          {filtered.length === 0 && (
            <p className="nav-empty">No settings found.</p>
          )}
        </nav>

        <div className="settings-panel">
          {showHelp && (
            <div
              className="settings-search"
              data-mood-ignore
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.stopPropagation();
                  dismissSearch();
                }
              }}
            >
              <div className="settings-search-head">
                <label htmlFor="settings-search">
                  Looking for something? Search settings.
                </label>
                <button
                  type="button"
                  className="settings-search-close"
                  aria-label="Close settings search"
                  onClick={dismissSearch}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
              <input
                id="settings-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search settings"
              />
            </div>
          )}

          {active === "Billing" ? (
            <>
              <h3>Billing</h3>
              <p>Change the email on your receipts.</p>
              <div className="billing-form">
                <div className="field">
                  <label htmlFor="billing-email">Billing email</label>
                  <input
                    id="billing-email"
                    type="email"
                    defaultValue="maya@example.com"
                  />
                </div>
                <button
                  type="button"
                  className="small-primary"
                  onClick={() => setSaved(true)}
                >
                  Save
                </button>
                {saved && <p className="saved">Billing email updated.</p>}
              </div>
            </>
          ) : (
            <Panel section={active} />
          )}
        </div>
      </div>
    </div>
  );
}
