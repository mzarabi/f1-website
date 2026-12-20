import { Box, Button, Typography } from '@mui/material';
import { BlockSkeleton } from '../Skeleton/layouts';

interface Query {
  isPending: boolean;
  error: Error | null;
  refetch: () => unknown;
}

interface QueryStateProps {
  /** A disabled query stays pending, so only pass ones that are due to run. */
  query: Query | Query[];
  /** Shaped like the content, to hold its place while loading. */
  skeleton?: React.ReactNode;
  children: React.ReactNode;
}

/** Shows a skeleton or a retryable error in place of content that isn't ready. */
const QueryState = ({
  query,
  skeleton = <BlockSkeleton />,
  children,
}: QueryStateProps) => {
  const queries = [query].flat();
  const failed = queries.find((q) => q.error);

  if (failed) {
    return (
      <Box
        textAlign="center"
        py={6}
        role="alert"
        border="1px solid var(--border)"
        borderRadius="var(--radius)"
        bgcolor="var(--surface)"
      >
        <Typography sx={{ color: '#fff', mb: 2 }}>
          Unable to load F1 data. {failed.error?.message}
        </Typography>
        <Button
          variant="outlined"
          color="error"
          onClick={() => queries.forEach((q) => q.error && q.refetch())}
        >
          Try again
        </Button>
      </Box>
    );
  }

  if (queries.some((q) => q.isPending)) {
    return (
      <div role="status" aria-label="Loading" aria-busy="true">
        {skeleton}
      </div>
    );
  }

  return children;
};

export default QueryState;
