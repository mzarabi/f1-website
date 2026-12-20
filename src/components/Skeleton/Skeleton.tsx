import MuiSkeleton, { type SkeletonProps } from '@mui/material/Skeleton';

/** A placeholder block, coloured to show up on the dark surfaces. */
const Skeleton = ({ sx, ...props }: SkeletonProps) => (
  <MuiSkeleton
    variant="rounded"
    aria-hidden="true"
    sx={{ bgcolor: 'var(--skeleton)', maxWidth: '100%', ...sx }}
    {...props}
  />
);

export default Skeleton;
