/**
 * A small lifeboat that crosses the footer rule and turns around.
 * Container-query driven so it spans exactly the track width.
 */
export function FooterBoat() {
  return (
    <div aria-hidden className="travel-track relative h-px w-full bg-ink">
      <div className="travel-boat absolute -top-[17px] left-0">
        <span className="block">
          <svg
            viewBox="0 0 30 18"
            className="size-[30px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          >
            <path d="M2 12h26l-3 5H5z" className="fill-paper" />
            <path d="M15 12V2l8 8z" className="fill-ink" />
            <path d="M13 12V6l-5 6z" />
          </svg>
        </span>
      </div>
    </div>
  );
}
