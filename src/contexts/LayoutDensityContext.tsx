import { createContext, useContext } from 'react';
import { LAYOUT_BY_DENSITY, type LayoutDensity, type LayoutTokens } from '../utils/indent';

export type { LayoutDensity };

export const LayoutDensityContext = createContext<LayoutDensity>('compact');

export const useLayoutDensity = (): LayoutDensity => useContext(LayoutDensityContext);

export const useLayout = (): LayoutTokens => LAYOUT_BY_DENSITY[useLayoutDensity()];
