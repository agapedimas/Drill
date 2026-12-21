import fs from "fs/promises";
import path from "path";
import { Jimp } from "jimp";
import WebpConverter from "webp-converter";
import { fileURLToPath } from "url";

type JimpImage = Awaited<ReturnType<typeof Jimp.read>>;

WebpConverter.grant_permission();

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
const tempRootPath = path.resolve(moduleDirectory, "../../tmp");

/**
 * Resize and crop an image so the requested dimensions are fully covered.
 * @param image
 * @param options
 */
function resizeImage(image: JimpImage, options: ImageOptions): JimpImage {
    const { width, height } = options;

    if (width === undefined && height === undefined) {
        return image;
    }

    if (
        (width !== undefined && (!Number.isFinite(width) || width <= 0)) ||
        (height !== undefined && (!Number.isFinite(height) || height <= 0))
    ) {
        throw new RangeError("Image width and height must be positive numbers.");
    }

    const aspectRatio = image.width / image.height;

    if (width !== undefined && height === undefined) {
        image.resize({
            w: width,
            h: Math.round(width / aspectRatio)
        });
    }
    else if (width === undefined && height !== undefined) {
        image.resize({
            w: Math.round(height * aspectRatio),
            h: height
        });
    }
    else {
        const targetWidth = width!;
        const targetHeight = height!;

        const scale = Math.max(
            targetWidth / image.width,
            targetHeight / image.height
        );

        const resizedWidth = Math.round(image.width * scale);
        const resizedHeight = Math.round(image.height * scale);

        image.resize({
            w: resizedWidth,
            h: resizedHeight
        });

        image.crop({
            x: getCropOffset(resizedWidth - targetWidth, options.horizontalAlignment),
            y: getCropOffset(resizedHeight - targetHeight, options.verticalAlignment),
            w: targetWidth,
            h: targetHeight
        });
    }

    return image;
}

/**
 * Read, optionally resize/crop, and encode an image buffer as PNG.
 * The returned buffer is independent of the temporary files used to decode WebP.
 * @param buffer
 * @param resizeOptions
 */
async function resizeBuffer(buffer: Buffer, resizeOptions: ImageOptions): Promise<Buffer> {
    await fs.mkdir(tempRootPath, { recursive: true });
    const tempFolderPath = await fs.mkdtemp(path.join(tempRootPath, "image-"));

    try {
        let image = await readImage(buffer, tempFolderPath);
        if (resizeOptions)
            image = resizeImage(image, resizeOptions);

        return await image.getBuffer("image/png");
    }
    finally {
        await fs.rm(tempFolderPath, { recursive: true, force: true });
    }
}

function getCropOffset(overflow: number, alignment = "center"): number {
    if (alignment === "right" || alignment === "bottom")
        return overflow;
    if (alignment === "center")
        return Math.round(overflow / 2);
    return 0;
}

/**
 * Read an image buffer. WebP is decoded to PNG first because this project
 * uses webp-converter for WebP input support.
 * @param buffer
 * @param tempFolderPath
 */
async function readImage(buffer: Buffer, tempFolderPath: string): Promise<JimpImage> {
    const { fileTypeFromBuffer } = await import("file-type");
    const fileType = await fileTypeFromBuffer(buffer);

    if (fileType?.mime !== "image/webp")
        return Jimp.read(buffer);

    const webpPath = path.join(tempFolderPath, "source.webp");
    const pngPath = path.join(tempFolderPath, "source.png");
    await fs.writeFile(webpPath, buffer);
    await WebpConverter.dwebp(webpPath, pngPath, "-o");
    return Jimp.read(pngPath);
}

async function saveBufferToImageFile(
    buffer: Buffer, 
    fileName: string, 
    folderPath: string, 
    resizeOptions: ImageOptions
): Promise<void> {
    if (path.basename(fileName) !== fileName)
        throw new Error("fileName must not contain a directory path.");

    const outputFolderPath = path.resolve(folderPath);
    const outputFilePath = path.join(outputFolderPath, fileName);
    await fs.mkdir(outputFolderPath, { recursive: true });
    const resizedBuffer = await resizeBuffer(buffer, resizeOptions);
    const tempFolderPath = await fs.mkdtemp(path.join(tempRootPath, "image-"));
    const tempPngPath = path.join(tempFolderPath, "output.png");

    try {
        await fs.writeFile(tempPngPath, resizedBuffer);
        await WebpConverter.cwebp(tempPngPath, outputFilePath);
    }
    finally {
        await fs.rm(tempFolderPath, { recursive: true, force: true });
    }
}

interface ImageOptions {
    width?: number, 
    height?: number, 
    horizontalAlignment?: "left" | "center" | "right", 
    verticalAlignment?: "top" | "center" | "bottom"
}

export default { 
    resizeBuffer, 
    saveBufferToImageFile 
}