import { describe, expect, it } from "vitest";
import edgeManifest from "../../browser-extension/manifest.edge.json";
import firefoxManifest from "../../browser-extension/manifest.firefox.json";

describe("Zero-Fee Firefox AMO & Microsoft Edge MV3 Extension", () => {
  it("enforces strictly zero host permissions and minimal contextMenus permission only", () => {
    for (const m of [edgeManifest, firefoxManifest] as Array<Record<string, unknown>>) {
      expect(m.manifest_version).toBe(3);
      expect(m.permissions).toEqual(["contextMenus"]);
      expect(m.host_permissions).toBeUndefined();
      expect(m.optional_host_permissions).toBeUndefined();
      expect(m.homepage_url).toBe("https://navigatorslab.com/tools/");
    }
  });

  it("declares Firefox AMO Gecko metadata and explicit zero data collection", () => {
    const gecko = firefoxManifest.browser_specific_settings.gecko;
    expect(gecko.id).toBe("studio-companion@navigatorslab.com");
    expect(gecko.data_collection_permissions.required).toEqual(["none"]);
    expect(firefoxManifest.background.scripts).toEqual(["background.js"]);
    expect(edgeManifest.background.service_worker).toBe("background.js");
  });
});
