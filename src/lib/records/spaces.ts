import type { DocRecord, DocSpace } from "@/lib/records/doc-types";
import { autoBuildPipelineSpace } from "@/lib/records/spaces/auto-build-pipeline";
import { aiDiscoverabilitySpace } from "@/lib/records/spaces/ai-discoverability-optimization";
import { aiSupportGroupSpace } from "@/lib/records/spaces/ai-support-group";
import { miningSpace } from "@/lib/records/spaces/mining";
import { talentAgencySpace } from "@/lib/records/spaces/talent-agency";
import { salesSpace } from "@/lib/records/spaces/sales";
import { harnessEngineeringSpace } from "@/lib/records/spaces/harness-engineering";
import { localModelsSpace } from "@/lib/records/spaces/local-models";
import { nextSupabaseTemplateSpace } from "@/lib/records/spaces/next-supabase-template";
import { musicDiscoverabilityReleaseSpace } from "@/lib/records/spaces/music-discoverability-release";
import { aiVideoProductionSpace } from "@/lib/records/spaces/ai-video-production";

export const DOC_SPACES: DocSpace[] = [
  aiDiscoverabilitySpace,
  musicDiscoverabilityReleaseSpace,
  aiVideoProductionSpace,
  autoBuildPipelineSpace,
  localModelsSpace,
  miningSpace,
  talentAgencySpace,
  aiSupportGroupSpace,
  salesSpace,
  harnessEngineeringSpace,
  nextSupabaseTemplateSpace,
];

export const DOC_RECORDS: Record<string, DocRecord> = Object.fromEntries(
  DOC_SPACES.flatMap((space) => space.docs.map((doc) => [doc.id, doc]))
);

export const DOC_RECORD_LIST = Object.values(DOC_RECORDS);

export function getSpaceById(spaceId: string) {
  return DOC_SPACES.find((space) => space.id === spaceId);
}

export function getDocRecord(spaceId: string | undefined, docId: string | undefined) {
  if (!docId) return undefined;

  if (spaceId) {
    return getSpaceById(spaceId)?.docs.find((doc) => doc.id === docId);
  }

  return DOC_RECORDS[docId];
}

export function getDefaultSpace() {
  return aiSupportGroupSpace;
}
