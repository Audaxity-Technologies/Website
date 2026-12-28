/**
 * `memberships` adds the NVIDIA Inception badge. NVIDIA's brand rules: show the
 * supplied file as it is, in full colour and in every theme, with no mask,
 * filter, opacity or effects, and never larger than the Audaxity logo.
 */
export function Recognition({ memberships = false }) {
  return (
    <div
      className="recognition"
      aria-label={
        memberships
          ? "Recognition, incubation and memberships"
          : "Recognition and incubation"
      }
    >
      {memberships && (
        <div className="recognition-item">
          <img
            className="nvidia-badge"
            src="/brand/nvidia-inception-program-badge-rgb-for-screen.svg"
            alt="NVIDIA Inception Program member badge"
            width="104"
            height="45"
          />
          <span>
            <strong>Member</strong>
            <small>NVIDIA Inception program</small>
          </span>
        </div>
      )}
      <div className="recognition-item">
        <span
          className="dpiit-mark"
          role="img"
          aria-label="DPIIT, Startup India"
        />
        <span>
          <strong>DPIIT recognised</strong>
          <small>Startup India</small>
        </span>
      </div>
      <div className="recognition-item">
        <span className="vnest-mark" role="img" aria-label="V-NEST" />
        <span>
          <strong>Incubated at V-NEST</strong>
          <small>VIT Chennai</small>
        </span>
      </div>
    </div>
  );
}
