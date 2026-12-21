export default abstract class Bindable {

    protected constructor() {
        const prototype = Object.getPrototypeOf(this);

        for (const propertyName of Object.getOwnPropertyNames(prototype)) {
            if (propertyName === "constructor") {
                continue;
            }

            const descriptor = Object.getOwnPropertyDescriptor(
                prototype,
                propertyName
            );

            if (typeof descriptor?.value === "function") {
                Object.defineProperty(this, propertyName, {
                    ...descriptor,
                    value: descriptor.value.bind(this)
                });
            }
        }
    }
}