import { writeJson } from "@/lib/exact-json";
import { transform, convert } from "@/lib/json-tools";

self.onmessage = ({ data: { input, action, arg } }) => {
  try {
    if (["XML", "TOML", "JavaScript"].includes(action))
      return self.postMessage({ file: convert(input, action) });
    const result = transform(input, action, arg);
    self.postMessage({ output: writeJson(result) });
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
