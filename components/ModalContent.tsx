import React from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import SearchBar from "./SearchBar";

export default function ModalContent({
  searchValue,
  onChangeSearch,
  image,
  onSave,
  date,
  fieldNumber,
  comment,
  setFieldNumber,
  setComment,
  phase,
}: {
  searchValue: string;
  onChangeSearch: (text: string) => void;
  image?: string;
  onSave: () => void;
  date: string;
  fieldNumber?: string;
  comment?: string;
  setFieldNumber: (text: string) => void;
  setComment: (text: string) => void;
  phase: string;
}) {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <FlatList
        data={[]}
        keyExtractor={(_, i) => i.toString()}
        renderItem={null}
        ListHeaderComponent={
          <View className="p-5 gap-[30px] flex-col">
            <Text className="font-bold text-[26px]">Результат</Text>

            <View className="flex-col gap-5">
              <View className="flex-col gap-2">
                <Text className="text-black opacity-50 text-[15px]">
                  Культура
                </Text>
                <SearchBar value={searchValue} onChangeText={onChangeSearch} />
              </View>

              <View className="flex-col gap-2">
                <Text className="text-black opacity-50 text-[15px]">
                  Номер поля
                </Text>
                <TextInput
                  className="w-full bg-[#f5f5f5] rounded-lg text-[18px] px-3 py-4"
                  placeholder="Введите номер поля"
                  value={fieldNumber}
                  onChangeText={setFieldNumber}
                />
              </View>
            </View>

            <View className="flex-col gap-5">
              <View className="flex flex-row justify-between">
                <Text className="text-black opacity-50 text-[15px]">Фаза</Text>
                <Text className="text-[18px]">{phase || "-"}</Text>
              </View>

              <View className="flex-row justify-between">
                <Text className="text-black opacity-50 text-[15px]">Дата</Text>
                <Text className="text-[18px]">{date}</Text>
              </View>
            </View>

            <View className="flex-col gap-5">
              <Text className="text-black opacity-50 text-[15px]">
                Комментарий
              </Text>
              <TextInput
                multiline
                numberOfLines={3}
                className="bg-[#f5f5f5] rounded-lg h-auto p-4 text-[15px]"
                style={{ textAlignVertical: "top" }}
                value={comment}
                onChangeText={setComment}
              />

              <Image
                source={{ uri: image }}
                className="w-full rounded-lg h-[180px]"
              />

              <TouchableOpacity
                className="bg-black rounded-lg pt-3 pb-[10px] items-center justify-center"
                onPress={onSave}
              >
                <Text className="text-white text-[15px]">Сохранить</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
}
