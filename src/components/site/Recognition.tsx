export function Recognition() {
  return (
    <div className="recognition" aria-label="Recognition and incubation">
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
