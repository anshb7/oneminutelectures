export default function FeedLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink" role="status" aria-label="Loading stories">
      <span className="size-8 animate-spin rounded-full border-2 border-paper/20 border-t-paper" />
    </div>
  );
}
