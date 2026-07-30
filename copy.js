export async function writeResultToClipboard(
  text,
  { modernWrite },
) {
  try {
    await modernWrite(text);
    return true;
  } catch {
    return false;
  }
}
