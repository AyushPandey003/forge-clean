// Design studio: describe a screen (or pick a spec), and Forge generates it in
// Google Stitch, then publishes it as a reviewable document.
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Monitor,
  Smartphone,
  Tablet,
  Wand2,
  FileText,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea, Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Page } from "@/components/layout/page";
import { useTitle } from "@/lib/use-title";
import { api, docID, docTitle } from "@/api";
import { queryKeys } from "@/lib/queryKeys";
import { forgeApi, useForgeJob, type DeviceType } from "@/lib/forge";
import { DesignPreview } from "./design-preview";
import { solutionsApi } from "@/lib/solutions";

const STARTERS = [
  "A sprint planning board with columns for Backlog, In progress, In review and Done, with assignee avatars and story points.",
  "An onboarding flow for a new engineer: welcome, connect GitHub, pick a squad, and a checklist of first-week tasks.",
  "A release notes page with a version timeline, grouped changes (Features, Fixes, Breaking) and a subscribe form.",
  "A settings page for team members and roles, with an invite dialog and a pending invites table.",
];

const NO_SPEC = "__none__";

export function DesignStudioPage() {
  useTitle("Design studio");
  const nav = useNavigate();
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");
  const [device, setDevice] = useState<DeviceType>("DESKTOP");
  const [specId, setSpecId] = useState<string>(params.get("spec") || NO_SPEC);
  const solutionId = params.get("solution") || undefined;
  const solutionStage = params.get("stage") || undefined;
  const board = useQuery({
    queryKey: ["forge", "solutions", "board", solutionId || ""],
    queryFn: () => solutionsApi.board(solutionId!),
    enabled: !!solutionId,
  });

  const status = useQuery({ queryKey: ["forge", "status"], queryFn: forgeApi.status });
  const docs = useQuery({
    queryKey: queryKeys.documents(),
    queryFn: () => api.listDocuments(),
  });
  const docList = docs.data?.items || [];

  const { job, running, start, startError, reset } = useForgeJob((j) => {
    if (j.status === "done" && j.document_id) {
      qc.invalidateQueries({ queryKey: queryKeys.documents() });
      if (solutionId) {
        qc.invalidateQueries({ queryKey: ["forge", "solutions", "board", solutionId] });
      }
    }
  });

  const effectiveSpec = specId !== NO_SPEC ? specId : undefined;
  const canGenerate = !!status.data?.enabled && !running && (!!prompt.trim() || !!effectiveSpec);

  const onGenerate = () => {
    const body =
      prompt.trim() ||
      "Design the primary screen described in this product spec.";
    start(() =>
      forgeApi.createDesign({
        prompt: body,
        title: title.trim() || undefined,
        device_type: device,
        source_doc_id: effectiveSpec,
        solution_id: solutionId,
        stage: solutionStage,
      }),
    );
  };

  return (
    <Page>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 py-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium tracking-tight">Design studio</h1>
            <Badge variant="outline">
              {status.data?.design_system || "Stitch default"}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Describe a screen or pick an existing spec. Forge generates it with Google
            Stitch and publishes the result as a reviewable document.
          </p>
          {board.data && (
            <div className="text-xs text-muted-foreground">
              Attaching to{" "}
              <Link
                className="underline"
                to={`/app/solutions/${encodeURIComponent(board.data.solution.id)}`}
              >
                {board.data.solution.key} · {board.data.solution.title}
              </Link>
            </div>
          )}
        </div>

        {status.data && !status.data.enabled && (
          <Alert>
            <AlertTitle>Stitch is not configured</AlertTitle>
            <AlertDescription>
              Set Stitch credentials on the server to generate UI designs.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>New design</CardTitle>
            <CardDescription>
              Every generated screen becomes a normal document you can comment on and revise.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="design-prompt">
                What should this screen do?
              </label>
              <Textarea
                id="design-prompt"
                rows={4}
                disabled={running}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the layout, key actions, and data shown…"
              />
              <div className="flex flex-wrap gap-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={running}
                    onClick={() => setPrompt(s)}
                    className="rounded-md border border-border bg-muted/40 px-2.5 py-1 text-left text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {s.slice(0, 48)}…
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Source spec (optional)
                </label>
                <Select value={specId} onValueChange={setSpecId}>
                  <SelectTrigger>
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_SPEC}>No spec</SelectItem>
                    {docList.map((d) => (
                      <SelectItem key={docID(d)} value={docID(d)}>
                        {docTitle(d)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-muted-foreground" htmlFor="design-title">
                  Title (optional)
                </label>
                <Input
                  id="design-title"
                  disabled={running}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sprint planning board"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <ToggleGroup
                type="single"
                value={device}
                onValueChange={(v) => v && setDevice(v as DeviceType)}
              >
                <ToggleGroupItem value="DESKTOP">
                  <Monitor className="size-4" /> Desktop
                </ToggleGroupItem>
                <ToggleGroupItem value="TABLET">
                  <Tablet className="size-4" /> Tablet
                </ToggleGroupItem>
                <ToggleGroupItem value="MOBILE">
                  <Smartphone className="size-4" /> Mobile
                </ToggleGroupItem>
              </ToggleGroup>

              <Button disabled={!canGenerate} onClick={onGenerate}>
                {running ? <Spinner /> : <Wand2 className="size-4" />}
                {running ? job?.stage || "Generating…" : "Generate design"}
              </Button>
            </div>

            {startError && (
              <Alert variant="destructive">
                <AlertTitle>Could not start generation</AlertTitle>
                <AlertDescription>{startError}</AlertDescription>
              </Alert>
            )}

            {job?.status === "error" && (
              <Alert variant="destructive">
                <AlertTitle>Generation failed</AlertTitle>
                <AlertDescription>{job.error}</AlertDescription>
              </Alert>
            )}

            {job?.status === "needs_input" && (
              <Alert>
                <AlertTitle>Stitch needs clarification</AlertTitle>
                <AlertDescription>{job.question}</AlertDescription>
              </Alert>
            )}

            {job?.status === "done" && job.document_id && (
              <div className="flex flex-col gap-4 rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <FileText className="size-4 text-muted-foreground" />
                    Design published
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={reset}>
                      New design
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => nav(`/app/d/${encodeURIComponent(job.document_id!)}`)}
                    >
                      Open document <ArrowRight className="size-4" />
                    </Button>
                  </div>
                </div>
                <DesignPreview docId={job.document_id} versionId={job.version_id} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Page>
  );
}
