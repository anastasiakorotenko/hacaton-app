import * as tf from "@tensorflow/tfjs";
import { useEffect, useState } from "react";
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

        // 1️⃣ Загружаем JSON-модель
        const modelAsset = Asset.fromModule(require("../assets/model/model.json"));
        await modelAsset.downloadAsync();
        const modelJsonResponse = await fetch(modelAsset.uri);
        const modelJson = await modelJsonResponse.json();

        // 2️⃣ Загружаем файлы весов
        const weightAsset1 = Asset.fromModule(require("../assets/model/group1-shard1of2.bin"));
        const weightAsset2 = Asset.fromModule(require("../assets/model/group1-shard2of2.bin"));
        await Promise.all([weightAsset1.downloadAsync(), weightAsset2.downloadAsync()]);

        // 3️⃣ Конвертируем их в File для tf.loadGraphModel
        const weights = await Promise.all([
          fetch(weightAsset1.uri).then(res => res.blob()).then(blob => new File([blob], "group1-shard1of2.bin")),
          fetch(weightAsset2.uri).then(res => res.blob()).then(blob => new File([blob], "group1-shard2of2.bin")),
        ]);

        // 4️⃣ Передаем tf.js JSON и веса
        const model = await tf.loadGraphModel(
          tf.io.browserFiles([
            new File([JSON.stringify(modelJson)], "model.json", { type: "application/json" }),
            ...weights,
          ])
        );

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
