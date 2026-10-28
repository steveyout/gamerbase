import { paths } from 'src/routes/paths';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const navData = [
  {
    title: 'Games Database',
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
