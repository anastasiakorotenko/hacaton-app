import { icons } from "@/constants/icons";
import React, { useState, useRef, useEffect } from "react";
import {
  FlatList,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Keyboard,
} from "react-native";

type SearchBarProps = {
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
};

const cultureData = [
  "Кукуруза на силос",
  "Кукуруза на зерно",
  "Пшеница озимая",
  "Пшеница яровая мягкая",
  "Соя",
];

export default function SearchBar({
  placeholder = "Введите культуру",
  value,
  onChangeText,
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  const blurTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
    };
  }, []);

  const handleClear = () => {
    onChangeText("");
  };

  const handleFocus = () => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    setFocused(true);
  };

  const handleBlur = () => {
    blurTimeoutRef.current = window.setTimeout(() => {
      setFocused(false);
      blurTimeoutRef.current = null;
    }, 150);
  };

  const filteredSuggestions =
    value.length > 0
      ? cultureData.filter((item) =>
          item.toLowerCase().includes(value.toLowerCase())
        )
      : [];

  const handleSelect = (text: string) => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    onChangeText(text);
    setFocused(false);
    Keyboard.dismiss();
  };

  return (
    <View className="relative">
      <View className="bg-[#f5f5f5] rounded-lg pr-[40px]">
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#888"
          className="text-[18px] px-4 pt-4 pb-[17px]"
          onFocus={handleFocus}
          onBlur={handleBlur}
        />

        {value.length > 0 && (
          <>
            {focused ? (
              <TouchableOpacity
                onPress={handleClear}
                className="absolute right-[10px] top-4"
                activeOpacity={0.7}
              >
                <Image source={icons.close} className="w-6 h-6" />
              </TouchableOpacity>
            ) : (
              <Image
                source={icons.edit}
                className="w-6 h-6 absolute right-[10px] top-4 opacity-60"
              />
            )}
          </>
        )}
      </View>

      {focused && filteredSuggestions.length > 0 && (
        <View
          className="absolute top-[60px] left-0 right-0 bg-white rounded-lg border border-gray-200 z-50"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 6,
          }}
        >
          <FlatList
            data={filteredSuggestions}
            keyExtractor={(item) => item}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => handleSelect(item)}
                onPressIn={() => {
                  if (blurTimeoutRef.current) {
                    clearTimeout(blurTimeoutRef.current);
                    blurTimeoutRef.current = null;
                  }
                }}
                className="px-3 py-3"
                activeOpacity={0.7}
              >
                <Text className="text-[16px] text-black">{item}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}
