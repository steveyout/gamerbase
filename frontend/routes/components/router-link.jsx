import Link from 'next/link';
import { forwardRef } from 'react';

// ----------------------------------------------------------------------

export const RouterLink = forwardRef(({ href, ...other }, ref) => (
  <Link ref={ref} href={href || '/'} {...other} />
));
