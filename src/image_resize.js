import { log } from 'node:console';
import fs from 'node:fs/promises';
import path from 'node:path';
import { exit } from 'node:process';
import sharp from 'sharp';

const INPUT_DIR = '../public/images';
const OUTPUT_DIR = '../public/resized_images';
const MAX_WIDTH = 1024;
const SUPPORTED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tiff', '.avif']);


async function scanDir(dirPath){
    let dirs = await fs.readdir(dirPath, { withFileTypes: true });
    let imagePaths = [];
    for(let dir of dirs){
        if(dir.isFile()) continue;
        let childPath = path.join(dirPath, dir.name);
        // log("Dir:" , childPath);
        imagePaths.push(childPath);
        let subPaths = await scanDir(childPath);
        imagePaths.push(subPaths);
    }
    return imagePaths.flat();
}

const imagePaths = await scanDir(INPUT_DIR);
log(imagePaths);
for(let dir of imagePaths){
    await resizeImages(dir, path.join("output", dir));
}
log("End");

async function resizeImages(inputDir, outputDir){
    await fs.mkdir(outputDir, { recursive: true });

    const entries = await fs.readdir(inputDir, { withFileTypes: true });

    for (const entry of entries) {
    if (!entry.isFile()) continue;

    const ext = path.extname(entry.name).toLowerCase();
    if (!SUPPORTED_EXT.has(ext)) continue;

    const baseName = path.basename(entry.name, ext);
    const inputPath = path.join(inputDir, entry.name);
    const outputPath = path.join(outputDir, `${baseName}.png`);

    await sharp(inputPath)
    // .rotate() // Respecte l'orientation EXIF avant redimensionnement
        .resize({
        width: MAX_WIDTH,
        withoutEnlargement: true,
        })
        .png({
            quality: 85
        })
        .toFile(outputPath);

    console.log(`Optimisé : ${entry.name} -> ${baseName}.png`);
    }
}


exit(0);
