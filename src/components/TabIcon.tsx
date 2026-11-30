import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

type IconProps = ComponentProps<typeof Ionicons>;
type Glyph = IconProps['name'];

/**
 * One entry per tab: the filled glyph marks the active tab, the outline the
 * rest, which is the platform convention on both iOS and Android.
 */
const glyphs = {
  home: { focused: 'home', unfocused: 'home-outline' },
  settings: { focused: 'settings', unfocused: 'settings-outline' },
} as const satisfies Record<string, { focused: Glyph; unfocused: Glyph }>;

export type TabIconName = keyof typeof glyphs;

/**
 * `focused`, `color` and `size` come straight from the navigator's `tabBarIcon`
 * callback. Its `color` is React Native's full `ColorValue` (a number or `null`
 * too, since 0.88), wider than Ionicons' `color` prop, so it goes through
 * `style`, which Ionicons merges over its own colour and size.
 */
type Props = Pick<IconProps, 'size' | 'testID'> & {
  name: TabIconName;
  focused: boolean;
  color?: ColorValue;
};

/**
 * A tab bar icon. Without one, React Navigation draws its `⏷` placeholder
 * (`MissingIcon`) in every tab.
 */
export function TabIcon({ name, focused, color, ...props }: Props) {
  return (
    <Ionicons
      {...props}
      style={{ color }}
      name={glyphs[name][focused ? 'focused' : 'unfocused']}
      // Decorative: the tab button already carries the tab's title as its label.
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
