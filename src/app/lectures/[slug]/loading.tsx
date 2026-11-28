export default function LectureLoading() {
  return (
    <div role="status" aria-label="Loading story" className="animate-fade pb-16">
      <div className="mx-auto flex max-w-4xl animate-shimmer flex-col items-center px-5 pt-12 sm:px-8 md:pt-20">
        <div className="h-3 w-40 rounded-full bg-paper-3" />
        <div className="mt-7 h-12 w-full max-w-2xl rounded-lg bg-paper-3" />
        <div className="mt-3 h-12 w-3/4 max-w-xl rounded-lg bg-paper-3" />
        <div className="mt-7 h-5 w-full max-w-lg rounded-full bg-paper-2" />
      </div>
      <div className="mx-auto mt-12 max-w-5xl animate-shimmer px-5 sm:px-8">
        <div className="aspect-[16/9] rounded-[8px] bg-paper-3 sm:aspect-[21/9]" />
      </div>
      <div className="mx-auto mt-14 max-w-[42rem] animate-shimmer space-y-3 px-5 sm:px-0">
        <div className="h-11 w-full rounded-full bg-paper-2" />
        {[100, 96, 98, 90, 70].map((w, i) => (
          <div key={i} className="h-4 rounded-full bg-paper-3" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}
