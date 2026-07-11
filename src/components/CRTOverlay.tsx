/** Full-screen CRT post-processing overlay: scanlines, beam, vignette, flicker. */
export default function CRTOverlay() {
  return (
    <>
      <div className="crt-vignette" aria-hidden />
      <div className="crt-scanlines" aria-hidden />
      <div className="crt-beam" aria-hidden />
      <div className="crt-flicker" aria-hidden />
    </>
  );
}
