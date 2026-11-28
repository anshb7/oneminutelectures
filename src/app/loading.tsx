/** Shown the instant a link is tapped, while the next page is fetched from the content API. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-6xl animate-fade px-5 pb-16 pt-12 sm:px-8 md:pt-20">
      <div className="animate-shimmer space-y-5">
        <div className="h-3 w-28 rounded-full bg-paper-3" />
        <div className="h-12 w-full max-w-xl rounded-lg bg-paper-3" />
        <div className="h-5 w-full max-w-md rounded-full bg-paper-2" />
      </div>
      <div className="mt-14 grid animate-shimmer gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <div className="aspect-[4/3] rounded-[6px] bg-paper-3" />
            <div className="mt-5 h-3 w-24 rounded-full bg-paper-3" />
            <div className="mt-3 h-6 w-4/5 rounded-md bg-paper-3" />
            <div className="mt-3 h-4 w-full rounded-full bg-paper-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
