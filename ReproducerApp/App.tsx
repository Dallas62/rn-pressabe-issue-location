/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import {
    Alert,
    GestureResponderEvent,
    LayoutChangeEvent,
    Pressable,
    StatusBar,
    StyleSheet,
    useColorScheme,
    View
} from 'react-native';
import {
    SafeAreaProvider, SafeAreaView,
} from 'react-native-safe-area-context';
import {useCallback, useRef} from "react";

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

type LayoutRectangle = {
    x: number;
    y: number;
    width: number;
    height: number;
};

type TouchCoord = {
    locationX: number;
    locationY: number;
    pageX: number;
    pageY: number;
};

export default function useOnPressWorkaroundHook(identifier: string) {
    const lock_ref = useRef<boolean>(false);
    const initial_touch_ref = useRef<TouchCoord>({
        locationX: 0,
        locationY: 0,
        pageX: 0,
        pageY: 0,
    });
    const limit_ref = useRef<LayoutRectangle>({
        width: 0,
        height: 0,
        x: 0,
        y: 0,
    });

    const on_layout = useCallback((e: LayoutChangeEvent) => {
        limit_ref.current =  { ...e.nativeEvent.layout };
    }, [limit_ref]);

    const on_press_out = useCallback(async (e: GestureResponderEvent) => {
        if (lock_ref.current) {
            return;
        }

        lock_ref.current = true;

        try {
            const { locationX, locationY, pageX, pageY} = e.nativeEvent;

            if (
                typeof limit_ref.current.width === 'undefined' ||
                typeof limit_ref.current.height === 'undefined'
            ) {
                return;
            }

            // LocationX and LocationY on Android are fucked up on pressOut
            const currentLocationX = pageX - (initial_touch_ref.current.pageX - initial_touch_ref.current.locationX);
            const currentLocationY = pageY - (initial_touch_ref.current.pageY - initial_touch_ref.current.locationY);

            console.log(currentLocationX, locationX, pageX);
            console.log(currentLocationY, locationY, pageY);

            const message =
                `[${locationX === currentLocationX ? 'OK' : 'TEST KO'}] X is expected to be ${currentLocationX.toFixed(2)}, locationX = ${locationX.toFixed(2)}, pageX = ${pageX.toFixed(2)}\n` +
                `[${locationY === currentLocationY ? 'OK' : 'TEST KO'}] Y is expected to be ${currentLocationY.toFixed(2)}, locationY = ${locationY.toFixed(2)}, pageY = ${pageY.toFixed(2)}` ;

            Alert.alert(`Test on ${identifier}`, message);
        } finally {
            lock_ref.current = false;
        }
    }, [initial_touch_ref, limit_ref, lock_ref, identifier]);

    const on_press_in = useCallback(async (e: GestureResponderEvent) => {
        const {locationX, locationY, pageY, pageX} = e.nativeEvent;

        initial_touch_ref.current = {
            locationX,
            locationY,
            pageX,
            pageY,
        };
    }, [initial_touch_ref]);

    return {
        on_layout,
        on_press_in,
        on_press_out,
    };
}
function AppContent() {
    const {
        on_layout: red_on_layout,
        on_press_in: red_on_press_in,
        on_press_out: red_on_press_out
    } = useOnPressWorkaroundHook('red');

    const {
        on_layout: blue_on_layout,
        on_press_in: blue_on_press_in,
        on_press_out: blue_on_press_out
    } = useOnPressWorkaroundHook('blue');

  return (
    <View style={styles.container}>
        <SafeAreaView>
            <Pressable onLayout={red_on_layout} onPressIn={red_on_press_in} onPressOut={red_on_press_out}>
                <View style={{ backgroundColor: '#ff5533', width: 256, height: 64}} />
            </Pressable>
            <View style={{ height: 10 }} />
            <Pressable onLayout={blue_on_layout} onPressIn={blue_on_press_in} onPressOut={blue_on_press_out}>
                <View style={{ backgroundColor: '#3355ff', width: 256, height: 64,}} />
            </Pressable>
        </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16
  },
});

export default App;
