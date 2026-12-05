export function SamplePreviewBanner() {
  return (
    <div
      role="status"
      className="mb-6 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-950"
    >
      <strong>Sample Preview Mode (Development Only):</strong> Items marked <em>Sample Preview</em>{' '}
      are clearly labelled placeholder records for UI/API testing and are not live official
      notifications.
    </div>
  );
}
