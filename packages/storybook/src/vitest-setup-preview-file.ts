import { ARGOS_CAPTURE_GLOBAL, markArgosCapture } from "./utils/capture";
import { setupArgosChannel } from "./utils/channel";

// Prepares the preview before it loads, hence registered ahead of the setup
// files that load it (Storybook's and the user's): `isArgos()` must already be
// `true`, and the channel must exist before any addon preview module captures
// one. See `setupArgosChannel`.
markArgosCapture(ARGOS_CAPTURE_GLOBAL);
setupArgosChannel();
