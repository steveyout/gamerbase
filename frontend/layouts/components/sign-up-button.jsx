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
        fontWeight: 800,
        whiteSpace: 'nowrap',
        textTransform: 'none',
        borderRadius: 1.25,
        px: 2,
        '&:hover': {
          boxShadow: '0 0 14px rgba(0, 240, 255, 0.35)',
        },
        ...sx,
      }}
      {...other}
    >
      Sign up
    </Button>
  );
}
