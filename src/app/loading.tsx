import { SkeletonList } from '@/components/common/States';

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
      <SkeletonList label="Loading AvsarPath" />
    </div>
  );
}
