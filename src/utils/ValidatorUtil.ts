/**
 * Check if field is empty.
 * Checks for string (empty), array (empty elements), and other (null value).
 */
function areFieldsEmpty(...fields: any): boolean {
    for (const field of fields) {
        if (typeof field === "string" && !field.trim())
            return true;
        else if (Array.isArray(field) && field.length == 0)
            return true;
        else if (field == null)
            return true;
    }
    return false;
}

/**
 * Check if email is valid
 * Length up to 255 characters by default.
 */
function checkEmailValidity(
    email: string,
    maximumLength: number = 255
): "OK" | "TOO_LONG" | "INVALID" {
    if (typeof email !== "string")
        return "INVALID";

    email.trim();

    if (email.length > maximumLength)
        return "TOO_LONG";

    const regex = /^[^\s@]+@[^\s@]+\.([^\s@]{2,})+$/;
    if (regex.test(email) == false)
        return "INVALID";

    return "OK";
}

/**
 * Check if entity name is valid.
 * Only letters are allowed with string length between 3 to 255 characters by default.
 * @param name  // User's name, School's name, etc.
 * @param minimumLength
 * @param maximumLength
 */
function checkEntityNameValidity(
    name: string, 
    minimumLength: number = 3, 
    maximumLength: number = 255
): "OK" | "TOO_SHORT" | "TOO_LONG" | "INVALID" {
    if (typeof name !== "string")
        return "INVALID";

    if (name.length < minimumLength)
        return "TOO_SHORT";

    if (name.length > maximumLength)
        return "TOO_LONG";

    const regex = /^[\p{L}\s]+$/u;
    if (regex.test(name) == false)
        return "INVALID";

    return "OK";
}

/**
 * Check if id is valid.
 * Only letters and dashes are allowed with string length between 3 to 255 characters by default.
 * @param id
 * @param minimumLength
 * @param maximumLength
 */
function checkIdValidity(
    id: string, 
    minimumLength: number = 3, 
    maximumLength: number = 255
): "OK" | "TOO_SHORT" | "TOO_LONG" | "INVALID" {
    if (typeof id !== "string")
        return "INVALID";

    if (id.length < minimumLength)
        return "TOO_SHORT";

    if (id.length > maximumLength)
        return "TOO_LONG";

    const regex = /^[a-zA-Z-]+$/;
    if (regex.test(id) == false)
        return "INVALID";

    return "OK";
}

/**
 * Check if description is valid.
 * Only allows string length up to 1000 characters by default.
 * @param id
 * @param maximumLength
 */
function checkDescriptionValidity(
    id: string, 
    maximumLength: number = 1000
): "OK" | "TOO_LONG" | "INVALID" {
    if (typeof id !== "string")
        return "INVALID";

    if (id.length > maximumLength)
        return "TOO_LONG";

    return "OK";
}

/**
 * Check if phone number is valid.
 * Length between 3 to 16 digits by default.
 */
function checkPhoneNumberValidity(
    phone: string | number,
    minimumLength: number = 6,
    maximumLength: number = 16
): "OK" | "TOO_SHORT" | "TOO_LONG" | "INVALID" {
    // Convert to string
    if (typeof phone === "number")
        phone = String(phone);
    else if (typeof phone !== "string")
        return "INVALID";

    // Clear white spaces and stripes
    phone = phone.replace(/[\s\-]/g, "");
    
    // Check remaining characters
    const regex = /^\+[0-9]+$/;
    if (regex.test(phone) == false)
        return "INVALID";

    if (phone.length < minimumLength)
        return "TOO_SHORT";

    if (phone.length > maximumLength)
        return "TOO_LONG";

    return "OK";
}

/**
 * Check if NIK is valid
 */
function checkNikValidity(nik: string | number): "OK" | "INVALID" {
    if (typeof nik !== "string") {
        if (typeof nik === "number")
            nik = String(nik);
        else
            return "INVALID";
    }

    nik = nik.replace(/\D/g, "");

    if (nik.length !== 16)
        return "INVALID";

    return "OK";
}

/**
 * Check if password is valid.
 * Length between 8 to 64 characters by default.
 */
function checkPasswordValidity(
    password: string,
    minimumLength: number = 8,
    maximumLength: number = 64
): "OK" | "TOO_SHORT" | "TOO_LONG" | "INVALID" {
    if (typeof password !== "string")
        return "INVALID";

    if (password.length < minimumLength)
        return "TOO_SHORT";

    if (password.length > maximumLength)
        return "TOO_LONG";

    return "OK";
}

/**
 * Check if image is valid.
 * Only supports 3 MB image with file type of PNG, JPEG, or WEBP by default.
 */
async function checkImageFileValidityAsync(
    imageBuffer: Buffer, 
    maximumSize: number = 3_000_000, 
    supportedFileTypes: string[] = ["image/jpeg", "image/png", "image/webp"]
): Promise<"OK" | "TOO_BIG" | "NOT_SUPPORTED"> {
    if (Buffer.isBuffer(imageBuffer) === false) {
        return "NOT_SUPPORTED";
    }

    if (imageBuffer.length > maximumSize) {
        return "TOO_BIG";
    }

    const { fileTypeFromBuffer } = await import("file-type");
    const fileType = await fileTypeFromBuffer(imageBuffer);

    if (fileType == null || supportedFileTypes.includes(fileType.mime) === false) {
        return "NOT_SUPPORTED";
    }

    return "OK";
}

/**
 * Check if UNIX timestamp is valid.
 */
function checkUnixTimestamp(unixTimestamp: number): "OK" | "INVALID" {
    // Must be valid integer
    if (Number.isSafeInteger(unixTimestamp) === false) {
        return "INVALID";
    }
    // Must be greater than zero
    if (unixTimestamp <= 0) {
        return "INVALID";
    }
    // Must can be converted to Date object
    if (Number.isNaN(new Date(unixTimestamp).getTime()) === true) {
        return "INVALID";
    }

    return "OK";
}

export default {
    areFieldsEmpty,
    checkEmailValidity,
    checkEntityNameValidity,
    checkIdValidity,
    checkDescriptionValidity,
    checkPhoneNumberValidity,
    checkNikValidity,
    checkPasswordValidity,
    checkImageFileValidityAsync,
    checkUnixTimestamp
}