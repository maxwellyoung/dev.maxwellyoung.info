import Image from "next/image";
import type { Project } from "@/lib/projects";

type ProjectMediaVariant = "row" | "detail" | "hover";

const toneClasses = {
  slate: {
    surface: "bg-slate-950 text-white",
    accent: "bg-slate-400/20 text-slate-100",
    line: "border-white/10",
    glow: "bg-slate-300/10",
  },
  teal: {
    surface: "bg-teal-950 text-white",
    accent: "bg-teal-300/20 text-teal-50",
    line: "border-white/10",
    glow: "bg-cyan-300/10",
  },
  amber: {
    surface: "bg-stone-950 text-white",
    accent: "bg-amber-300/20 text-amber-50",
    line: "border-white/10",
    glow: "bg-amber-300/10",
  },
  forest: {
    surface: "bg-emerald-950 text-white",
    accent: "bg-emerald-300/20 text-emerald-50",
    line: "border-white/10",
    glow: "bg-lime-300/10",
  },
  plum: {
    surface: "bg-neutral-950 text-white",
    accent: "bg-fuchsia-300/20 text-fuchsia-50",
    line: "border-white/10",
    glow: "bg-fuchsia-300/10",
  },
} as const;

interface ProjectMediaProps {
  project: Pick<Project, "slug" | "name" | "description" | "screenshots" | "thumb" | "cover" | "tags" | "collection">;
  variant: ProjectMediaVariant;
  priority?: boolean;
  sizes?: string;
}

function getCopyLimit(variant: ProjectMediaVariant) {
  if (variant === "detail") return 110;
  if (variant === "hover") return 66;
  return 58;
}

function clampCopy(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

function ProjectBrandCover({
  project,
  variant,
}: {
  project: ProjectMediaProps["project"];
  variant: ProjectMediaVariant;
}) {
  const tone = toneClasses[project.cover?.tone ?? "slate"];
  const isCompact = variant === "row";
  const isHover = variant === "hover";
  const summary = clampCopy(
    project.cover?.summary ?? project.description,
    getCopyLimit(variant),
  );
  const kicker = project.cover?.kicker ?? "Selected work";
  const tags = isCompact ? [] : (project.tags ?? []).slice(0, variant === "detail" ? 4 : 2);

  if (isCompact) {
    return (
      <div className={`absolute inset-0 overflow-hidden ${tone.surface}`}>
        <div className={`absolute inset-0 ${tone.glow}`} />
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.9)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="absolute inset-x-3 top-3 h-1 rounded-full bg-white/18" />
        <div className="relative flex h-full items-center justify-center p-3 text-center">
          <p className="max-w-[5.6rem] text-[0.62rem] font-medium uppercase leading-tight tracking-[0.14em] text-white/85">
            {project.name}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`absolute inset-0 overflow-hidden ${tone.surface}`}>
      <div className={`absolute inset-0 ${tone.glow}`} />
      <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
      <div className="absolute right-4 top-4 h-16 w-16 rounded-full border border-white/10 bg-white/5 blur-2xl" />
      <div className="relative flex h-full flex-col justify-between p-4 sm:p-5">
        <div className="space-y-2">
          <span
            className={`inline-flex min-h-7 items-center rounded-full px-2.5 py-1 text-[0.62rem] font-medium uppercase tracking-[0.16em] ${tone.accent}`}
          >
            {kicker}
          </span>
          <div className={`w-full border-t ${tone.line}`} />
        </div>

        <div className="space-y-3">
          <div>
            <p className={isCompact ? "text-xs font-medium leading-tight" : "text-lg font-medium leading-tight sm:text-xl"}>
              {project.name}
            </p>
            {!isCompact && (
              <p
                className={`mt-2 max-w-[28rem] leading-relaxed text-white/70 ${
                  isHover ? "text-[0.78rem]" : "text-sm sm:text-[0.95rem]"
                }`}
              >
                {summary}
              </p>
            )}
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[0.68rem] text-white/70"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const conceptFrames = {
  silk: ["WRITE", "ARCHIVE", "MEDIA"],
  whakapapa: ["SCAN", "EXTRACT", "REVIEW"],
  basketcase: ["CAPTURE", "NORMALIZE", "COMPARE"],
  liner: ["CANVAS", "AUDIO", "SYNC"],
  playback: ["COUNT", "TAKE", "CUT"],
  "good-news-bad-news": ["GOOD", "BAD", "CHECK"],
} as const;

function ProjectConceptCover({
  project,
  variant,
}: {
  project: ProjectMediaProps["project"];
  variant: ProjectMediaVariant;
}) {
  const tone = toneClasses[project.cover?.tone ?? "slate"];
  const isCompact = variant === "row";
  const isHover = variant === "hover";
  const hideDetailSummaryOnMobile = variant === "detail";
  const conceptKey = project.slug;
  const frames = conceptFrames[conceptKey as keyof typeof conceptFrames] ?? ["BUILD", "SHIP", "LEARN"];
  const summary = clampCopy(
    project.cover?.summary ?? project.description,
    getCopyLimit(variant),
  );

  return (
    <div className={`absolute inset-0 overflow-hidden ${tone.surface}`}>
      <div className={`absolute inset-0 ${tone.glow}`} />
      <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.9)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="absolute -right-12 -top-10 h-36 w-36 rounded-full border border-white/10 bg-white/5 blur-2xl" />
      <div className={`relative flex h-full flex-col ${isCompact ? "justify-center p-2.5" : "justify-between p-4 sm:p-5"}`}>
        {!isCompact && (
          <div className="flex items-center justify-between gap-3">
            <span className={`inline-flex items-center rounded-full font-medium uppercase tracking-[0.16em] ${tone.accent} ${isHover ? "px-2 py-0.5 text-[0.56rem]" : "min-h-7 px-2.5 py-1 text-[0.62rem]"}`}>
              {project.cover?.kicker ?? "Selected work"}
            </span>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((index) => (
                <span key={index} className="h-1.5 w-1.5 rounded-full bg-white/35" />
              ))}
            </div>
          </div>
        )}

        <div className={isCompact ? "" : "space-y-4"}>
          <div className={`grid grid-cols-3 ${isCompact ? "gap-1" : "gap-1.5"}`}>
            {frames.map((frame, index) => (
              <div
                key={frame}
                className={`rounded-md border border-white/10 bg-white/[0.07] ${isCompact ? "flex h-8 items-center justify-center p-1" : "min-h-16 p-2.5"}`}
              >
                {!isCompact && (
                  <>
                    <div className="mb-2 h-1 w-6 rounded-full bg-white/35" />
                    <div className="mb-1.5 h-1.5 rounded-full bg-white/20" />
                    <div className="h-1.5 w-2/3 rounded-full bg-white/15" />
                  </>
                )}
                {isCompact ? (
                  <div className="h-1 w-full rounded-full bg-white/30" />
                ) : (
                  <p className="mt-auto text-[0.55rem] font-medium tracking-[0.14em] text-white/75">
                    {`${index + 1}. ${frame}`}
                  </p>
                )}
              </div>
            ))}
          </div>

          {!isCompact && (
            <div>
              <p className="text-lg font-medium leading-tight sm:text-xl">
                {project.name}
              </p>
              <p
                className={`mt-2 max-w-[30rem] leading-relaxed text-white/70 ${
                  isHover ? "text-[0.78rem]" : "text-sm sm:text-[0.95rem]"
                } ${hideDetailSummaryOnMobile ? "hidden sm:block" : ""}`}
              >
                {summary}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProjectImageCover({
  src,
  alt,
  objectPosition,
  sizes,
  priority,
  className,
}: {
  src: string;
  alt: string;
  objectPosition?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className ?? "object-cover"}
      style={objectPosition ? { objectPosition } : undefined}
    />
  );
}

export function ProjectMedia({
  project,
  variant,
  priority = false,
  sizes = "100vw",
}: ProjectMediaProps) {
  const cover = project.cover;
  const imageSrc = cover?.src ?? project.thumb ?? project.screenshots?.[0];
  const imageAlt = cover?.alt ?? `${project.name} preview`;
  const imageFit = cover?.fit ?? "cover";
  const mediaSources = [
    cover?.src,
    ...(project.screenshots ?? []),
    project.thumb,
  ].filter(
    (source, index, sources): source is string =>
      Boolean(source) && sources.indexOf(source) === index,
  );

  if (cover?.variant === "concept") {
    return <ProjectConceptCover project={project} variant={variant} />;
  }

  if (cover?.variant === "brand" || !imageSrc) {
    return <ProjectBrandCover project={project} variant={variant} />;
  }

  if (cover?.variant === "device") {
    const tone = toneClasses[cover.tone ?? "slate"];
    const stagedSources = mediaSources.slice(
      0,
      variant === "detail" ? 3 : variant === "hover" ? 2 : 1,
    );
    const hasSequence = stagedSources.length > 1;

    return (
      <div className={`absolute inset-0 overflow-hidden ${tone.surface}`}>
        <div className={`absolute inset-0 ${tone.glow}`} />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/25 to-transparent" />

        <div
          className={`relative flex h-full items-center justify-center ${
            variant === "row" ? "p-1.5" : "p-3 sm:p-5"
          } ${hasSequence ? "-space-x-3 sm:-space-x-5" : ""}`}
        >
          {stagedSources.map((source, index) => {
            const isLead = index === 0;
            const sequenceTransform =
              stagedSources.length === 3
                ? index === 1
                  ? "-rotate-[5deg] scale-[0.88]"
                  : index === 2
                    ? "rotate-[5deg] scale-[0.88]"
                    : "z-10"
                : index === 1
                  ? "rotate-[4deg] scale-[0.92]"
                  : "z-10 -rotate-[2deg]";

            return (
              <div
                key={source}
                className={`relative h-full w-auto ${cover.platform === "android" ? "aspect-[1/2]" : "aspect-[9/19.5]"} overflow-hidden border border-white/12 bg-black shadow-[0_20px_60px_rgba(0,0,0,0.45)] ${
                  variant === "row"
                    ? "rounded-[0.7rem]"
                    : "max-h-full rounded-[1.35rem] sm:rounded-[1.6rem]"
                } ${hasSequence ? sequenceTransform : ""}`}
              >
                {cover.platform !== "android" ? (
                  <div
                    className={
                      variant === "row"
                        ? "absolute inset-x-1/2 top-1 z-10 h-1.5 w-6 -translate-x-1/2 rounded-full bg-black/80"
                        : "absolute inset-x-1/2 top-1.5 z-10 h-3 w-12 -translate-x-1/2 rounded-full bg-black/80 sm:top-2 sm:h-4 sm:w-16"
                    }
                  />
                ) : null}
                <ProjectImageCover
                  src={source}
                  alt={isLead ? imageAlt : `${project.name} screen ${index + 1}`}
                  objectPosition={
                    isLead
                      ? cover.objectPosition ?? "center top"
                      : "center top"
                  }
                  sizes={sizes}
                  priority={priority && isLead}
                  className="object-cover"
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (variant === "detail" && mediaSources.length > 1 && project.collection !== "personal-tools") {
    const [leadSource, ...supportingSources] = mediaSources.slice(0, 3);

    return (
      <div className="absolute inset-0 bg-neutral-950 p-1.5 sm:p-2">
        <div className="grid h-full grid-cols-[minmax(0,1.45fr)_minmax(5.5rem,0.72fr)] gap-1.5 sm:gap-2">
          <div className="relative min-w-0 overflow-hidden rounded-[0.2rem] bg-neutral-900">
            <ProjectImageCover
              src={leadSource}
              alt={imageAlt}
              objectPosition={cover?.objectPosition}
              sizes={sizes}
              priority={priority}
              className={
                imageFit === "contain" ? "object-contain p-2" : "object-cover"
              }
            />
          </div>
          <div
            className={`grid min-w-0 gap-1.5 sm:gap-2 ${
              supportingSources.length > 1 ? "grid-rows-2" : ""
            }`}
          >
            {supportingSources.map((source, index) => (
              <div
                key={source}
                className="relative min-h-0 overflow-hidden rounded-[0.2rem] border border-white/10 bg-neutral-900"
              >
                <ProjectImageCover
                  src={source}
                  alt={`${project.name} screenshot ${index + 2}`}
                  sizes={sizes}
                  className="object-contain p-1"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <ProjectImageCover
        src={imageSrc}
        alt={imageAlt}
        objectPosition={cover?.objectPosition}
        sizes={sizes}
        priority={priority}
        className={
          imageFit === "contain"
            ? "object-contain p-1.5 sm:p-3"
            : "object-cover"
        }
      />
      {imageFit === "cover" && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
      )}
    </>
  );
}
