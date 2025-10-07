import { icons } from "@/constants/icons";
import { Tabs } from "expo-router";
import React from "react";
import { Image } from "react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#333333",
          height: 60,
          position: "absolute",
          overflow: "hidden",
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={icons.index}
              style={{
                width: 40,
                height: 40,
                tintColor: focused ? "#94FC71" : "#fff",
              }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="list"
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={icons.list}
              style={{
                width: 40,
                height: 40,
                tintColor: focused ? "#94FC71" : "#fff",
              }}
            />
          ),
        }}
      />
    </Tabs>
  );
}
