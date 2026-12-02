const lazy =
  (name) =>
  async (...args) => {
    const mod = await import("./test-runner.mjs");
    return mod[name](...args);
  };
exports.argosScreenshot = lazy("argosScreenshot");
exports.argosPreVisit = lazy("argosPreVisit");
