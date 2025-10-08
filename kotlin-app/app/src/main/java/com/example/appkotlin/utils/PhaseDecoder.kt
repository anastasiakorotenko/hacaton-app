package com.example.appkotlin.utils

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import org.tensorflow.lite.Interpreter
import java.nio.ByteBuffer
import java.nio.ByteOrder

// Словарь фаз развития для культур
private val cropPhases = mapOf(
    "Кукуруза на силос" to listOf("Всходы","1-3 настоящих листа","6-9 настоящих листьев","Выбрасывание метёлки","Молочная спелость","Молочно-восковая спелость","Восковая спелость"),
    "Кукуруза на зерно" to listOf("Всходы","1-3 настоящих листа","6-9 настоящих листьев","Выбрасывание метёлки","Молочная спелость","Молочно-восковая спелость","Восковая спелость"),
    "Пшеница озимая" to listOf("Прорастание","Всходы","1-3 листа","Кущение осеннее","Весеннее возобновление вегетации","Кущение весеннее","Выход в трубку","Развитие междоузлий","Флаговый лист","Колошение","Цветение","Молочная спелость","Молочно-восковая спелость","Полная спелость"),
    "Пшеница яровая мягкая" to listOf("Всходы","1-3 листа","Кущение","Выход в трубку","Флаговый лист","Колошение","Цветение","Молочная спелость","Молочно-восковая спелость","Полная спелость"),
    "Соя" to listOf("Всходы","1-3 тройчатых листа","3-5 тройчатых листьев","Бутонизация","Цветение","Формирование бобов","Налив семян","Созревание семян")
)

// Словарь для one-hot кодирования культур
private val CULTURE_TO_INDEX = mapOf(
    "Кукуруза на силос" to 0,
    "Кукуруза на зерно" to 1,
    "Пшеница озимая" to 2,
    "Пшеница яровая мягкая" to 3,
    "Соя" to 4
)

private const val NUM_CULTURES = 5
private const val IMAGE_SIZE = 224

suspend fun runModel(tflite: Interpreter, uri: Uri, culture: String, context: Context): String {
    // Загрузка и предобработка изображения
    val inputStream = context.contentResolver.openInputStream(uri)
    val bitmap = BitmapFactory.decodeStream(inputStream)
    inputStream?.close()

    if (bitmap == null) {
        return "Ошибка: не удалось загрузить изображение"
    }

    // Подготовка входных данных для модели
    val imageInput = prepareImageInput(bitmap)
    val cultureInput = prepareCultureInput(culture)

    // Выполнение предсказания
    val output = Array(1) { FloatArray(1) }
    tflite.runForMultipleInputsOutputs(arrayOf<Any>(imageInput, cultureInput), mapOf(0 to output))

    val prediction = output[0][0].toDouble()

    // Декодирование результата
    return decodePhaseRegression(prediction, culture)
}

private fun prepareImageInput(bitmap: Bitmap): ByteBuffer {
    // Изменение размера изображения
    val resizedBitmap = Bitmap.createScaledBitmap(bitmap, IMAGE_SIZE, IMAGE_SIZE, true)

    // Создание ByteBuffer для изображения
    val imageInput = ByteBuffer.allocateDirect(IMAGE_SIZE * IMAGE_SIZE * 3 * 4).apply {
        order(ByteOrder.nativeOrder())
    }

    // Преобразование изображения в массив пикселей и нормализация
    val pixels = IntArray(IMAGE_SIZE * IMAGE_SIZE)
    resizedBitmap.getPixels(pixels, 0, IMAGE_SIZE, 0, 0, IMAGE_SIZE, IMAGE_SIZE)

    for (pixel in pixels) {
        val r = ((pixel shr 16) and 0xFF) / 255.0f
        val g = ((pixel shr 8) and 0xFF) / 255.0f
        val b = (pixel and 0xFF) / 255.0f

        imageInput.putFloat(r)
        imageInput.putFloat(g)
        imageInput.putFloat(b)
    }

    return imageInput
}

private fun prepareCultureInput(culture: String): ByteBuffer {
    // Создание one-hot вектора для культуры
    val cultureInput = ByteBuffer.allocateDirect(NUM_CULTURES * 4).apply {
        order(ByteOrder.nativeOrder())
    }

    val cultureIndex = CULTURE_TO_INDEX[culture] ?: throw IllegalArgumentException("Неизвестная культура: $culture")

    for (i in 0 until NUM_CULTURES) {
        cultureInput.putFloat(if (i == cultureIndex) 1.0f else 0.0f)
    }

    return cultureInput
}

fun decodePhaseRegression(predValue: Double, culture: String): String {
    val phases = cropPhases[culture] ?: return "Ошибка: неизвестная культура '$culture'. Доступные: ${cropPhases.keys.joinToString()}"
    val nPhases = phases.size

    if (nPhases == 0) return "Ошибка: для культуры '$culture' не заданы фазы развития"

    // Мягкое предсказание с вероятностями для соседних классов
    val continuousIndex = predValue * nPhases
    val baseIndex = continuousIndex.toInt()
    val fractionalPart = continuousIndex - baseIndex

    // Определяем два ближайших класса
    val (classA, classB) = if (fractionalPart < 0.5) {
        Pair(maxOf(0, baseIndex - 1), baseIndex)
    } else {
        Pair(baseIndex, minOf(nPhases - 1, baseIndex + 1))
    }

    // Вычисляем вероятности
    val centerA = (classA + 0.5) / nPhases
    val centerB = (classB + 0.5) / nPhases

    val distA = Math.abs(predValue - centerA)
    val distB = Math.abs(predValue - centerB)
    val totalDist = distA + distB

    var probA = if (totalDist > 0) 1 - (distA / totalDist) else 0.5
    var probB = if (totalDist > 0) 1 - (distB / totalDist) else 0.5

    // Нормализация вероятностей
    val totalProb = probA + probB
    probA /= totalProb
    probB /= totalProb

    // Преобразование в проценты
    val probAPercent = probA * 100
    val probBPercent = probB * 100

    return "Предсказаны фазы:\n${phases[classA]} - ${String.format("%.1f", probAPercent)}%\n${phases[classB]} - ${String.format("%.1f", probBPercent)}%"
}