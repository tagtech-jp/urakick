"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import {
  formatElapsed,
  jpKeepChunks,
  visibleViewers,
  type LiveStatus,
} from "@/lib/live-status";
import { members } from "@/content/members";

type ApiResponse = {
  statuses: Record<string, LiveStatus>;
  fetchedAt: number;
};

export function LiveStatusCard({
  loadingText,
  liveSuffix,
  noneText,
  totalText,
  membersLabel,
}: {
  loadingText: React.ReactNode;
  liveSuffix: React.ReactNode;
  noneText: React.ReactNode;
  totalText: React.ReactNode;
  membersLabel: React.ReactNode;
}) {
  const [statuses, setStatuses] = useState<Record<string, LiveStatus> | null>(
    null,
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;

    async function fetchStatus() {
      try {
        const res = await fetch("/api/live-status", { cache: "no-store" });
        if (cancelled) return;
        if (!res.ok) {
          setStatuses({});
          return;
        }
        const data = (await res.json()) as ApiResponse;
        if (cancelled) return;
        setStatuses(data.statuses);
        setNowMs(Date.now());
      } catch {
        if (!cancelled) setStatuses({});
      }
    }

    fetchStatus();
    const interval = setInterval(fetchStatus, 60_000);
    // Keep elapsed-time labels fresh between polls.
    const tick = setInterval(() => setNowMs(Date.now()), 30_000);

    return () => {
      cancelled = true;
      clearInterval(interval);
      clearInterval(tick);
    };
  }, []);

  const liveMembers =
    statuses === null
      ? null
      : members
          .map((member) => ({ member, status: statuses[member.slug] }))
          .filter(
            (entry): entry is { member: (typeof members)[number]; status: LiveStatus } =>
              entry.status?.isLive === true,
          );
  const liveCount = liveMembers === null ? null : liveMembers.length;

  return (
    <div className="card-elevated rounded-lg bg-card p-6 sm:p-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-[0.3em] text-[var(--accent-kick)]">
            LIVE STATUS
          </p>
          <p className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
            {liveCount === null ? (
              <span className="text-foreground/60">{loadingText}</span>
            ) : liveCount > 0 ? (
              <span>
                <span className="kb text-[var(--accent-pink)]">{liveCount}名</span>
                {liveSuffix}
              </span>
            ) : (
              <span className="text-foreground/85">{noneText}</span>
            )}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="kb">全 {members.length} </span>{totalText}
          </p>
        </div>
        <Link
          href="/members"
          className="rounded-md border border-[var(--accent-kick)]/60 bg-[var(--accent-kick)]/10 px-5 py-2.5 text-sm font-bold tracking-wider text-[var(--accent-kick)] transition-all hover:bg-[var(--accent-kick)]/20"
        >
          {membersLabel} →
        </Link>
      </div>

      {liveMembers !== null && liveMembers.length > 0 ? (
        <ul className="mt-6 grid grid-cols-1 gap-3 border-t border-border/60 pt-6 sm:grid-cols-2">
          {liveMembers.map(({ member, status }) => {
            const viewers = visibleViewers(status);
            const elapsed = formatElapsed(status.startedAt, nowMs);
            const row = (
              <>
                {status.thumbnail ? (
                  // Stream thumbnails come from the platform CDN; plain img
                  // avoids next/image remote-pattern coupling to that host.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={status.thumbnail}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="aspect-video w-28 shrink-0 rounded-md object-cover sm:w-32"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.avatar}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-16 shrink-0 rounded-md object-cover sm:w-20"
                  />
                )}
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-bold">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-pink)] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-pink)]" />
                    </span>
                    <span className="kb">{member.name}</span>
                  </p>
                  {status.title ? (
                    <p className="mt-1 line-clamp-2 text-sm text-foreground/90 [overflow-wrap:anywhere] [text-wrap:balance]">
                      {jpKeepChunks(status.title).map((chunk, i) => (
                        <Fragment key={i}>
                          {i > 0 ? <wbr /> : null}
                          <span className="kb">{chunk}</span>
                        </Fragment>
                      ))}
                    </p>
                  ) : null}
                  <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-bold tracking-wider text-muted-foreground">
                    {status.category ? (
                      <span className="max-w-full truncate rounded border border-border/60 bg-background/60 px-2 py-0.5">
                        {status.category}
                      </span>
                    ) : null}
                    {elapsed ? (
                      <span className="rounded border border-border/60 bg-background/60 px-2 py-0.5">
                        <span className="kb">経過 {elapsed}</span>
                      </span>
                    ) : null}
                    {viewers !== null ? (
                      <span className="rounded border border-border/60 bg-background/60 px-2 py-0.5">
                        👁 {viewers.toLocaleString()}
                      </span>
                    ) : null}
                  </p>
                </div>
              </>
            );
            return (
              <li key={member.slug}>
                {status.liveUrl ? (
                  <a
                    href={status.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} の配信を開く`}
                    className="flex items-start gap-3 rounded-md border border-border/40 bg-background/40 p-3 transition-all hover:border-[var(--accent-pink)]/60 hover:bg-background/70"
                  >
                    {row}
                  </a>
                ) : (
                  <div className="flex items-start gap-3 rounded-md border border-border/40 bg-background/40 p-3">
                    {row}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
