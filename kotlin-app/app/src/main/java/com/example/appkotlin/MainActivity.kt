package com.example.appkotlin

import android.app.Activity
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.compose.setContent
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.tensorflow.lite.Interpreter
import java.io.File
import java.io.IOException
import java.text.SimpleDateFormat
import java.util.*
import java.io.FileInputStream
import java.nio.MappedByteBuffer
import java.nio.channels.FileChannel

// Импорт функции runModel
import com.example.appkotlin.utils.runModel

class MainActivity : ComponentActivity() {

    private lateinit var tflite: Interpreter
    private lateinit var currentPhotoPath: String

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Загрузка модели
        tflite = Interpreter(loadModelFile("model.tflite"))

        setContent {
            MyCropAppTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    PredictionScreen(tflite, ::createImageFile)
                }
            }
        }
    }

    @Throws(IOException::class)
    private fun createImageFile(): File {
        // Create an image file name
        val timeStamp: String = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(Date())
        val storageDir: File? = getExternalFilesDir(null)
        return File.createTempFile(
            "JPEG_${timeStamp}_",
            ".jpg",
            storageDir
        ).apply {
            currentPhotoPath = absolutePath
        }
    }

    private fun loadModelFile(model: String): MappedByteBuffer {
        val fileDescriptor = assets.openFd(model)
        val inputStream = FileInputStream(fileDescriptor.fileDescriptor)
        val fileChannel = inputStream.channel
        val startOffset = fileDescriptor.startOffset
        val declaredLength = fileDescriptor.declaredLength
        return fileChannel.map(FileChannel.MapMode.READ_ONLY, startOffset, declaredLength)
    }
}

@Composable
fun MyCropAppTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        content = content
    )
}

@Composable
fun PredictionScreen(tflite: Interpreter, createImageFile: () -> File) {
    val context = LocalContext.current
    var culture by remember { mutableStateOf("") }
    var imageUri by remember { mutableStateOf<Uri?>(null) }
    var resultText by remember { mutableStateOf("") }
    var showResultDialog by remember { mutableStateOf(false) }
    var isLoading by remember { mutableStateOf(false) }

    // Для хранения временного файла фото
    var currentPhotoPath by remember { mutableStateOf<String?>(null) }

    // Лаунчер для галереи
    val galleryLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        imageUri = uri
        resultText = "" // Сбрасываем предыдущий результат при выборе нового изображения
        currentPhotoPath = null // Сбрасываем путь к фото с камеры
    }

    // Лаунчер для камеры
    val cameraLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.TakePicture()
    ) { success ->
        if (success && currentPhotoPath != null) {
            val photoFile = File(currentPhotoPath!!)
            imageUri = FileProvider.getUriForFile(
                context,
                "${context.packageName}.fileprovider",
                photoFile
            )
            resultText = "" // Сбрасываем предыдущий результат
        }
    }

    // Лаунчер для разрешений камеры
    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        if (isGranted) {
            // Разрешение получено, запускаем камеру
            try {
                val photoFile = createImageFile()
                currentPhotoPath = photoFile.absolutePath
                val photoURI = FileProvider.getUriForFile(
                    context,
                    "${context.packageName}.fileprovider",
                    photoFile
                )
                cameraLauncher.launch(photoURI)
            } catch (e: IOException) {
                resultText = "Ошибка создания файла: ${e.message}"
                showResultDialog = true
            }
        } else {
            resultText = "Для использования камеры необходимо разрешение"
            showResultDialog = true
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState())
            .statusBarsPadding() // Добавляет отступ под статус бар
            .navigationBarsPadding(), // Добавляет отступ над навигационной панелью
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Добавляем верхний отступ для безопасной зоны
        Spacer(Modifier.height(32.dp))

        Text(
            text = "Определение фазы развития растения",
            style = MaterialTheme.typography.headlineSmall,
            modifier = Modifier.padding(bottom = 24.dp)
        )

        OutlinedTextField(
            value = culture,
            onValueChange = { culture = it },
            label = { Text("Введите культуру") },
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 16.dp),
            placeholder = { Text("Например: Пшеница озимая, Соя, Кукуруза на зерно") }
        )

        Text(
            text = "Выберите источник изображения:",
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 8.dp)
        )

        // Кнопки для выбора источника изображения
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 24.dp),
            horizontalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Button(
                onClick = { galleryLauncher.launch("image/*") },
                modifier = Modifier.weight(1f)
            ) {
                Text("Из галереи")
            }

            Button(
                onClick = {
                    // Проверяем разрешение на камеру
                    when {
                        ContextCompat.checkSelfPermission(
                            context,
                            android.Manifest.permission.CAMERA
                        ) == PackageManager.PERMISSION_GRANTED -> {
                            // Разрешение уже есть, запускаем камеру
                            try {
                                val photoFile = createImageFile()
                                currentPhotoPath = photoFile.absolutePath
                                val photoURI = FileProvider.getUriForFile(
                                    context,
                                    "${context.packageName}.fileprovider",
                                    photoFile
                                )
                                cameraLauncher.launch(photoURI)
                            } catch (e: IOException) {
                                resultText = "Ошибка создания файла: ${e.message}"
                                showResultDialog = true
                            }
                        }
                        else -> {
                            // Запрашиваем разрешение
                            permissionLauncher.launch(android.Manifest.permission.CAMERA)
                        }
                    }
                },
                modifier = Modifier.weight(1f)
            ) {
                Text("Сделать фото")
            }
        }

        imageUri?.let { uri ->
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "Выбранное изображение:",
                    style = MaterialTheme.typography.bodyMedium,
                    modifier = Modifier.padding(bottom = 8.dp)
                )
                val inputStream = context.contentResolver.openInputStream(uri)
                val bitmap = BitmapFactory.decodeStream(inputStream)
                inputStream?.close()

                if (bitmap != null) {
                    Image(
                        bitmap = bitmap.asImageBitmap(),
                        contentDescription = "Выбранное изображение",
                        modifier = Modifier
                            .size(200.dp)
                            .padding(8.dp)
                    )
                }
            }
        }

        Button(
            onClick = {
                if (imageUri != null && culture.isNotBlank()) {
                    isLoading = true
                    CoroutineScope(Dispatchers.IO).launch {
                        try {
                            val result = runModel(tflite, imageUri!!, culture, context)
                            resultText = result
                            showResultDialog = true
                        } catch (e: Exception) {
                            resultText = "Ошибка: ${e.message}"
                            showResultDialog = true
                        } finally {
                            isLoading = false
                        }
                    }
                }
            },
            enabled = imageUri != null && culture.isNotBlank() && !isLoading,
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 8.dp, bottom = 16.dp)
        ) {
            if (isLoading) {
                Text("Обработка...")
            } else {
                Text("Предсказать фазу развития")
            }
        }

        // Сообщения об ошибках
        if (culture.isNotBlank() && imageUri == null) {
            Text(
                text = "⚠️ Выберите или сделайте фото",
                color = MaterialTheme.colorScheme.error,
                modifier = Modifier.padding(bottom = 8.dp)
            )
        }

        if (imageUri != null && culture.isBlank()) {
            Text(
                text = "⚠️ Введите культуру",
                color = MaterialTheme.colorScheme.error,
                modifier = Modifier.padding(bottom = 8.dp)
            )
        }

        // Добавляем нижний отступ для безопасной зоны
        Spacer(Modifier.height(32.dp))
    }

    // Модальное окно с результатами
    if (showResultDialog) {
        AlertDialog(
            onDismissRequest = { showResultDialog = false },
            title = { Text("Результат предсказания") },
            text = {
                Column {
                    Text("Культура: $culture", style = MaterialTheme.typography.bodyLarge)
                    Spacer(Modifier.height(12.dp))
                    Text(resultText, style = MaterialTheme.typography.bodyMedium)
                }
            },
            confirmButton = {
                Button(onClick = { showResultDialog = false }) {
                    Text("Закрыть")
                }
            }
        )
    }
}