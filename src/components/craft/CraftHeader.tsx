import { BackLink } from "@/components/BackLink";

export function CraftHeader() {
  return (
    <div>
      <BackLink href="/" label="Back" />
      <h1 className="text-3xl font-medium mt-8 mb-4">Craft</h1>
      <p className="text-muted-foreground leading-relaxed max-w-prose">
        Interaction studies, a motion spec, references, and essays on UI behavior.
      </p>
    </div>
  );
}
