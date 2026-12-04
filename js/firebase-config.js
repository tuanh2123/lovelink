import { db, getRouteTarget, getCipherKeys } from "../js/firebase-config.js";
import { ref, get } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-database.js";

const target = getRouteTarget();
const frame = document.getElementById("pl-frame");

if (target) {
  const [linkSnap, mapSnap, keys] = await Promise.all([
    get(ref(db, `links/${target}`)),
    get(ref(db, `route_map/pl/${target}`)),
    getCipherKeys()
  ]);

  const linkData = linkSnap.exists() ? linkSnap.val() : {};
  const mapData = mapSnap.exists() ? mapSnap.val() : {};
  const finalLinkId = linkData.linkId || mapData.linkId || "";

  if (mapData.encodedFile && keys.plKey) {
    frame.src = `/pl/${mapData.encodedFile}`;
    frame.addEventListener("load", () => {
      frame.contentWindow.postMessage(
        {
          type: "LOVELINK_DATA",
          payload: { ...linkData, linkId: finalLinkId }
        },
        window.location.origin
      );
      frame.contentWindow.postMessage(
        {
          type: "RENDER_ENCRYPTED",
          linkId: finalLinkId,
          secretKey: keys.plKey
        },
        window.location.origin
      );
    });
  }
}
