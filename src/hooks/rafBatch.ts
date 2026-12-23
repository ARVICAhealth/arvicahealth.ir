/** Coalesce bursty layout work into one animation-frame callback. */
export function createRafBatch(
  callback: () => void,
  request: (callback: FrameRequestCallback) => number = (cb) => requestAnimationFrame(cb),
  cancelFrame: (id: number) => void = (id) => cancelAnimationFrame(id),
) {
  let frame: number | null = null;
  const schedule = () => {
    if (frame !== null) return;
    frame = request(() => {
      frame = null;
      callback();
    });
  };
  const cancel = () => {
    if (frame === null) return;
    cancelFrame(frame);
    frame = null;
  };
  return { schedule, cancel };
}
