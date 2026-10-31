'use client';

import { z as zod } from 'zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';
import { GameAvatarPickerDialog } from 'src/components/avatar/game-avatar-picker-dialog';
import { GAME_AVATARS, getAvatarByUrl } from 'src/utils/game-avatars';

import { signUp } from 'src/auth/context/jwt';
import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

export const SignUpSchema = zod.object({
  firstName: zod
    .string()
    .trim()
    .min(1, { message: 'First name is required!' })
    .max(50, { message: 'First name cannot exceed 50 characters.' }),
  lastName: zod
    .string()
    .trim()
    .min(1, { message: 'Last name is required!' })
    .max(50, { message: 'Last name cannot exceed 50 characters.' }),
  email: zod
    .string()
    .trim()
    .min(1, { message: 'Email address is required!' })
    .email({ message: 'Please enter a valid email address!' })
    .max(254, { message: 'Email is too long.' }),
  password: zod
    .string()
    .min(1, { message: 'Password is required!' })
    .min(6, { message: 'Password must be at least 6 characters!' })
    .max(64, { message: 'Password cannot exceed 64 characters.' }),
});

// ----------------------------------------------------------------------

export function JwtSignUpView() {
  const { checkUserSession } = useAuthContext();

  const router = useRouter();

  const password = useBoolean();
  const avatarPickerOpen = useBoolean();

  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState(GAME_AVATARS[0].imageUrl);
  const [errorMsg, setErrorMsg] = useState('');

  const currentAvatar = getAvatarByUrl(selectedAvatarUrl) || GAME_AVATARS[0];

  const defaultValues = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  };

  const methods = useForm({
    resolver: zodResolver(SignUpSchema),
    defaultValues,
    mode: 'onBlur',
  });

  const {
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    setErrorMsg('');
    try {
      await signUp({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        avatarUrl: selectedAvatarUrl,
      });
      await checkUserSession?.();

      router.refresh();
      router.push(paths.dashboard.root);
    } catch (error) {
      console.error('Registration failed:', error);

      // Handle structured AdonisJS / VineJS validation errors: { errors: [ { field: 'email', message: '...' } ] }
      if (error && typeof error === 'object' && Array.isArray(error.errors)) {
        error.errors.forEach((err) => {
          if (err.field && ['firstName', 'lastName', 'email', 'password'].includes(err.field)) {
            setError(err.field, { type: 'server', message: err.message });
          }
        });
        const firstMsg = error.errors[0]?.message;
        setErrorMsg(firstMsg || 'Please fix the highlighted errors above.');
        return;
      }

      // Handle general string / error message
      const message =
        typeof error === 'string'
          ? error
          : error?.message || error?.error || 'Registration failed. Please verify your details.';
      setErrorMsg(message);
    }
  });

  const renderHead = (
    <Stack spacing={1.5} sx={{ mb: 4 }}>
      <Typography variant="h5">Create your GamerBase account</Typography>

      <Stack direction="row" spacing={0.5}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Already have an account?
        </Typography>

        <Link component={RouterLink} href={paths.auth.signIn} variant="subtitle2">
          Sign in
        </Link>
      </Stack>
    </Stack>
  );

  const renderAvatarPicker = (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        bgcolor: 'background.neutral',
        border: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Stack direction="row" spacing={2} alignItems="center">
        <Avatar
          src={currentAvatar.imageUrl}
          alt={currentAvatar.name}
          sx={{
            width: 48,
            height: 48,
            border: `2px solid ${currentAvatar.badgeColor}`,
            boxShadow: `0 0 10px ${currentAvatar.badgeColor}40`,
          }}
        />
        <Box>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              {currentAvatar.name}
            </Typography>
            <Chip
              label={currentAvatar.game}
              size="small"
              sx={{
                height: 18,
                fontSize: 10,
                fontWeight: 700,
                bgcolor: `${currentAvatar.badgeColor}15`,
                color: currentAvatar.badgeColor,
              }}
            />
          </Stack>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Gaming Avatar Vault • {currentAvatar.flair}
          </Typography>
        </Box>
      </Stack>

      <Button
        variant="outlined"
        size="small"
        onClick={avatarPickerOpen.onTrue}
        startIcon={<Iconify icon="solar:gamepad-bold" />}
        sx={{ fontWeight: 700, fontSize: 12 }}
      >
        Change
      </Button>
    </Box>
  );

  const renderForm = (
    <Stack spacing={2.5}>
      {renderAvatarPicker}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <Field.Text
          name="firstName"
          label="First name"
          placeholder="Marcus"
          InputLabelProps={{ shrink: true }}
        />
        <Field.Text
          name="lastName"
          label="Last name"
          placeholder="Vance"
          InputLabelProps={{ shrink: true }}
        />
      </Stack>

      <Field.Text
        name="email"
        label="Email address"
        placeholder="you@gamerbase.co"
        InputLabelProps={{ shrink: true }}
      />

      <Field.Text
        name="password"
        label="Password"
        placeholder="6+ characters"
        type={password.value ? 'text' : 'password'}
        InputLabelProps={{ shrink: true }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={password.onToggle} edge="end">
                <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <LoadingButton
        fullWidth
        color="primary"
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
        loadingIndicator="Creating account..."
        sx={{ fontWeight: 800 }}
      >
        Sign up Free
      </LoadingButton>
    </Stack>
  );

  const renderTerms = (
    <Typography
      component="div"
      sx={{
        mt: 3,
        textAlign: 'center',
        typography: 'caption',
        color: 'text.secondary',
      }}
    >
      {'By signing up, I agree to the GamerBase '}
      <Link component={RouterLink} href={paths.about} underline="always" color="text.primary">
        Terms of Service
      </Link>
      {' and '}
      <Link component={RouterLink} href={paths.faqs} underline="always" color="text.primary">
        Privacy Policy
      </Link>
      .
    </Typography>
  );

  return (
    <>
      {renderHead}

      {!!errorMsg && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMsg}
        </Alert>
      )}

      <Form methods={methods} onSubmit={onSubmit}>
        {renderForm}
      </Form>

      {renderTerms}

      <GameAvatarPickerDialog
        open={avatarPickerOpen.value}
        onClose={avatarPickerOpen.onFalse}
        selectedAvatarUrl={selectedAvatarUrl}
        onSelectAvatar={(url) => setSelectedAvatarUrl(url)}
        title="Choose Your Gaming Avatar"
      />
    </>
  );
}
