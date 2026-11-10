import { ComponentType } from 'react';
import { BoxProps } from '@mui/material/Box';

export interface IconifyProps extends BoxProps {
  icon: any;
  width?: number | string;
}

export const Iconify: ComponentType<IconifyProps>;
export const FlagIcon: ComponentType<any>;
export const GamerBaseIconSolid: ComponentType<any>;
export * from './classes';
