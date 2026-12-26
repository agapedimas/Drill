export default class BaseModel {
    protected initialize(data: Record<string, unknown>): void {
        for (const [key, value] of Object.entries(data)) {
            const propertyName = key.replace(
                /_([a-z])/g,
                (_, character: string) => character.toUpperCase()
            );

            Object.defineProperty(this, propertyName, {
                value,
                writable: true,
                enumerable: true,
                configurable: true
            });
        }
    }
}