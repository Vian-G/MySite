/** Prints the track leaves between chapters. They appear as the reader scrolls past. */
export const Tread = ({ back = false }: { back?: boolean }) => <div className="site-tread" data-back={back || undefined} aria-hidden="true" />;
