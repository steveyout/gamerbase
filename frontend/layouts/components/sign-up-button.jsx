import Button from '@mui/material/Button';
import { RouterLink } from 'src/routes/components';
import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

export function SignUpButton({ sx, ...other }) {
  return (
    <Button
      component={RouterLink}
      href={paths.auth.signUp}
      variant="contained"
      color="primary"
      sx={{
        fontWeight: 600,
        whiteSpace: 'nowrap',
        textTransform: 'none',
        borderRadius: 1.25,
        px: 2,
        ...sx,
      }}
      {...other}
    >
      Sign up
    </Button>
  );
}
