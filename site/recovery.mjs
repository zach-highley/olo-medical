// Keep the poster and the original film URL usable even on a bad connection.
// Discard callbacks when the visitor scrolls away or changes direction.
export function readSheet(image, url, current, ready, fail) {
  let retried = false;
  image.decoding = "async";
  image.onload = () => { if (current()) ready(); };
  image.onerror = () => {
    if (!current()) return;
    if (retried) return fail();
    retried = true;
    setTimeout(() => {
      if (current()) image.src = url + "?retry=1";
    }, 360);
  };
  image.src = url;
}
