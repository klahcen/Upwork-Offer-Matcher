import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import type { CvExtractedProfile } from "@/lib/schemas/profile-import";

interface CvAnalysisPreviewProps {
  data: CvExtractedProfile;
  warning?: string;
  applied: boolean;
  onApply: () => void;
}

export function CvAnalysisPreview({
  data,
  warning,
  applied,
  onApply,
}: CvAnalysisPreviewProps) {
  return (
    <Card className="border-accent/30 bg-accent/5">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Extracted Profile Preview</CardTitle>
            <CardDescription>Review before applying to your profile form.</CardDescription>
          </div>
          <Badge variant={data.confidence >= 70 ? "success" : "warning"}>
            {data.confidence}% confidence
          </Badge>
        </div>
      </CardHeader>

      <div className="space-y-4 px-5 pb-5">
        {warning && (
          <p className="text-sm text-warning rounded-lg border border-warning/30 bg-warning/10 px-3 py-2">
            {warning}
          </p>
        )}

        <div>
          <p className="text-xs font-medium text-muted uppercase tracking-wide">Title</p>
          <p className="text-sm font-medium text-text mt-1">{data.professionalTitle}</p>
        </div>

        <div>
          <p className="text-xs font-medium text-muted uppercase tracking-wide">Bio</p>
          <p className="text-sm text-text mt-1 line-clamp-3">{data.shortBio}</p>
        </div>

        <div>
          <p className="text-xs font-medium text-muted uppercase tracking-wide">Top Skills</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {data.mainSkills.slice(0, 8).map((skill) => (
              <Badge key={skill} variant="info">{skill}</Badge>
            ))}
          </div>
        </div>

        {data.notes.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted uppercase tracking-wide">Notes</p>
            <ul className="mt-1 list-disc pl-4 text-sm text-muted space-y-0.5">
              {data.notes.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          {!applied ? (
            <Button onClick={onApply}>Apply to Profile</Button>
          ) : (
            <Badge variant="success">Applied to form</Badge>
          )}
        </div>
      </div>
    </Card>
  );
}
