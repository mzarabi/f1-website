import { Box, Button, CircularProgress, Typography } from '@mui/material';

interface QueryStateProps {
  query: { isLoading: boolean; error: Error | null; refetch: () => unknown };
  children: React.ReactNode;
}

/** Shows a spinner or a retryable error in place of content that isn't ready. */
const QueryState = ({ query, children }: QueryStateProps) => {
  if (query.isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={8}>
        <CircularProgress sx={{ color: '#ff1801' }} />
      </Box>
    );
  }

  if (query.error) {
    return (
      <Box textAlign="center" py={6} role="alert">
        <Typography sx={{ color: '#fff', mb: 2 }}>
          Unable to load F1 data. {query.error.message}
        </Typography>
        <Button
          variant="outlined"
          color="error"
          onClick={() => query.refetch()}
        >
          Try again
        </Button>
      </Box>
    );
  }

  return children;
};

export default QueryState;
