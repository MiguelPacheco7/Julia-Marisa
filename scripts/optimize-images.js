const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const TARGET_DIR = path.join(__dirname, '../Assets/Photos');
const MAX_WIDTH = 1920;
const MAX_HEIGHT = 1080;
const MAX_SIZE_KB = 500;

function getFiles(dir, files_ = []) {
    const files = fs.readdirSync(dir);
    for (const i in files) {
        const name = path.join(dir, files[i]);
        if (fs.statSync(name).isDirectory()) {
            getFiles(name, files_);
        } else {
            files_.push(name);
        }
    }
    return files_;
}

async function optimize() {
    console.log('--- Iniciando Otimização Avançada de Imagens ---');
    const allFiles = getFiles(TARGET_DIR);
    const supportedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    
    let totalOriginalSize = 0;
    let totalOptimizedSize = 0;
    let optimizedCount = 0;

    for (const file of allFiles) {
        const ext = path.extname(file).toLowerCase();
        if (!supportedExtensions.includes(ext)) continue;

        const originalSize = fs.statSync(file).size;
        totalOriginalSize += originalSize;

        const buffer = fs.readFileSync(file);
        const tempPath = file + '.tmp';

        try {
            let pipeline = sharp(buffer)
                .trim() // Remover bordas
                .resize({
                    width: MAX_WIDTH,
                    height: MAX_HEIGHT,
                    fit: 'inside', // Proporcional
                    withoutEnlargement: true // Não aumentar se for menor
                });

            // Configuração de compressão inicial
            if (ext === '.jpg' || ext === '.jpeg') {
                pipeline = pipeline.jpeg({ quality: 80, mozjpeg: true });
            } else if (ext === '.png') {
                pipeline = pipeline.png({ compressionLevel: 9, palette: true });
            } else if (ext === '.webp') {
                pipeline = pipeline.webp({ quality: 75 });
            }

            await pipeline.toFile(tempPath);
            let optimizedSize = fs.statSync(tempPath).size;

            // Se ainda for maior que 500KB, reduzir a qualidade agressivamente
            if (optimizedSize > MAX_SIZE_KB * 1024) {
                console.log(`! Ajustando compressão para ${path.basename(file)} (atualmente ${(optimizedSize/1024).toFixed(1)} KB)`);
                if (ext === '.jpg' || ext === '.jpeg') {
                    await sharp(buffer).trim().resize(MAX_WIDTH, MAX_HEIGHT, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 60, mozjpeg: true }).toFile(tempPath);
                } else if (ext === '.webp') {
                    await sharp(buffer).trim().resize(MAX_WIDTH, MAX_HEIGHT, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 55 }).toFile(tempPath);
                } else if (ext === '.png') {
                    // PNGs grandes geralmente devem ser convertidos para WebP para web, mas manteremos o formato conforme solicitado com redução de cores
                    await sharp(buffer).trim().resize(MAX_WIDTH, MAX_HEIGHT, { fit: 'inside', withoutEnlargement: true }).png({ compressionLevel: 9, colors: 128 }).toFile(tempPath);
                }
                optimizedSize = fs.statSync(tempPath).size;
            }
            
            // Só substitui se o tamanho realmente diminuir ou mudar
            if (optimizedSize < originalSize) {
                fs.renameSync(tempPath, file);
                totalOptimizedSize += optimizedSize;
                console.log(`✓ Otimizado: ${path.basename(file)} (${(optimizedSize/1024).toFixed(1)} KB)`);
            } else {
                fs.unlinkSync(tempPath);
                totalOptimizedSize += originalSize;
                console.log(`- Mantido: ${path.basename(file)} (já estava otimizado)`);
            }
            optimizedCount++;
        } catch (err) {
            console.error(`✗ Erro ao processar ${file}:`, err.message);
            if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
            totalOptimizedSize += originalSize;
        }
    }

    const reduction = ((1 - totalOptimizedSize / totalOriginalSize) * 100).toFixed(1);
    console.log('\n--- Resumo Final ---');
    console.log(`Imagens processadas: ${optimizedCount}`);
    console.log(`Tamanho original total: ${(totalOriginalSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`Tamanho otimizado total: ${(totalOptimizedSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`Redução total: ${reduction}%`);
    console.log('--------------------------------------');
}

optimize();
