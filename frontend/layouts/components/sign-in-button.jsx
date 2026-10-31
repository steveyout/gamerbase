import Button from '@mui/material/Button';
import { RouterLink } from 'src/routes/components';
import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

export function SignInButton({ sx, ...other }) {
  return (
    <Button
      component={RouterLink}
      href={paths.auth.signIn}
      variant="outlined"
      color="inherit"
      sx={{
        fontWeight: 700,
        whiteSpace: 'nowrap',
        textTransform: 'none',
        borderRadius: 1.25,
        px: 2,
        borderColor: 'divider',
        '&:hover': {
          borderColor: 'primary.main',
          bgcolor: 'rgba(0, 240, 255, 0.08)',
        },
        ...sx,
      }}
      {...other}
    >
      Sign in
    </Button>
  );
}
