const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const modelsDir = path.join(__dirname, '../models');
const models = [
    {
        name: 'tiny_face_detector_model-weights_manifest.json',
        url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-weights_manifest.json'
    },
    {
        name: 'tiny_face_detector_model-shard1',
        url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-shard1'
    },
    {
        name: 'face_landmark_68_model-weights_manifest.json',
        url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-weights_manifest.json'
    },
    {
        name: 'face_landmark_68_model-shard1',
        url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-shard1'
    },
    {
        name: 'face_recognition_model-weights_manifest.json',
        url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-weights_manifest.json'
    },
    {
        name: 'face_recognition_model-shard1',
        url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard1'
    },
    {
        name: 'face_expression_model-weights_manifest.json',
        url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_expression_model-weights_manifest.json'
    },
    {
        name: 'face_expression_model-shard1',
        url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_expression_model-shard1'
    }
];

function downloadFile(url, filepath) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filepath);
        https.get(url, (response) => {
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filepath, () => {}); // Удаляем файл при ошибке
            reject(err);
        });
    });
}

async function downloadModels() {
    console.log('📥 Загрузка моделей face-api.js...');
    
    // Создаем директорию если её нет
    if (!fs.existsSync(modelsDir)) {
        fs.mkdirSync(modelsDir, { recursive: true });
        console.log('📁 Создана директория models/');
    }
    
    for (const model of models) {
        const filepath = path.join(modelsDir, model.name);
        
        if (fs.existsSync(filepath)) {
            console.log(`✅ ${model.name} уже существует`);
            continue;
        }
        
        try {
            console.log(`📥 Загрузка ${model.name}...`);
            await downloadFile(model.url, filepath);
            console.log(`✅ ${model.name} загружен`);
        } catch (error) {
            console.error(`❌ Ошибка загрузки ${model.name}:`, error.message);
        }
    }
    
    console.log('🎉 Загрузка моделей завершена!');
}

// Альтернативный способ загрузки через git clone
async function cloneModels() {
    console.log('📥 Клонирование моделей face-api.js...');
    
    try {
        if (fs.existsSync(modelsDir)) {
            console.log('🗑️ Удаление существующей директории models/');
            fs.rmSync(modelsDir, { recursive: true, force: true });
        }
        
        console.log('📥 Клонирование репозитория...');
        execSync('git clone https://github.com/justadudewhohacks/face-api.js.git temp-face-api', { stdio: 'inherit' });
        
        console.log('📁 Копирование моделей...');
        execSync('cp -r temp-face-api/weights models', { stdio: 'inherit' });
        
        console.log('🗑️ Удаление временной директории...');
        execSync('rm -rf temp-face-api', { stdio: 'inherit' });
        
        console.log('✅ Модели успешно скопированы!');
    } catch (error) {
        console.error('❌ Ошибка клонирования:', error.message);
        console.log('🔄 Попробуем загрузить модели по отдельности...');
        await downloadModels();
    }
}

// Проверяем наличие git
try {
    execSync('git --version', { stdio: 'ignore' });
    cloneModels();
} catch (error) {
    console.log('Git не найден, загружаем модели по отдельности...');
    downloadModels();
} 