/** Shown the instant a link is tapped, while the next page is fetched. The same shape as PageStage and its cards. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" data-stage className="animate-fade">
      <div className="bg-paper-3">
        <div className="mx-auto max-w-6xl animate-shimmer space-y-6 px-5 pb-14 pt-32 sm:px-8 md:pb-20 md:pt-40">
          <div className="h-16 w-full max-w-md rounded-lg bg-rule" />
          <div className="h-5 w-full max-w-lg rounded-full bg-rule" />
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl animate-shimmer gap-5 px-5 pt-10 sm:grid-cols-2 sm:px-8 md:pt-14 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-80 rounded-xl bg-paper-2" />
        ))}
      </div>
    </div>
  );
}
