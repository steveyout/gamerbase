import Stack from '@mui/material/Stack';

import { NavUl } from 'src/components/nav-section';

import { NavList } from './nav-desktop-list';

// ----------------------------------------------------------------------

export function NavDesktop({ data, sx }) {
  return (
    <Stack component="nav" sx={{ height: 1, flexShrink: 0, ...sx }}>
      <NavUl
        sx={{
          gap: { md: 2, lg: 3.25, xl: 4.5 },
          height: 1,
          flexDirection: 'row',
          alignItems: 'center',
          flexWrap: 'nowrap',
        }}
      >
        {data.map((list) => (
          <NavList key={list.title} data={list} />
        ))}
      </NavUl>
    </Stack>
  );
}
