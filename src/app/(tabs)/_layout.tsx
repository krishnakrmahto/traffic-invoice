import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { BottomTabBar, Tabs } from 'expo-router/js-tabs';
import { View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MeterBar } from '@/components/meter-bar';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TAB_BAR_HEIGHT = 62;

function tabIcon(name: SymbolViewProps['name']) {
  return function TabIcon({ color }: { color: ColorValue }) {
    return <SymbolView name={name} tintColor={color} size={26} />;
  };
}

export default function TabLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      tabBar={(props) => (
        <View>
          {/* Home is where rides start. Elsewhere the bar would only take space from the screen. */}
          <MeterBar offerStart={props.state.routes[props.state.index].name === 'index'} />
          <BottomTabBar {...props} />
        </View>
      )}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.text,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.backgroundElement,
          borderTopWidth: 0,
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontFamily: Fonts.sansBold,
          fontSize: 13,
          lineHeight: 18,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'My bill', tabBarIcon: tabIcon({ ios: 'receipt', android: 'receipt_long', web: 'receipt_long' }) }}
      />
      <Tabs.Screen
        name="junctions"
        options={{ title: 'Junctions', tabBarIcon: tabIcon({ ios: 'light.beacon.max', android: 'traffic', web: 'traffic' }) }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'History', tabBarIcon: tabIcon({ ios: 'clock', android: 'history', web: 'history' }) }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Settings', tabBarIcon: tabIcon({ ios: 'gearshape', android: 'settings', web: 'settings' }) }}
      />
    </Tabs>
  );
}
