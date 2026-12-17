import Image from "next/image";
import type { Member } from "@/content/members";
import {
  formatElapsed,
  visibleViewers,
  type LiveStatus,
} from "@/lib/live-status";
import { XIcon } from "@/components/x-icon";
import { KickIcon } from "@/components/kick-icon";
import { cn } from "@/lib/utils";

const PLATFORM_LABEL: Record<string, string> = {
  kick: "KICK",
  youtube: "YOUTUBE",
  twitch: "TWITCH",
  fuwacchi: "FUWACCHI",
  niconico: "NICONICO",
  twitcasting: "TWITCASTING",
};

function LiveBadge({ status }: { status: LiveStatus }) {
  if (!status.isLive) {
    return (
      <span className="absolute left-3 top-3 rounded border border-border/60 bg-background/70 px-2 py-0.5 text-[10px] font-bold tracking-widest text-muted-foreground backdrop-blur">
        OFFLINE
      </span>
    );
  }
  return (
    <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded border border-[var(--accent-pink)]/70 bg-background/85 px-2 py-0.5 text-[10px] font-bold tracking-widest text-[var(--accent-pink)] live-pulse backdrop-blur">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-pink)] opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent-pink)]" />
      </span>
      LIVE
      {status.platform ? (
        <span className="text-muted-foreground/80">
          / {PLATFORM_LABEL[status.platform] ?? status.platform.toUpperCase()}
        </span>
      ) : null}
    </span>
  );
}

function RoleChip({ role }: { role: string }) {
  const isLeader = role.includes("団長");
  const label = isLeader
    ? "団長"
    : (role.split("/").pop()?.trim() ?? role);
  if (!label) return null;
  return (
    <span
      title={role}
      className={cn(
        "kb shrink-0 rounded px-2 py-0.5 text-[11px] font-black tracking-widest",
        isLeader
          ? "bg-[var(--accent-kick)] text-black shadow-[0_0_12px_rgba(83,252,24,0.45)]"
          : "border border-border/60 bg-background/60 text-muted-foreground",
      )}
    >
      {label}
    </span>
  );
}

export function MemberCard({
  member,
  status,
  bioChunks,
  openLabel,
  nowMs,
}: {
  member: Member;
  status: LiveStatus;
  bioChunks: string[];
  openLabel: React.ReactNode;
  nowMs: number;
}) {
  const xSocial = member.socials.find((s) => s.platform === "x");
  const kickPlatform = member.streamingPlatforms.find(
    (p) => p.platform === "kick",
  );
  // Fuwacchi link: streaming platform entry wins, socials entry is the
  // fallback. Data is added separately; rendering supports both shapes.
  const fuwacchiUrl =
    member.streamingPlatforms.find((p) => p.platform === "fuwacchi")?.url ??
    member.socials.find((s) => s.platform === "fuwacchi")?.url;

  const kickUrl =
    kickPlatform?.url ??
    member.streamingPlatforms[0]?.url;

  const viewers = status.isLive ? visibleViewers(status) : null;
  const elapsed = status.isLive
    ? formatElapsed(status.startedAt, nowMs)
    : null;

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-lg bg-card",
        status.isLive ? "live-border-red" : "card-elevated",
        kickUrl && "cursor-pointer",
      )}
    >
      {kickUrl && (
        <a
          href={kickUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.name} の Kick チャンネルを開く`}
          className="absolute inset-0 z-0"
        />
      )}
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={member.avatar}
          alt={member.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={cn(
            "object-cover transition-transform duration-500 group-hover:scale-105",
            !status.isLive && "saturate-[0.7] group-hover:saturate-100",
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/20 to-transparent" />

        <LiveBadge status={status} />

        {viewers !== null ? (
          <span className="absolute right-3 top-3 rounded border border-border/60 bg-background/85 px-2 py-0.5 text-[10px] font-bold tracking-widest text-foreground/85 backdrop-blur">
            👁 {viewers.toLocaleString()}
          </span>
        ) : null}

        {(kickPlatform || xSocial || fuwacchiUrl) && (
          <div className="absolute right-3 bottom-3 z-10 flex items-center gap-2">
            {fuwacchiUrl ? (
              <a
                href={fuwacchiUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} の ふわっち プロフィール`}
                className="flex h-9 items-center justify-center rounded-md border border-[var(--accent-pink)]/60 bg-background/85 px-2.5 text-[11px] font-black tracking-wider text-[var(--accent-pink)] backdrop-blur transition-all hover:bg-[var(--accent-pink)]/20 hover:scale-105"
              >
                <span className="kb">ふわっち</span>
              </a>
            ) : null}
            {kickPlatform ? (
              <a
                href={kickPlatform.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} の Kick チャンネル`}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--accent-kick)]/60 bg-background/85 text-[var(--accent-kick)] backdrop-blur transition-all hover:bg-[var(--accent-kick)]/20 hover:scale-105"
              >
                <KickIcon size={18} />
              </a>
            ) : null}
            {xSocial ? (
              <a
                href={xSocial.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} の X プロフィール`}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-foreground/30 bg-background/85 text-foreground backdrop-blur transition-all hover:border-foreground hover:bg-foreground/10 hover:scale-105"
              >
                <XIcon size={15} />
              </a>
            ) : null}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h3 className="font-display text-3xl leading-tight text-foreground sm:text-4xl">
              <span className="kb">{member.name}</span>
            </h3>
            <RoleChip role={member.role} />
          </div>
          {member.handle ? (
            <p className="mt-1 truncate font-mono text-xs text-muted-foreground">
              {member.handle}
            </p>
          ) : null}
          {kickPlatform ? (
            <p className="mt-1 truncate font-mono text-xs text-[var(--accent-kick)]/80">
              {kickPlatform.username}
            </p>
          ) : null}
        </div>

        {status.isLive && status.title ? (
          <div className="marquee">
            <div className="marquee-track">
              <span className="whitespace-nowrap text-sm text-foreground/90">
                🎙 {status.title}
              </span>
              <span
                className="whitespace-nowrap text-sm text-foreground/90"
                aria-hidden="true"
              >
                🎙 {status.title}
              </span>
            </div>
          </div>
        ) : member.bio ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {bioChunks.map((c, i) => (
              <span key={i}>
                {i > 0 ? <wbr /> : null}
                <span className="kb">{c}</span>
              </span>
            ))}
          </p>
        ) : null}

        {status.isLive && status.thumbnail ? (
          // Stream thumbnails come from the platform CDN; plain img avoids
          // next/image remote-pattern coupling to that host.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={status.thumbnail}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="aspect-video w-full rounded-md object-cover"
          />
        ) : null}

        {status.isLive && (status.category || elapsed) ? (
          <p className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold tracking-wider text-muted-foreground">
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
          </p>
        ) : null}

        {status.isLive && status.liveUrl ? (
          <a
            href={status.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 mt-2 inline-flex items-center justify-center gap-2 rounded-md border border-[var(--accent-pink)]/60 bg-[var(--accent-pink)]/15 px-3 py-2 text-xs font-bold tracking-widest text-[var(--accent-pink)] transition-all hover:bg-[var(--accent-pink)]/25"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-pink)] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent-pink)]" />
            </span>
            {openLabel} →
          </a>
        ) : null}
      </div>
    </article>
  );
}
