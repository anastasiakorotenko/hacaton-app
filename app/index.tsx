import { images } from "@/constants/images";
import * as ImagePicker from "expo-image-picker";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import BottomSheetModal from "../components/BottomSheetModal";
import ModalContent from "../components/ModalContent";
import SearchBar from "../components/SearchBar";
import { useAppModel } from "../hooks/useAppModel";
import { useImageClassification } from "../hooks/useImageClassification";
import { BottomSheetHandle } from "../interfaces/types";

const { height: screenHeight } = Dimensions.get("screen");

export default function Index() {
  const [image, setImage] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [fieldNumber, setFieldNumber] = useState("");
  const [comment, setComment] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const BottomSheetRef = useRef<BottomSheetHandle>(null);

  // Подключаем модель и классификатор
  const { model, isTfReady } = useAppModel();
  const { classifyImage, prediction, isClassifying } =
    useImageClassification(model);

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
      cameraType: "back",
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      openBottomSheet();
    }
  };

  const choosePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      openBottomSheet();
    }
  };

  const openBottomSheet = () => {
    setCurrentDate(new Date().toLocaleString("sv-SE").replace("T", " "));
    BottomSheetRef.current?.openSheet();
  };

  const handleSave = async () => {
    if (!image) return;

    console.log("Сохраняю данные...");
    await classifyImage(image);

    console.log({
      culture: searchValue,
      fieldNumber,
      comment,
      image,
      date: currentDate,
      prediction,
    });

    BottomSheetRef.current?.closeSheet();
    setFieldNumber("");
    setComment("");
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View className="flex-1 items-center px-5 py-2">
          <Text className="font-bold text-[26px] mt-6">
            Определить фазу развития
          </Text>

          <View className="w-[335px] mb-16 mt-6">
            <Text className="text-[15px] opacity-50 mb-1">Культура</Text>
            <SearchBar value={searchValue} onChangeText={setSearchValue} />
          </View>

          <View className="items-center gap-4">
            <TouchableOpacity
              className={`bg-[#f5f5f5] w-[160px] h-[160px] rounded-[20px] justify-center items-center ${
                !searchValue ? "opacity-50" : ""
              }`}
              onPress={takePhoto}
              disabled={!searchValue}
            >
              <Image source={images.camera} />
              <Text className="text-lg mt-2">Сделать фото</Text>
            </TouchableOpacity>

            <Text className="text-xl">или</Text>

            <TouchableOpacity
              className={`border border-black rounded-lg px-5 py-[10px] ${
                !searchValue ? "opacity-50" : ""
              }`}
              onPress={choosePhoto}
              disabled={!searchValue}
            >
              <Text className="text-xl">Загрузить из галереи</Text>
            </TouchableOpacity>
          </View>

          <BottomSheetModal
            ref={BottomSheetRef}
            activeHeight={screenHeight * 0.93}
            backgroundColor="white"
            onClose={() => {}}
          >
            <ModalContent
              searchValue={searchValue}
              onChangeSearch={setSearchValue}
              image={image ?? undefined}
              onSave={handleSave}
              date={currentDate}
              fieldNumber={fieldNumber}
              setFieldNumber={setFieldNumber}
              comment={comment}
              setComment={setComment}
              phase={isClassifying ? "Определяется..." : prediction}
            />
          </BottomSheetModal>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}
