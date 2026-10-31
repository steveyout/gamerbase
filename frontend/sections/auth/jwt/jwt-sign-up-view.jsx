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
import { getGravatarUrl } from 'src/utils/user-url';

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
    watch,
    formState: { isSubmitting },
  } = methods;

  const enteredEmail = watch('email');

  const matchedAvatar = getAvatarByUrl(selectedAvatarUrl);
  const currentAvatar = matchedAvatar || {
    name: 'Personal Gravatar',
    game: 'Gravatar Network',
    imageUrl: selectedAvatarUrl,
    badgeColor: '#00F0FF',
    flair: 'Verified Gravatar',
  };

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

      // Check standard backend error responses
      const message =
        error?.message ||
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Registration could not be completed. Please verify your information.';

      setErrorMsg(message);
    }
  });

  const renderHead = (
    <Stack spacing={1.5} sx={{ mb: 4, textAlign: { xs: 'center', sm: 'left' } }}>
      <Typography variant="h4" sx={{ fontWeight: 900 }}>
        Join the GamerBase Guild
      </Typography>

      <Stack direction="row" spacing={0.5} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Already have a gamer profile?
        </Typography>

        <Link component={RouterLink} href={paths.auth.jwt.signIn} variant="subtitle2" color="primary">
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
        flexWrap: 'wrap',
        gap: 1.5,
      }}
    >
      <Stack direction="row" spacing={2} alignItems="center">
        <Avatar
          src={currentAvatar.imageUrl}
          alt={currentAvatar.name}
          sx={{
            width: 50,
            height: 50,
            border: `2px solid ${currentAvatar.badgeColor}`,
            boxShadow: `0 0 10px ${currentAvatar.badgeColor}40`,
            bgcolor: 'background.paper',
          }}
        />
        <Box>
          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap">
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
            Free Gravatars Vault • {currentAvatar.flair}
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" spacing={1} alignItems="center">
        {enteredEmail && enteredEmail.includes('@') && (
          <Button
            size="small"
            variant="soft"
            color="primary"
            onClick={() => setSelectedAvatarUrl(getGravatarUrl(enteredEmail, 'robohash', 240))}
            startIcon={<Iconify icon="solar:letter-bold" width={16} />}
            sx={{ fontWeight: 700, fontSize: 11 }}
          >
            Email Gravatar
          </Button>
        )}
        <Button
          variant="outlined"
          size="small"
          onClick={avatarPickerOpen.onTrue}
          startIcon={<Iconify icon="solar:gamepad-bold" />}
          sx={{ fontWeight: 700, fontSize: 12 }}
        >
          20 Free Gravatars
        </Button>
      </Stack>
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
        color="inherit"
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          fontWeight: 800,
          '&:hover': {
            bgcolor: 'primary.dark',
          },
        }}
      >
        Create GamerBase Account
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
        title="Choose Your Free Gravatar"
        userEmail={enteredEmail}
      />
    </>
  );
}
