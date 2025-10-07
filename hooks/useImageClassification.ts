import { useState } from "react";
import * as ImageManipulator from "expo-image-manipulator";
import * as tf from "@tensorflow/tfjs";

export const useImageClassification = (model: tf.GraphModel | null) => {
  const [isClassifying, setIsClassifying] = useState(false);
  const [prediction, setPrediction] = useState<string>("");

  const classifyImage = async (uri: string) => {
    if (!model) {
      console.warn("⚠️ Модель не загружена");
      setPrediction("Модель не загружена");
      return;
    }

    setIsClassifying(true);
    try {
      // 1️⃣ Подготовка изображения
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 224, height: 224 } }],
        { base64: true }
      );

      if (!manipulated.base64) throw new Error("Нет base64 данных");

      // Превращаем base64 → тензор вручную
      const imageTensor = base64ToTensor(manipulated.base64);

      // 2️⃣ Предсказание
      const result = model.predict(imageTensor) as tf.Tensor;
      const values = Array.from(await result.data());
      const maxIdx = values.indexOf(Math.max(...values));

      const labels = [
        "Фаза 1",
        "Фаза 2",
        "Фаза 3",
        "Фаза 4",
        "Фаза 5",
        "Фаза 6",
        "Фаза 7",
        "Фаза 8",
      ];

      setPrediction(labels[maxIdx]);
      console.log("✅ Предсказание:", labels[maxIdx]);
    } catch (error) {
      console.error("❌ Ошибка классификации:", error);
      setPrediction("Ошибка анализа");
    } finally {
      setIsClassifying(false);
    }
  };

  return { classifyImage, prediction, isClassifying };
};

// 🔧 Вспомогательная функция: base64 → Tensor
function base64ToTensor(base64: string): tf.Tensor {
  const raw = tf.util.encodeString(base64, "base64").buffer;
  const bytes = new Uint8Array(raw);

  // Превращаем одномерный массив байт в RGB-тензор (224x224x3)
  // Expo даёт изображение в JPEG, поэтому нам нужно просто нормализовать его
  // Примерно так (согласно tfjs-документации):
  const img = tf.browser.fromPixels({
    data: bytes,
    width: 224,
    height: 224,
  } as any);

  // Приводим к [0,1] и добавляем batch dimension
  return img.expandDims(0).toFloat().div(tf.scalar(255));
}
