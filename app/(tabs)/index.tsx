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
import { BottomSheetHandle } from "../../interfaces/types";
import BottomSheetModal from "../components/BottomSheetModal";
import ModalContent from "../components/ModalContent";
import SearchBar from "../components/SearchBar";

const { height: screenHeight } = Dimensions.get("screen");

export default function Index() {
  const [image, setImage] = useState<string | null>(null);

  const takePhoto = async () => {
    try {
      await ImagePicker.requestCameraPermissionsAsync();
      let result = await ImagePicker.launchCameraAsync({
        cameraType: ImagePicker.CameraType.back,
        allowsEditing: true,
        aspect: [6, 5],
        quality: 1,
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        setImage(uri);
        openBottomSheet();
      }
    } catch (err) {
      alert("Error: " + err);
    }
  };

  const choosePhoto = async () => {
    try {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [6, 5],
        quality: 1,
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        setImage(uri);
        openBottomSheet();
      }
    } catch (err) {
      alert("Error: " + err);
    }
  };

  const [searchValue, setSearchValue] = useState("");
  const [fieldNumber, setFieldNumber] = useState("");
  const [comment, setComment] = useState("");

  const [currentDate, setCurrentDate] = useState("");

  const BottomSheetRef = useRef<BottomSheetHandle>(null);

  const [phase, setPhase] = useState<string>("");

  // const predictedPhase = await myModel.pridict(uri);
  // setPhase(predictedPhase);

  const openBottomSheet = () => {
    setCurrentDate(getCurrentDateTime());
    BottomSheetRef.current?.openSheet();
  };

  // сохранение данных
  const handleSave = () => {
    const currentDate = getCurrentDateTime();

    console.log("Сохраняю:", {
      date: currentDate,
      culture: searchValue,
      image,
      fieldNumber,
      comment,
      phase,
    });

    BottomSheetRef.current?.closeSheet();
    setFieldNumber("");
    setComment("");
  };

  // очищение данных в модалке
  const handleCloseModal = () => {
    setFieldNumber("");
    setComment("");
    setSearchValue('');
  };

  // форматирование даты и времени
  function getCurrentDateTime() {
    return new Date().toLocaleString("sv-SE").replace("T", " ");
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View className="flex-1 bg-white gap-[30px] px-5 py-2 items-center">
          <Text className="font-bold text-[26px] max-w-[335px] mt-6">
            Определить фазу развития культуры
          </Text>

          <View className="flex w-[335px] flex-col gap-1 mb-16">
            <Text className="text-[15px] opacity-50">Культура</Text>
            <SearchBar value={searchValue} onChangeText={setSearchValue} />
          </View>

          <View className="flex justify-center items-center bg-white gap-5">
            <TouchableOpacity
              className={`bg-[#f5f5f5] w-[160px] h-[160px] flex justify-center items-center rounded-[20px] ${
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
              className={`border-[1px] border-black rounded-lg flex justify-center items-center px-5 py-[10px] ${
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
            backDropColor="#000"
            backgroundColor="white"
            onClose={handleCloseModal}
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
              phase={phase}
            />
          </BottomSheetModal>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}
