import { FunctionsLab, ReasonLab, SeriesLab, SlopesLab } from "./lab-analysis";
import { ChanceLab, CountingLab, ModelsLab, StatisticsLab } from "./lab-data";
import { ConicsLab, RotationLab, SpaceLab, VectorsLab } from "./lab-geometry";

export const skyExperiments = {
  rotation: RotationLab,
  conics: ConicsLab,
  vectors: VectorsLab,
  space: SpaceLab,
  reason: ReasonLab,
  functions: FunctionsLab,
  series: SeriesLab,
  slopes: SlopesLab,
  counting: CountingLab,
  chance: ChanceLab,
  statistics: StatisticsLab,
  models: ModelsLab,
};

import {
  CubicWindowLab,
  EnvelopeLab,
  ErrorBandLab,
} from "./lab-problem-analysis";
import { NecklaceLab, OddPartLab } from "./lab-problem-counting";
import {
  AsymptoteLab,
  GreatCircleLab,
  NewtonLab,
  SamplingWaveLab,
} from "./lab-problem-curves";
import { AlarmsLab, DiceLab, PoolingLab } from "./lab-problem-data";
import {
  EllipseLightLab,
  RunsLab,
  TableSizeLab,
} from "./lab-problem-extensions";
import { ContactLab, DihedralLab, SsaLab } from "./lab-problem-geometry";
export const problemExperiments = {
  "problem-necklaces": NecklaceLab,
  "problem-odd-part": OddPartLab,
  "problem-ellipse-light": EllipseLightLab,
  "problem-table-size": TableSizeLab,
  "problem-runs": RunsLab,
  "problem-great-circle": GreatCircleLab,
  "problem-sampling-wave": SamplingWaveLab,
  "problem-asymptote": AsymptoteLab,
  "problem-newton": NewtonLab,
  "problem-ssa": SsaLab,
  "problem-dihedral": DihedralLab,
  "problem-contact": ContactLab,
  "problem-pooling": PoolingLab,
  "problem-alarms": AlarmsLab,
  "problem-dice": DiceLab,
  "problem-envelope": EnvelopeLab,
  "problem-cubic-window": CubicWindowLab,
  "problem-error-band": ErrorBandLab,
};
export function experimentFor(slug: string) {
  return (
    skyExperiments[slug as keyof typeof skyExperiments] ??
    problemExperiments[slug as keyof typeof problemExperiments]
  );
}
