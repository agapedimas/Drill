import fs from "fs";
import path from "path";

const languageFolderPath = "./src/assets/languages";
const SUPPORTED_LANGUAGES: string[] = [ "en" ];

type Dictionary = Record<string, any>;
const indexedDictionary: Record<string, Record<string, Dictionary | null>> = {};

// Get language dictionary from assetsobject
function getDictionary(languageId: string, key: string): Dictionary | null {
    const folderPath = path.join(languageFolderPath, languageId);
    const filePath = path.join(folderPath, key + ".json");

    if (indexedDictionary[languageId] == null)
        indexedDictionary[languageId] = {};

    if (indexedDictionary[languageId][key] == null) {
        try {
            if (fs.existsSync(filePath) == false)
                throw new Error("Dictionary file for '" + key + "' does not exist.");

            const contentString = fs.readFileSync(filePath, "utf-8");
            const contentJson = JSON.parse(contentString);
            indexedDictionary[languageId][key] = contentJson;
        }
        catch (error) {
            console.error(error);
            return null;
        }
    }

    return indexedDictionary[languageId][key];
}

function getTranslation(languageId: string, accessor: string): string | null {
    const key = accessor.substring(0, accessor.indexOf("."));
    accessor = accessor.substring(accessor.indexOf(".") + 1);

    const dictionary = getDictionary(languageId, key);
    const keys = accessor.split(".");

    let node: Dictionary | null = dictionary;
    let value: string | null = null;
    
    for (const key of keys) {
        if (node != null && node[key] != null) {
            if (typeof node[key] == "string")
                value = node[key];
            else
                node = node[key];
        }
        else {
            return null;
        }
    }
    
    return value;
}

export default {
    SUPPORTED_LANGUAGES,
    getTranslation
};
