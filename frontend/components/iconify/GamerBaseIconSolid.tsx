'use client';

import SvgIcon, { SvgIconProps } from '@mui/material/SvgIcon';

export default function GamerBaseIconSolid(props: SvgIconProps) {
  return (
    <SvgIcon viewBox="0 0 24 24" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      />
    </SvgIcon>
  );
}

export { GamerBaseIconSolid };
