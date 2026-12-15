import { getDocumentMetrics } from "./document";
import { getLocale } from "./locale";
import { getColorScheme, getMediaType } from "./media";
import {
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
  applyHelper,
  mask,
  waitFor,
  getWaitFailureExplanations,
} from "./stabilization";

const ArgosGlobal = {
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
  applyHelper,
  mask,
  waitFor,
  getWaitFailureExplanations,
  getColorScheme: () => getColorScheme(),
  getMediaType: () => getMediaType(),
  getLocale: () => getLocale(),
  getDocumentMetrics,
};

(window as any).__ARGOS__ = ArgosGlobal;

export type ArgosGlobal = typeof ArgosGlobal;
