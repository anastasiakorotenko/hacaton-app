import { Portal } from "@gorhom/portal";
import React, { forwardRef, useCallback, useImperativeHandle } from "react";
import { Dimensions, TouchableWithoutFeedback, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheetHandle, BottomSheetProps } from "../../interfaces/types";

const BottomSheetModal = forwardRef<BottomSheetHandle, BottomSheetProps>(
  (
    {
      activeHeight,
      children,
      onClose,
      backDropColor = "#000",
      backgroundColor = "white",
    },
    ref
  ) => {
    const safeAreaInsets = useSafeAreaInsets();
    const { height: screenHeight } = Dimensions.get("screen");
    const closedPositionY = screenHeight;
    const openPositionY = screenHeight - activeHeight;

    const sheetPositionY = useSharedValue(closedPositionY);
    const gestureStartPositionY = useSharedValue(0);

    const openSheet = useCallback(() => {
      sheetPositionY.value = withSpring(openPositionY, {
        damping: 50,
        stiffness: 150,
        mass: 0.5,
      });
    }, [openPositionY]);

    const closeSheet = useCallback(() => {
      sheetPositionY.value = withSpring(closedPositionY, {
        damping: 50,
        stiffness: 150,
        mass: 0.5,
      });
      if (onClose) onClose();
    }, [closedPositionY, onClose]);

    useImperativeHandle(
      ref,
      () => ({
        openSheet,
        closeSheet,
      }),
      [openSheet, closeSheet]
    );

    const sheetStyle = useAnimatedStyle(() => ({
      top: sheetPositionY.value,
    }));

    const backdropStype = useAnimatedStyle(() => {
      const opacity = interpolate(
        sheetPositionY.value,
        [closedPositionY, openPositionY],
        [0, 0.5]
      );
      return {
        opacity,
        display: opacity === 0 ? "none" : "flex",
      };
    });

    const panGestureHandler = Gesture.Pan()
      .onBegin(() => {
        gestureStartPositionY.value = sheetPositionY.value;
      })
      .onUpdate((event) => {
        const newPositionY = gestureStartPositionY.value + event.translationY;
        sheetPositionY.value = Math.min(
          Math.max(newPositionY, openPositionY),
          closedPositionY
        );
      })
      .onEnd(() => {
        if (sheetPositionY.value > openPositionY + 50) {
          sheetPositionY.value = withSpring(closedPositionY, {
            damping: 50,
            stiffness: 150,
            mass: 0.5,
          });
          if (onClose) {
            runOnJS(onClose)();
          }
        } else {
          sheetPositionY.value = withSpring(openPositionY, {
            damping: 50,
            stiffness: 150,
            mass: 0.5,
          });
          ``;
        }
      });

    return (
      <Portal>
        <>
          <TouchableWithoutFeedback onPress={closeSheet}>
            <Animated.View
              style={[backdropStype, { backgroundColor: backDropColor }]}
              className="absolute right-0 left-0 top-0 bottom-0"
            />
          </TouchableWithoutFeedback>
          <GestureDetector gesture={panGestureHandler}>
            <Animated.View
              style={[
                sheetStyle,
                {
                  height: activeHeight,
                  backgroundColor,
                  paddingBottom: safeAreaInsets.bottom,
                },
              ]}
              className="absolute rounded-t-[30px] left-0 right-0 bottom-0"
            >
              <View className="my-[10px] items-center">
                <View className="w-[50px] h-[4px] bg-black rounded-[20px]" />
              </View>
              {children}
            </Animated.View>
          </GestureDetector>
        </>
      </Portal>
    );
  }
);

export default BottomSheetModal;
