'use client';

import { useMemo } from 'react';
import { paths } from 'src/routes/paths';
import { Iconify } from 'src/components/iconify';
import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

export function useNavData() {
  const { t } = useTranslate('common');

  const data = useMemo(
    () => [
      {
        title: t('nav.games', 'Games & DRM Watch'),
        path: paths.games.root,
        icon: <Iconify width={22} icon="solar:gamepad-bold-duotone" />,
      },
      {
        title: t('nav.can_i_run_it', 'Can I Run It?'),
        path: paths.canIRunIt,
        icon: <Iconify width={22} icon="solar:speedometer-bold-duotone" />,
      },
      {
        title: t('nav.benchmarks', 'Benchmarks'),
        path: paths.benchmarks,
        icon: <Iconify width={22} icon="solar:chart-2-bold-duotone" />,
      },
      {
        title: t('nav.cracks', 'Crack Status'),
        path: paths.cracks,
        icon: <Iconify width={22} icon="solar:shield-warning-bold-duotone" />,
      },
      {
        title: t('nav.community', 'Community'),
        path: paths.community.root,
        icon: <Iconify width={22} icon="solar:users-group-two-rounded-bold-duotone" />,
      },
      {
        title: t('nav.calculators', 'Calculators'),
        path: paths.calculators,
        icon: <Iconify width={22} icon="solar:calculator-bold-duotone" />,
      },
    ],
    [t]
  );

  return data;
}

export const navData = [
  {
    title: 'Games & DRM Watch',
    path: paths.games.root,
    icon: <Iconify width={22} icon="solar:gamepad-bold-duotone" />,
  },
  {
    title: 'Can I Run It?',
    path: paths.canIRunIt,
    icon: <Iconify width={22} icon="solar:speedometer-bold-duotone" />,
  },
  {
    title: 'Benchmarks',
    path: paths.benchmarks,
    icon: <Iconify width={22} icon="solar:chart-2-bold-duotone" />,
  },
  {
    title: 'Crack Status',
    path: paths.cracks,
    icon: <Iconify width={22} icon="solar:shield-warning-bold-duotone" />,
  },
  {
    title: 'Community',
    path: paths.community.root,
    icon: <Iconify width={22} icon="solar:users-group-two-rounded-bold-duotone" />,
  },
  {
    title: 'Calculators',
    path: paths.calculators,
    icon: <Iconify width={22} icon="solar:calculator-bold-duotone" />,
  },
];
