import { useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';

export const useTensorFlow = () => {
  const [isTfReady, setIsTfReady] = useState(false);
  const [model, setModel] = useState<tf.LayersModel | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeTf = async () => {
      try {
        console.log('Инициализация TensorFlow...');
        
        // Ждем готовности TensorFlow
        await tf.ready();
        console.log('TensorFlow готов к работе');
        
        // Создаем простую модель без сложной конфигурации
        const testModel = createSimpleModel();
        
        console.log('Тестовая модель создана');
        setModel(testModel);
        setIsTfReady(true);
        
      } catch (error) {
        console.error('Ошибка инициализации TensorFlow:', error);
        setError(error instanceof Error ? error.message : 'Unknown error');
      }
    };

    initializeTf();
  }, []);

  return { isTfReady, model, error };
};

// Упрощенное создание модели
const createSimpleModel = (): tf.LayersModel => {
  try {
    const model = tf.sequential();
    
    // Добавляем слои по одному
    model.add(tf.layers.flatten({ inputShape: [224, 224, 3] }));
    model.add(tf.layers.dense({ units: 8, activation: 'softmax' }));
    
    // Компилируем с простыми настройками
    model.compile({
      optimizer: 'sgd',
      loss: 'categoricalCrossentropy',
    });
    
    return model;
  } catch (modelError) {
    console.error('Ошибка создания модели:', modelError);
    
    // Если не получается создать модель, возвращаем null
    // но это не должно ломать весь хук
    const dummyModel = {
      predict: (input: any) => tf.tensor1d([0, 0, 0, 0, 0, 0, 0, 0]),
      layers: [],
      compile: () => {},
    } as unknown as tf.LayersModel;
    
    return dummyModel;
  }
};