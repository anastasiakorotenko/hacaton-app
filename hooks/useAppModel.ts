import * as tf from "@tensorflow/tfjs";
import { useEffect, useState } from "react";
import * as FileSystem from "expo-file-system";
import { Asset } from "expo-asset";

export const useAppModel = () => {
  const [isTfReady, setIsTfReady] = useState(false);
  const [model, setModel] = useState<tf.GraphModel | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadModel = async () => {
      try {
        console.log("🧠 Инициализация TensorFlow...");
        await tf.ready();
        console.log("✅ TensorFlow готов");

        // 🔹 Находим путь до model.json
        const modelAsset = Asset.fromModule(require("../assets/model/model.json"));
        await modelAsset.downloadAsync();
        const modelJsonPath = `${FileSystem.cacheDirectory}model.json`;

        // 🔹 Копируем model.json во временную директорию
        await FileSystem.writeAsStringAsync(
          modelJsonPath,
          JSON.stringify(require("../assets/model/model.json"))
        );

        // 🔹 Загружаем модель прямо из assets URI
        const modelUri = modelAsset.localUri || modelAsset.uri;
        console.log("📂 Загружается модель из:", modelUri);

        const model = await tf.loadGraphModel(modelUri);
        console.log("✅ Модель успешно загружена");

        setModel(model);
        setIsTfReady(true);
      } catch (err) {
        console.error("❌ Ошибка при загрузке модели:", err);
        setError("Не удалось загрузить модель");
      }
    };

    loadModel();
  }, []);

  return { isTfReady, model, error };
};
