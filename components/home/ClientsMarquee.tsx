/**
 * A quiet, seamless strip of client names. Each row is rendered twice so
 * the CSS loop has no seam; the duplicates are hidden from screen readers.
 * The second strip scrolls the other way.
 */
const CLIENTS = [
  "Hulpak",
  "Nons Beauty",
  "Blackdoll Winery",
  "Isiphile Construction",
  "Mgiftana Carwash & Lounge",
  "One Umbrella Events Solutions",
  "KUEEN",
  "Legacy Barber",
  "Nonise Florist",
  "Crumbly",
  "Thandis Salon",
  "Bbalwa Organics",
];

function ClientList({
  names,
  duplicate = false,
}: {
  names: string[];
  duplicate?: boolean;
}) {
  return (
    <ul aria-hidden={duplicate || undefined} className="clients-marquee-list">
      {names.map((name) => (
        <li key={name}>
          {name}
          <span aria-hidden="true" className="clients-marquee-dot" />
        </li>
      ))}
    </ul>
  );
}

function StripFades() {
  return (
    <>
      <div
        aria-hidden="true"
        className="clients-marquee-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-surface-raised to-transparent md:w-28"
      />
      <div
        aria-hidden="true"
        className="clients-marquee-fade pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-surface-raised to-transparent md:w-28"
      />
    </>
  );
}

export function ClientsMarquee() {
  const reversed = [...CLIENTS].reverse();

  return (
    <section aria-labelledby="clients-heading" className="bg-background pt-7 md:pt-9">
      <div className="container-padding mx-auto mb-5 max-w-[1600px]">
        <h2 id="clients-heading" className="kicker text-muted">
          Trusted by
        </h2>
      </div>
      <div className="flex flex-col gap-2 md:gap-3">
        <div className="clients-marquee relative overflow-hidden border-y border-border bg-surface-raised py-3 md:py-3.5">
          <StripFades />
          <div className="clients-marquee-track">
            <ClientList names={CLIENTS} />
            <ClientList names={CLIENTS} duplicate />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="clients-marquee clients-marquee-reverse-strip relative overflow-hidden border-y border-border bg-surface-raised py-3 md:py-3.5"
        >
          <StripFades />
          <div className="clients-marquee-track clients-marquee-track-reverse">
            <ClientList names={reversed} duplicate />
            <ClientList names={reversed} duplicate />
          </div>
        </div>
      </div>
    </section>
  );
}
